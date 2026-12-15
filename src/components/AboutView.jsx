import React from 'react';
import {
  Check,
  ExternalLink,
  Info,
  Rocket,
  ShieldCheck,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { AboutHeroIllustration } from './Illustrations.jsx';

export default function AboutView({ onOpenSettings }) {
  return (
    <div className="content-view about-view">
      <h2 className="view-title" style={{ marginBottom: 4 }}>
        About
      </h2>

      <div className="about-hero">
        <AboutHeroIllustration />
        <h3 className="about-hero-title">Duplicate Card Detector</h3>
        <p className="about-hero-subtitle">
          A Trello Power-Up to quickly find and remove duplicate cards,
          <br />
          so your boards stay clean, organized, and easy to manage.
        </p>
      </div>

      <div className="about-split-card">
        <div className="about-split-col">
          <div className="about-col-header">
            <span className="about-icon-circle">
              <Target size={19} color="#177B38" />
            </span>
            <h4>What it does</h4>
          </div>
          <ul className="about-check-list">
            <li>
              <Check size={16} color="#177B38" strokeWidth={2.6} />
              <span>Scans your Trello board for duplicate cards</span>
            </li>
            <li>
              <Check size={16} color="#177B38" strokeWidth={2.6} />
              <span>Finds exact and similar matches</span>
            </li>
            <li>
              <Check size={16} color="#177B38" strokeWidth={2.6} />
              <span>Helps you review and archive duplicates in a few clicks</span>
            </li>
          </ul>
        </div>

        <div className="about-split-divider" />

        <div className="about-split-col">
          <div className="about-col-header">
            <span className="about-icon-circle">
              <Rocket size={19} color="#177B38" />
            </span>
            <h4>Built for Trello</h4>
          </div>
          <p className="about-built-copy">
            Works right inside Trello as a Power-Up, using Trello&apos;s APIs. All scanning runs
            privately in your browser with no extra setup needed.
          </p>
        </div>
      </div>

      <div className="about-pillars">
        <div className="about-pillar-card">
          <Zap size={20} color="#3B9B4D" strokeWidth={2.1} />
          <div>
            <div className="about-pillar-title">Quick</div>
            <div className="about-pillar-sub">Find duplicates in seconds</div>
          </div>
        </div>

        <div className="about-pillar-card">
          <ShieldCheck size={20} color="#3B9B4D" strokeWidth={2.1} />
          <div>
            <div className="about-pillar-title">Safe</div>
            <div className="about-pillar-sub">You control what to archive</div>
          </div>
        </div>

        <div className="about-pillar-card">
          <Sparkles size={20} color="#3B9B4D" strokeWidth={2.1} />
          <div>
            <div className="about-pillar-title">Simple</div>
            <div className="about-pillar-sub">Clean and easy to use</div>
          </div>
        </div>
      </div>

      <div className="about-footer">
        <span className="about-version">
          <Info size={16} color="#287B44" />
          <span>Version 1.0.0</span>
        </span>

        <button
          type="button"
          className="about-support-link"
          onClick={onOpenSettings}
          title="Configure Trello API credentials and detection preferences"
        >
          <ExternalLink size={15} />
          <span>Help &amp; Support</span>
        </button>
      </div>
    </div>
  );
}
