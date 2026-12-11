/**
 * Trello Power-Up & REST API service (pure JavaScript).
 *
 * Inside Trello, reads board/lists/cards via `window.TrelloPowerUp.iframe()`.
 * Outside Trello (standalone preview), runs against an interactive in-memory
 * demo board so the entire workflow can be tested without a Trello iframe.
 */

import { createDemoBoardData } from '../data/demoBoard.js';

const STORAGE_KEYS = {
  API_KEY: 'dcd_trello_api_key',
  TOKEN: 'dcd_trello_token',
  SETTINGS: 'dcd_settings',
};

let trelloClient = null;
let demoState = createDemoBoardData();

/**
 * Checks whether the app is currently running inside a Trello Power-Up iframe.
 */
export function isInTrelloContext() {
  if (typeof window === 'undefined') return false;
  const hasSdk = typeof window.TrelloPowerUp !== 'undefined';
  const isIframe = window.self !== window.top;
  const hasTrelloOrigin =
    document.referrer.includes('trello.com') ||
    window.location.search.includes('t=') ||
    window.location.hash.includes('t=');
  return hasSdk && (isIframe || hasTrelloOrigin);
}

/**
 * Lazily initializes and returns the TrelloPowerUp iframe client if available.
 */
export function getTrelloClient() {
  if (trelloClient) return trelloClient;
  if (!isInTrelloContext()) return null;

  try {
    const savedCreds = getStoredCredentials();
    const options = savedCreds.apiKey
      ? { appKey: savedCreds.apiKey, appName: 'Duplicate Card Detector' }
      : undefined;
    trelloClient = window.TrelloPowerUp.iframe(options);
    return trelloClient;
  } catch {
    return null;
  }
}

export function getStoredCredentials() {
  try {
    return {
      apiKey: localStorage.getItem(STORAGE_KEYS.API_KEY) || '',
      token: localStorage.getItem(STORAGE_KEYS.TOKEN) || '',
    };
  } catch {
    return { apiKey: '', token: '' };
  }
}

export async function saveCredentials({ apiKey, token }) {
  try {
    localStorage.setItem(STORAGE_KEYS.API_KEY, (apiKey || '').trim());
    localStorage.setItem(STORAGE_KEYS.TOKEN, (token || '').trim());
  } catch {
    // Ignore storage errors in restricted contexts
  }

  const t = getTrelloClient();
  if (t && typeof t.set === 'function') {
    try {
      await t.set('member', 'private', 'trelloApiKey', (apiKey || '').trim());
      await t.set('member', 'private', 'trelloToken', (token || '').trim());
    } catch {
      // Non-fatal if outside authorized member context
    }
  }
}

export function loadSettings(defaultSettings) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore storage errors
  }
}

/**
 * Normalizes a Trello card object from either Power-Up SDK or Demo data.
 */
function normalizeCard(card, listMap) {
  const list = listMap.get(card.idList) || { id: card.idList, name: card.listName || 'Unknown' };
  const members = Array.isArray(card.members)
    ? card.members.map((m) => ({
        id: m.id,
        fullName: m.fullName || m.username || 'Member',
        initials: m.initials || getInitials(m.fullName || m.username || 'M'),
        avatarColor: m.avatarColor || pickAvatarColor(m.initials || m.id || 'M'),
      }))
    : [];

  return {
    id: card.id,
    name: card.name || '',
    desc: card.desc || '',
    idList: card.idList,
    listName: list.name,
    due: card.due || null,
    closed: Boolean(card.closed),
    labels: Array.isArray(card.labels) ? card.labels : [],
    members,
    shortUrl: card.shortUrl || card.url || '',
    url: card.url || card.shortUrl || '',
  };
}

