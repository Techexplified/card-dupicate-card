import React from 'react';
import { RefreshCw, CreditCard, ChevronRight, CheckCircle2 } from 'lucide-react';
import { GroupCardsIcon } from './Illustrations.jsx';

export default function ScanResultsView({
  scanResult,
  filter,
  onFilterChange,
  onSelectGroup,
  onRescan,
}) {
  const { groups, totalDuplicateCards, exactCount, similarCount } = scanResult;

  const filteredGroups = groups.filter((group) => {
    if (filter === 'exact') return group.matchType === 'exact';
    if (filter === 'similar') return group.matchType === 'similar';
    return true;
  });

  return (
    <div className="content-view">
      <div className="view-header-row">
        <div className="view-title-group">
          <GroupCardsIcon size={40} />
          <div>
            <h2 className="view-title">Scan Results</h2>
            <p className="view-subtitle">
              {groups.length > 0
                ? `We found ${groups.length} duplicate ${groups.length === 1 ? 'group' : 'groups'} (${totalDuplicateCards} cards) on this board.`
                : 'No duplicate cards were found on this board.'}
            </p>
          </div>
        </div>

        <button type="button" className="btn-outline" onClick={onRescan}>
          <RefreshCw size={15} strokeWidth={2.2} />
          <span>Rescan</span>
        </button>
      </div>

      {groups.length > 0 && (
        <div className="filter-pills" role="tablist" aria-label="Match type filter">
          <button
            type="button"
            className={`filter-pill ${filter === 'all' ? 'is-active' : ''}`}
            onClick={() => onFilterChange('all')}
          >
            All ({groups.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'exact' ? 'is-active' : ''}`}
            onClick={() => onFilterChange('exact')}
          >
            Exact Match ({exactCount})
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === 'similar' ? 'is-active' : ''}`}
            onClick={() => onFilterChange('similar')}
          >
            Similar Match ({similarCount})
          </button>
        </div>
      )}

      {filteredGroups.length === 0 ? (
        <div className="empty-state-box">
          <CheckCircle2 size={34} color="#2F8E4B" />
          <h3 className="empty-state-title">
            {groups.length === 0 ? 'Your board is clean!' : 'No groups in this filter'}
          </h3>
          <p className="empty-state-desc">
            {groups.length === 0
              ? 'All cards look unique based on your current sensitivity settings.'
              : 'Try switching filters or lowering the similarity threshold in Settings.'}
          </p>
          <button type="button" className="btn-outline" onClick={onRescan}>
            <RefreshCw size={15} />
            <span>Scan Again</span>
          </button>
        </div>
      ) : (
        <div className="group-list">
          {filteredGroups.map((group) => (
            <button
              key={group.id}
              type="button"
              className="group-card"
              onClick={() => onSelectGroup(group.id)}
            >
              <div className="group-card-left">
                <span className="group-icon-box">
                  <CreditCard size={20} strokeWidth={1.9} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <div className="group-card-title">
                    Group {group.number}: {group.title}
                  </div>
                  <div className="group-card-meta">
                    {group.cards.length} {group.cards.length === 1 ? 'card' : 'cards'} &bull;{' '}
                    {group.matchType === 'exact' ? 'Exact match' : 'Similar match'}
                  </div>
                </div>
              </div>

              <div className="group-card-right">
                <span className={`match-badge ${group.matchType}`}>
                  {group.matchType === 'exact' ? 'Exact Match' : 'Similar Match'}
                </span>
                <ChevronRight size={18} color="#3B4940" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
