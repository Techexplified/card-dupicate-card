import React from 'react';
import { Search, Zap, Layers, Trash2, KeyRound, AlertCircle } from 'lucide-react';
import { HomeHeroIllustration } from './Illustrations.jsx';

export default function HomeView({
  onScanBoard,
  isTrelloMode,
  hasCredentials,
  boards,
  selectedBoardId,
  onSelectBoard,
  isLoadingBoards,
  boardError,
  onOpenSettings,
}) {
  const canScan = isTrelloMode || (hasCredentials && Boolean(selectedBoardId || boards.length > 0));

  return (
    <div className="home-view">
      <HomeHeroIllustration />

      <h2 className="home-title">Find and manage duplicate cards on your board</h2>
      <p className="home-subtitle">
        Scan your live Trello board to detect identical and similar cards, so you can keep your work
        clean and organized.
      </p>

      {!isTrelloMode && !hasCredentials && (
        <div className="connect-prompt-box">
          <p className="connect-prompt-text">
            Connect your Trello API Key and Member Token to scan your live boards.
          </p>
          <button type="button" className="btn-primary-pill" onClick={onOpenSettings}>
            <KeyRound size={17} strokeWidth={2.2} />
            <span>Connect Trello</span>
          </button>
        </div>
      )}

      {!isTrelloMode && hasCredentials && (
        <div className="board-picker-row">
          <label htmlFor="live-board-select" className="board-picker-label">
            Board:
          </label>
          <select
            id="live-board-select"
            className="board-picker-select"
            value={selectedBoardId}
            onChange={(e) => onSelectBoard(e.target.value)}
            disabled={isLoadingBoards || boards.length === 0}
          >
            {isLoadingBoards ? (
              <option value="">Loading live Trello boards...</option>
            ) : boards.length === 0 ? (
              <option value="">No open Trello boards found</option>
            ) : (
              boards.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))
            )}
          </select>
        </div>
      )}

      {boardError && (
        <div className="error-banner" role="alert" style={{ maxWidth: 460, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={16} />
            <span>{boardError}</span>
          </div>
          <button type="button" className="btn-outline" onClick={onOpenSettings}>
            Settings
          </button>
        </div>
      )}

      {canScan && (
        <button type="button" className="btn-primary-pill" onClick={onScanBoard}>
          <Search size={18} strokeWidth={2.4} />
          <span>Scan Board</span>
        </button>
      )}

      <div className="home-features">
        <div className="feature-item">
          <span className="feature-badge mint">
            <Zap size={18} strokeWidth={2.1} />
          </span>
          <span className="feature-label">
            Find exact &amp;
            <br />
            similar matches
          </span>
        </div>

        <div className="feature-item">
          <span className="feature-badge blue">
            <Layers size={18} strokeWidth={2.1} />
          </span>
          <span className="feature-label">
            Review
            <br />
            duplicate groups
          </span>
        </div>

        <div className="feature-item">
          <span className="feature-badge purple">
            <Trash2 size={18} strokeWidth={2.1} />
          </span>
          <span className="feature-label">
            Archive
            <br />
            unwanted cards
          </span>
        </div>
      </div>
    </div>
  );
}
