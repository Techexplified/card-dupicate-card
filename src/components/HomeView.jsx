import React from 'react';
import { Search, Zap, Layers, Trash2 } from 'lucide-react';
import { HomeHeroIllustration } from './Illustrations.jsx';

export default function HomeView({ onScanBoard }) {
  return (
    <div className="home-view">
      <HomeHeroIllustration />

      <h2 className="home-title">Find and manage duplicate cards on your board</h2>
      <p className="home-subtitle">
        Scan your board to detect identical and similar cards, so you can keep your work clean and
        organized.
      </p>

      <button type="button" className="btn-primary-pill" onClick={onScanBoard}>
        <Search size={18} strokeWidth={2.4} />
        <span>Scan Board</span>
      </button>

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
