import React from 'react';
import { CreditCard } from 'lucide-react';
import { ScanningRingIllustration } from './Illustrations.jsx';

export default function ScanningView({ progress, boardName, cardCount }) {
  return (
    <div className="scanning-view">
      <ScanningRingIllustration progress={progress} />

      <h2 className="scanning-title">Scanning your board...</h2>
      <p className="scanning-subtitle">Checking card titles and details for duplicates.</p>

      <div className="progress-row" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
        <span className="progress-percent">{progress}%</span>
      </div>

      <div className="scanning-board-box">
        <span className="scanning-board-icon">
          <CreditCard size={24} strokeWidth={1.9} />
        </span>
        <div>
          <div className="scanning-board-label">Scanning</div>
          <div className="scanning-board-meta">
            {boardName} &bull; {cardCount} {cardCount === 1 ? 'card' : 'cards'}
          </div>
        </div>
      </div>
    </div>
  );
}
