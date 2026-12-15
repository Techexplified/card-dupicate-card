import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import HomeView from './components/HomeView.jsx';
import ScanningView from './components/ScanningView.jsx';
import ScanResultsView from './components/ScanResultsView.jsx';
import GroupDetailView from './components/GroupDetailView.jsx';
import SettingsView from './components/SettingsView.jsx';
import AboutView from './components/AboutView.jsx';
import {
  ArchiveConfirmModal,
  ArchiveSuccessModal,
  TrelloCredentialsModal,
} from './components/ArchiveModals.jsx';
import {
  DEFAULT_SETTINGS,
  detectDuplicates,
} from './utils/duplicateDetector.js';
import {
  archiveCards,
  closePowerUpModal,
  fetchBoardData,
  fetchLiveBoards,
  getStoredBoardId,
  getStoredCredentials,
  getTrelloClient,
  isInTrelloContext,
  loadSettings,
  openTrelloCard,
  resolveCredentials,
  saveCredentials,
  saveSelectedBoardId,
  saveSettings,
} from './services/trelloService.js';

function getInitialNav() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'settings' || tab === 'about' || tab === 'duplicates') {
    return tab;
  }
  return 'home';
}

export default function App() {
  const embedded = useMemo(() => isInTrelloContext(), []);
  const [activeNav, setActiveNav] = useState(getInitialNav);
  const [viewStage, setViewStage] = useState('home'); // 'home' | 'scanning' | 'results' | 'detail'
  const [settings, setSettings] = useState(() => loadSettings(DEFAULT_SETTINGS));
  const [credentials, setCredentials] = useState(() => getStoredCredentials());

  const [liveBoards, setLiveBoards] = useState([]);
  const [selectedBoardId, setSelectedBoardId] = useState(() => getStoredBoardId());
  const [isLoadingBoards, setIsLoadingBoards] = useState(false);
  const [boardError, setBoardError] = useState('');

  const [boardInfo, setBoardInfo] = useState({ name: 'Trello Board', cardCount: 0 });
  const [scanProgress, setScanProgress] = useState(0);
  const [scanResult, setScanResult] = useState(null);
  const [filter, setFilter] = useState('all');
  const [selectedGroupId, setSelectedGroupId] = useState(null);
  const [selectedCardIds, setSelectedCardIds] = useState([]);
  const [isArchiving, setIsArchiving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showApiModal, setShowApiModal] = useState(false);
  const [successModalInfo, setSuccessModalInfo] = useState(null);
  const [archiveSummary, setArchiveSummary] = useState(null);
  const [archiveError, setArchiveError] = useState('');

  const scanTimerRef = useRef(null);

  const loadStandaloneBoards = useCallback(async () => {
    setIsLoadingBoards(true);
    setBoardError('');
    try {
      const boards = await fetchLiveBoards();
      setLiveBoards(boards);
      if (boards.length > 0) {
        const storedId = getStoredBoardId();
        const valid = boards.find((b) => b.id === storedId);
        const chosen = valid || boards[0];
        setSelectedBoardId(chosen.id);
        saveSelectedBoardId(chosen.id);
        setBoardInfo((prev) => ({ ...prev, name: chosen.name }));
      }
    } catch (err) {
      setBoardError(err?.message || 'Unable to load Trello boards.');
    } finally {
      setIsLoadingBoards(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const resolved = await resolveCredentials();
      if (!active) return;
      if (resolved.apiKey || resolved.token) {
        setCredentials(resolved);
      }

      if (embedded) {
        const t = getTrelloClient();
        if (t) {
          try {
            const board = await t.board('id', 'name');
            if (active && board?.name) {
              setBoardInfo((prev) => ({ ...prev, name: board.name }));
            }
          } catch {
            // Non-fatal
          }
        }
      } else if (resolved.apiKey && resolved.token) {
        await loadStandaloneBoards();
      }
    })();

    return () => {
      active = false;
      if (scanTimerRef.current) {
        clearInterval(scanTimerRef.current);
      }
    };
  }, [embedded, loadStandaloneBoards]);

  const activeGroup = useMemo(() => {
    if (!scanResult || !selectedGroupId) return null;
    return scanResult.groups.find((g) => g.id === selectedGroupId) || null;
  }, [scanResult, selectedGroupId]);

  const hasCredentials = Boolean(credentials.apiKey && credentials.token);

  const handleUpdateSettings = (nextSettings) => {
    setSettings(nextSettings);
    saveSettings(nextSettings);
  };

  const handleSaveCredentials = async (nextCreds) => {
    const cleaned = {
      apiKey: (nextCreds.apiKey || '').trim(),
      token: (nextCreds.token || '').trim(),
    };
    setCredentials(cleaned);
    await saveCredentials(cleaned);
    setBoardError('');
    if (!embedded && cleaned.apiKey && cleaned.token) {
      await loadStandaloneBoards();
    }
  };

  const handleSelectBoard = (boardId) => {
    setSelectedBoardId(boardId);
    saveSelectedBoardId(boardId);
    const chosen = liveBoards.find((b) => b.id === boardId);
    if (chosen) {
      setBoardInfo((prev) => ({ ...prev, name: chosen.name }));
    }
  };

  const handleScanBoard = async () => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
    }

    setActiveNav('duplicates');
    setViewStage('scanning');
    setScanProgress(12);
    setSelectedGroupId(null);
    setSelectedCardIds([]);
    setShowConfirmModal(false);
    setSuccessModalInfo(null);
    setArchiveSummary(null);
    setArchiveError('');
    setBoardError('');

    let boardData;
    try {
      boardData = await fetchBoardData({
        includeArchived: settings.includeArchived,
        boardId: selectedBoardId,
      });
      setBoardInfo({
        name: boardData.board.name,
        cardCount: boardData.cards.length,
      });
    } catch (err) {
      setBoardError(err?.message || 'Unable to load live Trello cards.');
      setViewStage('home');
      setActiveNav('home');
      return;
    }

    const detectionPromise = Promise.resolve().then(() =>
      detectDuplicates(boardData.cards, settings)
    );

    let current = 18;
    scanTimerRef.current = setInterval(async () => {
      current = Math.min(current + 14, 96);
      setScanProgress(current);

      if (current >= 96) {
        clearInterval(scanTimerRef.current);
        scanTimerRef.current = null;
        const result = await detectionPromise;
        setScanProgress(100);
        setTimeout(() => {
          setScanResult(result);
          setFilter('all');
          setViewStage('results');
        }, 160);
      }
    }, 95);
  };

  const handleNavigate = (navId) => {
    setArchiveError('');
    setShowConfirmModal(false);
    setSuccessModalInfo(null);

    if (navId === 'home') {
      setActiveNav('home');
      setViewStage('home');
      return;
    }

    if (navId === 'duplicates') {
      if (!embedded && !hasCredentials) {
        setActiveNav('settings');
        return;
      }
      setActiveNav('duplicates');
      if (!scanResult) {
        handleScanBoard();
      } else {
        setViewStage('results');
        setSelectedGroupId(null);
        setSelectedCardIds([]);
        setArchiveSummary(null);
      }
      return;
    }

    setActiveNav(navId);
  };

  const handleSelectGroup = (groupId) => {
    setSelectedGroupId(groupId);
    setSelectedCardIds([]);
    setShowConfirmModal(false);
    setSuccessModalInfo(null);
    setArchiveSummary(null);
    setArchiveError('');
    setViewStage('detail');
  };

  const handleBackToResults = () => {
    if (scanResult) {
      const remainingGroups = scanResult.groups
        .filter((g) => g.cards.length > 1)
        .map((g, idx) => ({ ...g, number: idx + 1 }));
      setScanResult({
        ...scanResult,
        groups: remainingGroups,
        exactCount: remainingGroups.filter((g) => g.matchType === 'exact').length,
        similarCount: remainingGroups.filter((g) => g.matchType === 'similar').length,
        totalDuplicateCards: remainingGroups.reduce((sum, g) => sum + g.cards.length, 0),
      });
    }
    setSelectedGroupId(null);
    setSelectedCardIds([]);
    setShowConfirmModal(false);
    setSuccessModalInfo(null);
    setArchiveSummary(null);
    setArchiveError('');
    setViewStage('results');
  };

  const handleToggleCard = (cardId) => {
    setSelectedCardIds((prev) =>
      prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId]
    );
  };

  const handleToggleAllInGroup = () => {
    if (!activeGroup) return;
    const allIds = activeGroup.cards.map((c) => c.id);
    const allChecked = allIds.every((id) => selectedCardIds.includes(id));
    setSelectedCardIds(allChecked ? [] : allIds);
  };

  const handleRequestArchive = () => {
    if (!activeGroup || selectedCardIds.length === 0 || isArchiving) return;
    setArchiveError('');
    setShowConfirmModal(true);
  };

  const handleConfirmArchive = async () => {
    if (!activeGroup || selectedCardIds.length === 0 || isArchiving) return;

    setIsArchiving(true);
    setArchiveError('');

    try {
      const result = await archiveCards(selectedCardIds);
      const archivedSet = new Set(result.archivedIds);

      if (archivedSet.size === 0) {
        setShowConfirmModal(false);
        setArchiveError('No cards could be archived. Check your Trello API credentials.');
        setIsArchiving(false);
        return;
      }

      const remainingCount = activeGroup.cards.filter((c) => !archivedSet.has(c.id)).length;

      setScanResult((prev) => {
        if (!prev) return prev;
        const updatedGroups = prev.groups.map((g) => {
          if (g.id !== activeGroup.id) return g;
          return {
            ...g,
            cards: g.cards.filter((c) => !archivedSet.has(c.id)),
          };
        });
        return {
          ...prev,
          groups: updatedGroups,
          totalDuplicateCards: updatedGroups.reduce((sum, g) => sum + g.cards.length, 0),
        };
      });

      setSelectedCardIds([]);
      setShowConfirmModal(false);
      setArchiveSummary({ archivedCount: archivedSet.size });

      if (settings.showArchiveConfirmation) {
        setSuccessModalInfo({
          groupTitle: activeGroup.title,
          archivedCount: archivedSet.size,
          keptCount: remainingCount,
        });
      }

      if (result.failedIds.length > 0) {
        setArchiveError(`${result.failedIds.length} card(s) failed to archive.`);
      }
    } catch (err) {
      setShowConfirmModal(false);
      setArchiveError(err?.message || 'Failed to archive selected cards.');
    } finally {
      setIsArchiving(false);
    }
  };

  const handleClose = async () => {
    const closedInTrello = await closePowerUpModal();
    if (!closedInTrello) {
      setActiveNav('home');
      setViewStage('home');
      setSelectedGroupId(null);
      setSelectedCardIds([]);
      setShowConfirmModal(false);
      setSuccessModalInfo(null);
      setArchiveSummary(null);
    }
  };

  let proTipText = 'Keep your board organized by finding and removing duplicate cards.';
  if (activeNav === 'settings') {
    proTipText = 'Customize how we detect duplicates to get more relevant results.';
  } else if (activeNav === 'about') {
    proTipText = 'Keep your boards clean and focused by regularly checking for duplicate cards.';
  } else if (activeNav === 'duplicates') {
    if (viewStage === 'scanning') {
      proTipText = 'Run a quick scan before sprints to keep your board clean and focused.';
    } else if (viewStage === 'results') {
      proTipText = 'Review each group, keep the right card and archive or remove the duplicates.';
    } else if (viewStage === 'detail' && activeGroup) {
      if (archiveSummary || activeGroup.cards.length <= 1) {
        proTipText =
          "After archiving, review the remaining card(s) to ensure you're keeping the most complete one.";
      } else if (activeGroup.matchType === 'exact') {
        proTipText =
          'For exact matches, keep one card and archive the duplicate(s) to avoid clutter.';
      } else {
        proTipText =
          "Review card details side by side and archive the duplicates you don't need.";
      }
    }
  }

  const showHomeWave = activeNav === 'home';
  const showBackLink = activeNav === 'duplicates' && viewStage === 'detail' && activeGroup;

  return (
    <div className={`app-viewport ${embedded ? 'is-embedded' : ''}`}>
      <div className="app-shell">
        <Sidebar
          activeNav={activeNav}
          onNavigate={handleNavigate}
          proTipText={proTipText}
          duplicateCount={scanResult ? scanResult.groups.filter((g) => g.cards.length > 1).length : null}
        />

        <main className="main-panel">
          {showHomeWave && (
            <svg
              className="home-top-wave"
              viewBox="0 0 210 120"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M15 0C36 42 78 52 126 62C168 71 190 92 210 116V0H15Z"
                fill="#E3F4E7"
              />
            </svg>
          )}

          <div className="main-top-bar">
            {showBackLink ? (
              <button type="button" className="back-link" onClick={handleBackToResults}>
                <ArrowLeft size={16} strokeWidth={2.2} />
                <span>Scan Results</span>
              </button>
            ) : !embedded && activeNav === 'home' && hasCredentials ? (
              <span className="demo-pill">Live Trello: {boardInfo.name}</span>
            ) : (
              <span />
            )}

            {!embedded && (
              <button
                type="button"
                className="close-btn"
                onClick={handleClose}
                aria-label="Close Duplicate Card Detector"
                title="Return to Home"
              >
                <X size={18} strokeWidth={2} />
              </button>
            )}
          </div>

          {activeNav === 'home' && (
            <HomeView
              onScanBoard={handleScanBoard}
              isTrelloMode={embedded}
              hasCredentials={hasCredentials}
              boards={liveBoards}
              selectedBoardId={selectedBoardId}
              onSelectBoard={handleSelectBoard}
              isLoadingBoards={isLoadingBoards}
              boardError={boardError}
              onOpenSettings={() => setShowApiModal(true)}
            />
          )}

          {activeNav === 'duplicates' && viewStage === 'scanning' && (
            <ScanningView
              progress={scanProgress}
              boardName={boardInfo.name}
              cardCount={boardInfo.cardCount}
            />
          )}

          {activeNav === 'duplicates' && viewStage === 'results' && scanResult && (
            <ScanResultsView
              scanResult={scanResult}
              filter={filter}
              onFilterChange={setFilter}
              onSelectGroup={handleSelectGroup}
              onRescan={handleScanBoard}
            />
          )}

          {activeNav === 'duplicates' && viewStage === 'detail' && activeGroup && (
            <GroupDetailView
              group={activeGroup}
              selectedCardIds={selectedCardIds}
              onToggleCard={handleToggleCard}
              onToggleAll={handleToggleAllInGroup}
              onArchiveSelected={handleRequestArchive}
              onOpenCard={openTrelloCard}
              onScanAnotherBoard={handleScanBoard}
              onGoToSettings={() => setShowApiModal(true)}
              isArchiving={isArchiving}
              archiveSummary={archiveSummary}
              archiveError={archiveError}
            />
          )}

          {activeNav === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              hasCredentials={hasCredentials}
              onOpenApiModal={() => setShowApiModal(true)}
            />
          )}

          {activeNav === 'about' && (
            <AboutView onOpenSettings={() => setShowApiModal(true)} />
          )}

          {showConfirmModal && activeGroup && (
            <ArchiveConfirmModal
              groupTitle={activeGroup.title}
              archiveCount={selectedCardIds.length}
              keepCount={Math.max(0, activeGroup.cards.length - selectedCardIds.length)}
              isArchiving={isArchiving}
              onCancel={() => setShowConfirmModal(false)}
              onConfirm={handleConfirmArchive}
            />
          )}

          {successModalInfo && (
            <ArchiveSuccessModal
              groupTitle={successModalInfo.groupTitle}
              archivedCount={successModalInfo.archivedCount}
              keptCount={successModalInfo.keptCount}
              onClose={() => setSuccessModalInfo(null)}
              onViewRemaining={() => setSuccessModalInfo(null)}
              onScanAnotherBoard={handleScanBoard}
            />
          )}

          {showApiModal && (
            <TrelloCredentialsModal
              credentials={credentials}
              isTrelloMode={embedded}
              onSave={handleSaveCredentials}
              onClose={() => setShowApiModal(false)}
            />
          )}
        </main>
      </div>
    </div>
  );
}