function getInitials(name) {
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const AVATAR_PALETTE = ['#3B9EA8', '#6B4EAE', '#B79CED', '#66D2A3', '#4F7CAC', '#E07A5F'];

function pickAvatarColor(seed) {
  let hash = 0;
  const str = String(seed);
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) | 0;
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

/**
 * Fetches board metadata, lists, and cards from Trello or the demo dataset.
 */
export async function fetchBoardData({ includeArchived = false } = {}) {
  const t = getTrelloClient();

  if (t) {
    const [board, lists, cards] = await Promise.all([
      t.board('id', 'name', 'url', 'shortUrl'),
      t.lists('id', 'name', 'closed'),
      t.cards('id', 'name', 'desc', 'idList', 'due', 'closed', 'labels', 'members', 'shortUrl', 'url'),
    ]);

    const listMap = new Map((lists || []).map((l) => [l.id, l]));
    const normalizedCards = (cards || [])
      .filter((c) => includeArchived || !c.closed)
      .map((c) => normalizeCard(c, listMap));

    return {
      source: 'trello',
      board: {
        id: board.id,
        name: board.name || 'Trello Board',
        url: board.url || board.shortUrl || '',
      },
      lists: (lists || []).filter((l) => !l.closed),
      cards: normalizedCards,
    };
  }

  // Standalone demo mode
  const listMap = new Map(demoState.lists.map((l) => [l.id, l]));
  const normalizedCards = demoState.cards
    .filter((c) => includeArchived || !c.closed)
    .map((c) => normalizeCard(c, listMap));

  return {
    source: 'demo',
    board: { ...demoState.board },
    lists: [...demoState.lists],
    cards: normalizedCards,
  };
}

/**
 * Archives selected cards by ID.
 * In Trello mode, uses Trello REST API (`PUT /1/cards/{id}?closed=true`).
 * In demo mode, marks cards as `closed: true` in the in-memory board.
 */
export async function archiveCards(cardIds) {
  const ids = Array.isArray(cardIds) ? cardIds : [];
  if (ids.length === 0) {
    return { archivedIds: [], failedIds: [], mode: 'noop' };
  }

  const t = getTrelloClient();
  if (t) {
    let { apiKey, token } = getStoredCredentials();

    // Try reading member-scoped credentials or Trello RestApi token if available
    if ((!apiKey || !token) && typeof t.get === 'function') {
      try {
        apiKey = apiKey || (await t.get('member', 'private', 'trelloApiKey')) || '';
        token = token || (await t.get('member', 'private', 'trelloToken')) || '';
      } catch {
        // Ignore
      }
    }

    if (!token && typeof t.getRestApi === 'function') {
      try {
        const restApi = t.getRestApi();
        if (await restApi.isAuthorized()) {
          token = await restApi.getToken();
        }
      } catch {
        // Ignore
      }
    }

    if (!apiKey || !token) {
      const error = new Error(
        'Trello API Key and Token are required in Settings to archive live Trello cards.'
      );
      error.code = 'TRELLO_AUTH_REQUIRED';
      throw error;
    }

    const archivedIds = [];
    const failedIds = [];

    for (const cardId of ids) {
      try {
        const url = `https://api.trello.com/1/cards/${encodeURIComponent(cardId)}?closed=true&key=${encodeURIComponent(
          apiKey
        )}&token=${encodeURIComponent(token)}`;
        const response = await fetch(url, { method: 'PUT' });
        if (!response.ok) {
          failedIds.push(cardId);
        } else {
          archivedIds.push(cardId);
        }
      } catch {
        failedIds.push(cardId);
      }
    }

    return { archivedIds, failedIds, mode: 'trello' };
  }

  // Demo mode: archive cards in memory
  const idSet = new Set(ids);
  demoState.cards = demoState.cards.map((card) =>
    idSet.has(card.id) ? { ...card, closed: true } : card
  );

  return { archivedIds: ids, failedIds: [], mode: 'demo' };
}

/**
 * Opens a card in Trello (`t.showCard`) or opens its URL in a new tab in standalone mode.
 */
export async function openTrelloCard(card) {
  const t = getTrelloClient();
  if (t && typeof t.showCard === 'function') {
    try {
      await t.showCard(card.id);
      return;
    } catch {
      // Fallback to URL
    }
  }

  if (card.shortUrl || card.url) {
    window.open(card.shortUrl || card.url, '_blank', 'noopener,noreferrer');
  }
}

/**
 * Closes the Trello Power-Up modal if running inside Trello.
 */
export async function closePowerUpModal() {
  const t = getTrelloClient();
  if (t && typeof t.closeModal === 'function') {
    try {
      await t.closeModal();
      return true;
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Resets the demo board back to its initial 128-card dataset.
 */
export function resetDemoBoard() {
  demoState = createDemoBoardData();
}
