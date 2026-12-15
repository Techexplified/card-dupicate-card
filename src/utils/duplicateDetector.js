/**
 * Duplicate Card Detection Engine (pure JavaScript).
 *
 * Groups Trello cards into Exact Match and Similar Match clusters using
 * configurable normalization, token-set similarity, character bigram Dice,
 * and connected-components clustering.
 */

export const DEFAULT_SETTINGS = {
  detectionMode: 'similar', // 'exact' | 'similar' (includes exact + similar)
  similarityThreshold: 80,
  compareTitles: true,
  compareDescriptions: true,
  ignoreCaseAndPunctuation: true,
  includeArchived: false,
  groupByMatchType: true,
  showArchiveConfirmation: true,
  excludedListIds: [],
};

/**
 * Normalizes text according to user matching settings.
 */
export function normalizeText(text, ignoreCaseAndPunctuation = true) {
  let value = String(text || '').trim();
  if (!value) return '';

  if (ignoreCaseAndPunctuation) {
    value = value
      .toLowerCase()
      .replace(/[\u2013\u2014]/g, ' ')
      .replace(/[^\p{L}\p{N}\s]/gu, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  } else {
    value = value.replace(/\s+/g, ' ').trim();
  }

  return value;
}

const STOP_WORDS = new Set(['a', 'an', 'the', 'and', 'or', 'for', 'to', 'of', 'in', 'on', 'with']);
const VERSION_TOKEN_RE = /^v\d+$/i;

function tokenize(normalized) {
  if (!normalized) return [];
  return normalized
    .split(/\s+/)
    .filter((token) => token.length > 0 && !STOP_WORDS.has(token) && !VERSION_TOKEN_RE.test(token));
}

function getBigrams(str) {
  const s = ` ${str} `;
  const map = new Map();
  for (let i = 0; i < s.length - 1; i += 1) {
    const bg = s.slice(i, i + 2);
    map.set(bg, (map.get(bg) || 0) + 1);
  }
  return map;
}

/**
 * Sorensen-Dice coefficient over character bigrams (0..1).
 */
export function bigramDice(a, b) {
  if (!a && !b) return 1;
  if (!a || !b) return 0;
  if (a === b) return 1;

  const mapA = getBigrams(a);
  const mapB = getBigrams(b);
  let intersection = 0;
  let totalA = 0;
  let totalB = 0;

  for (const count of mapA.values()) totalA += count;
  for (const count of mapB.values()) totalB += count;

  for (const [bg, countA] of mapA.entries()) {
    const countB = mapB.get(bg);
    if (countB) {
      intersection += Math.min(countA, countB);
    }
  }

  return totalA + totalB === 0 ? 0 : (2 * intersection) / (totalA + totalB);
}

function commonPrefixScore(a, b) {
  const minLen = Math.min(a.length, b.length);
  const maxLen = Math.max(a.length, b.length);
  if (minLen < 4 || maxLen === 0) return 0;

  let prefix = 0;
  while (prefix < minLen && a[prefix] === b[prefix]) {
    prefix += 1;
  }
  return prefix >= 4 ? prefix / maxLen : 0;
}

/**
 * Order-independent soft token similarity (handles reordered words and
 * morphological variants like "finalize" / "finalization").
 */
function softTokenSimilarity(tokensA, tokensB) {
  if (tokensA.length === 0 && tokensB.length === 0) return 1;
  if (tokensA.length === 0 || tokensB.length === 0) return 0;

  function bestMatchSum(source, target) {
    let sum = 0;
    for (const token of source) {
      let best = 0;
      for (const candidate of target) {
        if (token === candidate) {
          best = 1;
          break;
        }
        const score = Math.max(bigramDice(token, candidate), commonPrefixScore(token, candidate));
        if (score > best) best = score;
      }
      // Only credit meaningful partial token matches
      sum += best >= 0.55 ? best : 0;
    }
    return sum;
  }

  const forward = bestMatchSum(tokensA, tokensB);
  const backward = bestMatchSum(tokensB, tokensA);
  return (forward + backward) / (tokensA.length + tokensB.length);
}

/**
 * Computes similarity score (0..1) between two pre-normalized cards.
 */
export function computeCardSimilarity(cardA, cardB, settings) {
  const { compareTitles, compareDescriptions } = settings;

  let titleScore = 0;
  if (compareTitles) {
    if (cardA.normTitle && cardA.normTitle === cardB.normTitle) {
      titleScore = 1;
    } else {
      const charScore = bigramDice(cardA.normTitle, cardB.normTitle);
      const tokenScore = softTokenSimilarity(cardA.titleTokens, cardB.titleTokens);
      // Blend order-independent token overlap with ordered bigram similarity
      titleScore = 0.65 * tokenScore + 0.35 * charScore;
    }
  }

  let descScore = 0;
  const bothHaveDesc = Boolean(cardA.normDesc && cardB.normDesc);
  if (compareDescriptions && bothHaveDesc) {
    if (cardA.normDesc === cardB.normDesc) {
      descScore = 1;
    } else {
      const charScore = bigramDice(cardA.normDesc, cardB.normDesc);
      const tokenScore = softTokenSimilarity(cardA.descTokens, cardB.descTokens);
      descScore = 0.65 * tokenScore + 0.35 * charScore;
    }
  }

  if (compareTitles && compareDescriptions && bothHaveDesc) {
    return 0.8 * titleScore + 0.2 * descScore;
  }
  if (compareTitles) {
    return titleScore;
  }
  if (compareDescriptions && bothHaveDesc) {
    return descScore;
  }
  return 0;
}

function isExactCardPair(cardA, cardB, settings) {
  if (settings.compareTitles) {
    if (!cardA.normTitle || cardA.normTitle !== cardB.normTitle) {
      return false;
    }
  }
  if (settings.compareDescriptions) {
    if (cardA.normDesc !== cardB.normDesc) {
      return false;
    }
  }
  return settings.compareTitles || settings.compareDescriptions;
}

/**
 * Scores card completeness to recommend which card to keep.
 */
export function scoreCardCompleteness(card) {
  let score = 0;
  if (card.desc && card.desc.trim().length > 0) {
    score += 20 + Math.min(card.desc.trim().length, 200) * 0.1;
  }
  score += (card.members?.length || 0) * 15;
  if (card.due) score += 12;
  score += (card.labels?.length || 0) * 6;
  const listLower = (card.listName || '').toLowerCase();
  if (listLower.includes('progress') || listLower.includes('review') || listLower.includes('done')) {
    score += 10;
  }
  return score;
}

/**
 * Runs duplicate detection across a list of cards.
 * Returns `{ groups, totalDuplicateCards, exactCount, similarCount }`.
 */
export function detectDuplicates(cards, userSettings = {}) {
  const settings = { ...DEFAULT_SETTINGS, ...userSettings };
  const excludedSet = new Set(settings.excludedListIds || []);
  const threshold = Math.max(0.5, Math.min(0.99, (settings.similarityThreshold || 75) / 100));

  const eligibleCards = (cards || [])
    .filter((card) => (settings.includeArchived || !card.closed) && !excludedSet.has(card.idList))
    .map((card) => {
      const normTitle = normalizeText(card.name, settings.ignoreCaseAndPunctuation);
      const normDesc = normalizeText(card.desc, settings.ignoreCaseAndPunctuation);
      return {
        ...card,
        normTitle,
        normDesc,
        titleTokens: tokenize(normTitle),
        descTokens: tokenize(normDesc),
        completenessScore: scoreCardCompleteness(card),
      };
    });

  const n = eligibleCards.length;
  if (n < 2 || (!settings.compareTitles && !settings.compareDescriptions)) {
    return {
      groups: [],
      totalDuplicateCards: 0,
      exactCount: 0,
      similarCount: 0,
      scannedCount: n,
    };
  }

  // Build adjacency graph for cards meeting similarity threshold
  const adjacency = Array.from({ length: n }, () => []);
  const pairScores = new Map();

  const exactOnly = settings.detectionMode === 'exact';

  for (let i = 0; i < n; i += 1) {
    for (let j = i + 1; j < n; j += 1) {
      const a = eligibleCards[i];
      const b = eligibleCards[j];
      const exact = isExactCardPair(a, b, settings);
      const score = exact ? 1 : exactOnly ? 0 : computeCardSimilarity(a, b, settings);

      if (exact || (!exactOnly && score >= threshold)) {
        adjacency[i].push(j);
        adjacency[j].push(i);
        pairScores.set(`${i}:${j}`, { score, exact });
      }
    }
  }

  // Extract connected components
  const visited = new Array(n).fill(false);
  const rawGroups = [];

  for (let i = 0; i < n; i += 1) {
    if (visited[i] || adjacency[i].length === 0) continue;

    const queue = [i];
    visited[i] = true;
    const indices = [];

    while (queue.length > 0) {
      const curr = queue.shift();
      indices.push(curr);
      for (const neighbor of adjacency[curr]) {
        if (!visited[neighbor]) {
          visited[neighbor] = true;
          queue.push(neighbor);
        }
      }
    }

    if (indices.length < 2) continue;

    indices.sort((a, b) => a - b);
    let allExact = true;
    let totalScore = 0;
    let pairCount = 0;

    for (let x = 0; x < indices.length; x += 1) {
      for (let y = x + 1; y < indices.length; y += 1) {
        const idxA = indices[x];
        const idxB = indices[y];
        const cached = pairScores.get(`${idxA}:${idxB}`);
        if (cached) {
          if (!cached.exact) allExact = false;
          totalScore += cached.score;
        } else {
          const exact = isExactCardPair(eligibleCards[idxA], eligibleCards[idxB], settings);
          if (!exact) allExact = false;
          totalScore += exact ? 1 : computeCardSimilarity(eligibleCards[idxA], eligibleCards[idxB], settings);
        }
        pairCount += 1;
      }
    }

    const avgMatch = pairCount > 0 ? Math.round((totalScore / pairCount) * 100) : 100;
    const groupCards = indices
      .map((idx) => eligibleCards[idx])
      .sort((a, b) => b.completenessScore - a.completenessScore);

    const primaryCard = groupCards[0];
    rawGroups.push({
      id: `group-${groupCards.map((c) => c.id).join('-')}`,
      title: primaryCard.name,
      matchType: allExact ? 'exact' : 'similar',
      matchPercentage: allExact ? 100 : Math.min(99, Math.max(Math.round(threshold * 100), avgMatch)),
      primaryCardId: primaryCard.id,
      cards: groupCards,
    });
  }

  // Order groups either grouped by Exact -> Similar or by first board appearance
  const indexLookup = new Map(eligibleCards.map((c, idx) => [c.id, idx]));
  rawGroups.sort((a, b) => {
    if (settings.groupByMatchType && a.matchType !== b.matchType) {
      return a.matchType === 'exact' ? -1 : 1;
    }
    const minA = Math.min(...a.cards.map((c) => indexLookup.get(c.id) ?? 0));
    const minB = Math.min(...b.cards.map((c) => indexLookup.get(c.id) ?? 0));
    return minA - minB;
  });

  const groups = rawGroups.map((group, idx) => ({
    ...group,
    number: idx + 1,
  }));

  const exactCount = groups.filter((g) => g.matchType === 'exact').length;
  const similarCount = groups.filter((g) => g.matchType === 'similar').length;
  const totalDuplicateCards = groups.reduce((acc, g) => acc + g.cards.length, 0);

  return {
    groups,
    totalDuplicateCards,
    exactCount,
    similarCount,
    scannedCount: n,
  };
}
