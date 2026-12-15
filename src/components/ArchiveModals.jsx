import React from 'react';
import { CreditCard, Scan, X } from 'lucide-react';
import { ArchiveBoxIllustration, ArchiveSuccessIllustration } from './Illustrations.jsx';

export function ArchiveConfirmModal({
  groupTitle,
  archiveCount,
  keepCount,
  isArchiving,
  onCancel,
  onConfirm,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="archive-confirm-title">
      <div className="modal-dialog">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onCancel}
          aria-label="Close confirmation"
          disabled={isArchiving}
        >
          <X size={18} />
        </button>

        <ArchiveBoxIllustration />

        <h3 id="archive-confirm-title" className="modal-title">
          Archive Selected {archiveCount === 1 ? 'Card' : 'Cards'}?
        </h3>
        <p className="modal-subtitle">
          You&apos;re about to archive {archiveCount} {archiveCount === 1 ? 'card' : 'cards'} from
          this group.
        </p>

        <div className="modal-summary-box">
          <span className="modal-summary-icon">
            <CreditCard size={19} color="#176C39" />
          </span>
          <div style={{ textAlign: 'left', minWidth: 0 }}>
            <div className="modal-summary-title">Group: {groupTitle}</div>
            <div className="modal-summary-meta">
              Cards to archive: {archiveCount} &bull; Cards to keep: {keepCount}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button
            type="button"
            className="btn-modal-outline"
            onClick={onCancel}
            disabled={isArchiving}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-archive"
            onClick={onConfirm}
            disabled={isArchiving}
          >
            <CreditCard size={15} />
            <span>
              {isArchiving
                ? 'Archiving...'
                : archiveCount === 1
                  ? 'Archive Card'
                  : `Archive ${archiveCount} Cards`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ArchiveSuccessModal({
  groupTitle,
  archivedCount,
  keptCount,
  onClose,
  onViewRemaining,
  onScanAnotherBoard,
}) {
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="archive-success-title">
      <div className="modal-dialog has-wave">
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close success dialog"
        >
          <X size={18} />
        </button>

        <ArchiveSuccessIllustration />

        <h3 id="archive-success-title" className="modal-title">
          {archivedCount === 1 ? 'Card Archived Successfully!' : 'Cards Archived Successfully!'}
        </h3>
        <p className="modal-subtitle">
          {archivedCount} {archivedCount === 1 ? 'card has' : 'cards have'} been archived from this
          group.
        </p>

        <div className="modal-summary-box">
          <span className="modal-summary-icon">
            <CreditCard size={19} color="#176C39" />
          </span>
          <div style={{ textAlign: 'left', minWidth: 0 }}>
            <div className="modal-summary-title">Group: {groupTitle}</div>
            <div className="modal-summary-meta">
              Cards kept: {keptCount} &bull; Cards archived: {archivedCount}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-modal-outline" onClick={onViewRemaining}>
            View Remaining Cards
          </button>
          <button type="button" className="btn-archive" onClick={onScanAnotherBoard}>
            <Scan size={15} />
            <span>Scan Another Board</span>
          </button>
        </div>

        <svg
          className="modal-bottom-wave"
          viewBox="0 0 180 48"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 16C34 4 68 34 114 26C142 21 162 28 180 48H0V16Z"
            fill="#C7E6CA"
            opacity="0.7"
          />
        </svg>
      </div>
    </div>
  );
}
