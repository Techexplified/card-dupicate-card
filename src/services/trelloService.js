/**
 * Live Trello Power-Up & REST API service (pure JavaScript).
 *
 * - Inside a Trello Power-Up iframe: reads live board, lists, and cards via
 *   `window.TrelloPowerUp.iframe()`, and archives cards via Trello REST API.
 * - Outside Trello (standalone web app): connects directly to Trello REST API
 *   using the user's Trello API Key and Member Token to list boards, scan live
 *   cards, and archive duplicates. No dummy data is used.
 */

const STORAGE_KEYS = {
  API_KEY: 'dcd_trello_api_key',
  TOKEN: 'dcd_trello_token',
  BOARD_ID: 'dcd_selected_board_id',
  SETTINGS: 'dcd_settings',
};

const TRELLO_API_BASE = 'https://api.trello.com/1';

let trelloClient = null;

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

export function getStoredBoardId() {
  try {
    return localStorage.getItem(STORAGE_KEYS.BOARD_ID) || '';
  } catch {
    return '';
  }
}

export function saveSelectedBoardId(boardId) {
  try {
    if (boardId) {
      localStorage.setItem(STORAGE_KEYS.BOARD_ID, boardId);
    } else {
      localStorage.removeItem(STORAGE_KEYS.BOARD_ID);
    }
  } catch {
    // Ignore storage errors
  }
}

/**
 * Resolves credentials from localStorage, Trello member private storage, or RestApi.
 */
export async function resolveCredentials() {
  let { apiKey, token } = getStoredCredentials();
  const t = getTrelloClient();

  if (t) {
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
  }

  return { apiKey: apiKey.trim(), token: token.trim() };
}

export async function saveCredentials({ apiKey, token }) {
  const cleanKey = (apiKey || '').trim();
  const cleanToken = (token || '').trim();

  try {
    localStorage.setItem(STORAGE_KEYS.API_KEY, cleanKey);
    localStorage.setItem(STORAGE_KEYS.TOKEN, cleanToken);
  } catch {
    // Ignore storage errors in restricted contexts
  }

  const t = getTrelloClient();
  if (t && typeof t.set === 'function') {
    try {
      await t.set('member', 'private', 'trelloApiKey', cleanKey);
      await t.set('member', 'private', 'trelloToken', cleanToken);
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

async function trelloGet(path, apiKey, token) {
  const sep = path.includes('?') ? '&' : '?';
  const url = `${TRELLO_API_BASE}${path}${sep}key=${encodeURIComponent(apiKey)}&token=${encodeURIComponent(token)}`;
  const response = await fetch(url);
  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const error = new Error(
      response.status === 401
        ? 'Invalid Trello API Key or Token. Please update your credentials in Settings.'
        : `Trello API error (${response.status}): ${errText || response.statusText}`
    );
    error.code = response.status === 401 ? 'TRELLO_AUTH_INVALID' : 'TRELLO_API_ERROR';
    throw error;
  }
  return response.json();
}

/**
 * Fetches the authenticated user's open Trello boards via REST API.
 */
export async function fetchLiveBoards() {
  const { apiKey, token } = await resolveCredentials();
  if (!apiKey || !token) {
    return [];
  }

  const boards = await trelloGet(
    '/members/me/boards?filter=open&fields=id,name,url,shortUrl',
    apiKey,
    token
  );
  return Array.isArray(boards) ? boards : [];
}

/**
 * Fetches live board metadata, lists, and cards from Trello Power-Up SDK
 * (when inside Trello) or Trello REST API (when standalone).
 */
export async function fetchBoardData({ includeArchived = false, boardId = '' } = {}) {
  const t = getTrelloClient();

  if (t) {
    const [board, lists, sdkCards] = await Promise.all([
      t.board('id', 'name', 'url', 'shortLink'),
      t.lists('all'),
      t.cards('all'),
    ]);

    let rawCards = sdkCards || [];

    // t.cards('all') only returns open cards in Trello Power-Up SDK;
    // when includeArchived is enabled and REST credentials exist, fetch all cards via REST API.
    if (includeArchived) {
      const { apiKey, token } = await resolveCredentials();
      if (apiKey && token) {
        try {
          rawCards = await trelloGet(
            `/boards/${encodeURIComponent(board.id)}/cards?filter=all&members=true&member_fields=fullName,initials,username&fields=id,name,desc,idList,due,closed,labels,shortUrl,url`,
            apiKey,
            token
          );
        } catch {
          // Fall back to open SDK cards if REST call fails
        }
      }
    }

    const listMap = new Map((lists || []).map((l) => [l.id, l]));
    const normalizedCards = (rawCards || [])
      .filter((c) => includeArchived || !c.closed)
      .map((c) => normalizeCard(c, listMap));

    return {
      source: 'trello-sdk',
      board: {
        id: board.id,
        name: board.name || 'Trello Board',
        url: board.url || (board.shortLink ? `https://trello.com/b/${board.shortLink}` : ''),
      },
      lists: (lists || []).filter((l) => !l.closed),
      cards: normalizedCards,
    };
  }

  // Standalone live Trello REST API mode
  const { apiKey, token } = await resolveCredentials();
  if (!apiKey || !token) {
    const error = new Error(
      'Enter your Trello API Key and Member Token in Settings to scan live Trello cards.'
    );
    error.code = 'TRELLO_AUTH_REQUIRED';
    throw error;
  }

  let targetBoardId = boardId || getStoredBoardId();
  if (!targetBoardId) {
    const boards = await fetchLiveBoards();
    if (boards.length === 0) {
      throw new Error('No open Trello boards found for this account.');
    }
    targetBoardId = boards[0].id;
    saveSelectedBoardId(targetBoardId);
  }

  const cardFilter = includeArchived ? 'all' : 'open';
  const [board, lists, cards] = await Promise.all([
    trelloGet(`/boards/${encodeURIComponent(targetBoardId)}?fields=id,name,url,shortUrl`, apiKey, token),
    trelloGet(`/boards/${encodeURIComponent(targetBoardId)}/lists?filter=open&fields=id,name,closed`, apiKey, token),
    trelloGet(
      `/boards/${encodeURIComponent(targetBoardId)}/cards?filter=${cardFilter}&members=true&member_fields=fullName,initials,username&fields=id,name,desc,idList,due,closed,labels,shortUrl,url`,
      apiKey,
      token
    ),
  ]);

  const listMap = new Map((lists || []).map((l) => [l.id, l]));
  const normalizedCards = (cards || [])
    .filter((c) => includeArchived || !c.closed)
    .map((c) => normalizeCard(c, listMap));

  return {
    source: 'trello-rest',
    board: {
      id: board.id,
      name: board.name || 'Trello Board',
      url: board.url || board.shortUrl || '',
    },
    lists: (lists || []).filter((l) => !l.closed),
    cards: normalizedCards,
  };
}

/**
 * Archives selected live Trello cards via REST API (`PUT /1/cards/{id}?closed=true`).
 */
export async function archiveCards(cardIds) {
  const ids = Array.isArray(cardIds) ? cardIds : [];
  if (ids.length === 0) {
    return { archivedIds: [], failedIds: [] };
  }

  const { apiKey, token } = await resolveCredentials();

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
      const url = `${TRELLO_API_BASE}/cards/${encodeURIComponent(cardId)}?closed=true&key=${encodeURIComponent(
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

  return { archivedIds, failedIds };
}

/**
 * Opens a card in Trello (`t.showCard`) or opens its URL in a new tab.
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
