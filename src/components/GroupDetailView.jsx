import React from 'react';
import {
  Archive,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Info,
  Scan,
  AlertCircle,
} from 'lucide-react';
import { GroupCardsIcon } from './Illustrations.jsx';

function getListPillClass(listName) {
  const lower = String(listName || '').toLowerCase();
  if (lower.includes('to do') || lower === 'todo') return 'todo';
  if (lower.includes('progress')) return 'in-progress';
  if (lower.includes('backlog')) return 'backlog';
  if (lower.includes('review')) return 'review';
  return 'default';
}

function formatDueDate(due) {
  if (!due) return 'No due date';
  const date = new Date(due);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return date.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
}

export default function GroupDetailView({
  group,
  selectedCardIds,
  onToggleCard,
  onToggleAll,
  onArchiveSelected,
  onOpenCard,
  onScanAnotherBoard,
  onGoToSettings,
  isArchiving,
  archiveSummary,
  archiveError,
}) {
  const cards = group.cards;
  const selectedSet = new Set(selectedCardIds);
  const allSelected = cards.length > 0 && cards.every((card) => selectedSet.has(card.id));
  const isPostArchiveSingle = cards.length <= 1;

  let recommendationText = 'Keep the most complete card and archive the other duplicate(s).';
  if (cards.length <= 1) {
    recommendationText = 'This is the most complete card in this group. Keep it as the primary card.';
  } else if (group.matchType === 'exact') {
    recommendationText = 'These cards are identical. Keep one and archive the duplicate(s).';
  }

  return (
    <div className="content-view">
      <div className="view-header-row">
        <div className="view-title-group">
          <GroupCardsIcon size={42} />
          <div>
            <h2 className="view-title">
              Group {group.number}: {group.title}
            </h2>
            <div className="view-subtitle">
              <span>
                {isPostArchiveSingle
                  ? `${cards.length} remaining card`
                  : `${cards.length} matching cards`}
              </span>
              <span>&bull;</span>
              <span className={`match-badge ${group.matchType}`}>
                {group.matchType === 'exact' ? 'Exact Match' : 'Similar match'}
              </span>
              {group.matchType === 'similar' && (
                <span>(about {group.matchPercentage}% match)</span>
              )}
            </div>
          </div>
        </div>

        <div className="detail-actions-right">
          {isPostArchiveSingle ? (
            <button type="button" className="btn-outline" onClick={onScanAnotherBoard}>
              <Scan size={15} strokeWidth={2.2} />
              <span>Scan Another Board</span>
            </button>
          ) : (
            <>
              <span className="selected-count-label">{selectedCardIds.length} selected</span>
              <button
                type="button"
                className="btn-archive"
                disabled={selectedCardIds.length === 0 || isArchiving}
                onClick={onArchiveSelected}
              >
                <Archive size={16} strokeWidth={2.1} />
                <span>{isArchiving ? 'Archiving...' : 'Archive Selected'}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {archiveSummary && (
        <div className="success-banner" role="status">
          <CheckCircle2 size={20} color="#177B38" />
          <span className="success-banner-strong">
            {archiveSummary.archivedCount}{' '}
            {archiveSummary.archivedCount === 1 ? 'card' : 'cards'} archived successfully.
          </span>
          <span className="success-banner-divider" />
          <span className="success-banner-sub">
            {cards.length} {cards.length === 1 ? 'card' : 'cards'} remaining in this group.
          </span>
        </div>
      )}

      {archiveError && (
        <div className="error-banner" role="alert">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertCircle size={17} />
            <span>{archiveError}</span>
          </div>
          {archiveError.toLowerCase().includes('settings') && (
            <button type="button" className="btn-outline" onClick={onGoToSettings}>
              Open Settings
            </button>
          )}
        </div>
      )}

      <div className="cards-table-wrap">
        <table className="cards-table">
          <thead>
            <tr>
              <th className="checkbox-cell">
                <button
                  type="button"
                  className={`custom-checkbox ${allSelected ? 'is-checked' : ''}`}
                  onClick={onToggleAll}
                  aria-label="Select all cards in group"
                >
                  {allSelected && <Check size={12} strokeWidth={3} />}
                </button>
              </th>
              <th>Card</th>
              <th>List</th>
              <th>Members</th>
              <th>Due Date</th>
              <th aria-label="Open card" />
            </tr>
          </thead>
          <tbody>
            {cards.map((card) => {
              const isSelected = selectedSet.has(card.id);
              return (
                <tr key={card.id} className={isSelected ? 'is-selected' : ''}>
                  <td className="checkbox-cell">
                    <button
                      type="button"
                      className={`custom-checkbox ${isSelected ? 'is-checked' : ''}`}
                      onClick={() => onToggleCard(card.id)}
                      aria-label={`Select ${card.name}`}
                    >
                      {isSelected && <Check size={12} strokeWidth={3} />}
                    </button>
                  </td>
                  <td>
                    <div className="card-info-cell">
                      <CreditCard size={18} className="card-row-icon" strokeWidth={1.9} />
                      <div>
                        <div className="card-row-title">{card.name}</div>
                        <div className="card-row-desc">
                          {card.desc || 'No description provided'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`list-pill ${getListPillClass(card.listName)}`}>
                      {card.listName}
                    </span>
                  </td>
                  <td>
                    {card.members && card.members.length > 0 ? (
                      <div className="members-stack">
                        {card.members.map((member) => (
                          <span
                            key={member.id}
                            className="member-avatar"
                            style={{ backgroundColor: member.avatarColor }}
                            title={member.fullName}
                          >
                            {member.initials}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span style={{ color: '#8A968F', fontSize: 12 }}>—</span>
                    )}
                  </td>
                  <td>
                    <span className="due-cell">
                      <Calendar size={14} color="#2F4036" />
                      <span>{formatDueDate(card.due)}</span>
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button
                      type="button"
                      className="open-card-btn"
                      onClick={() => onOpenCard(card)}
                      title="Open card in Trello"
                      aria-label={`Open ${card.name} in Trello`}
                    >
                      <ExternalLink size={16} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="recommendation-box">
        <div className="recommendation-left">
          <Info size={20} color="#176C39" />
          <span>Recommendation</span>
        </div>
        <span className="recommendation-divider" />
        <div className="recommendation-text">{recommendationText}</div>
      </div>
    </div>
  );
}
