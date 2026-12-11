import React from 'react';
import { Info, ShieldCheck, Sparkles, Layers } from 'lucide-react';

export default function AboutView({ boardSource }) {
  return (
    <div className="content-view">
      <div className="view-header-row">
        <div className="view-title-group">
          <div className="group-icon-box" style={{ width: 42, height: 42 }}>
            <Info size={21} />
          </div>
          <div>
            <h2 className="view-title">About Duplicate Card Detector</h2>
            <p className="view-subtitle">
              Trello Power-Up in JavaScript &bull; Version 1.0.0 ({boardSource === 'trello' ? 'Trello Live' : 'Demo Mode'})
            </p>
          </div>
        </div>
      </div>

      <div className="settings-grid">
        <section className="settings-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
            <Sparkles size={17} color="#0F5834" />
            <h3 className="settings-card-title" style={{ margin: 0 }}>
              How Duplicate Detection Works
            </h3>
          </div>
          <p className="settings-card-desc" style={{ marginBottom: 0 }}>
            <strong>Exact Matches</strong> identify cards with identical normalized titles and
            descriptions. <strong>Similar Matches</strong> use token-set overlap, prefix matching, and
            character-bigram Dice similarity to catch reordered titles, version suffixes (like
            &ldquo;v2&rdquo;), and near-duplicate tasks.
          </p>
        </section>

        <section className="settings-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
            <Layers size={17} color="#0F5834" />
            <h3 className="settings-card-title" style={{ margin: 0 }}>
              Trello Power-Up Integration
            </h3>
          </div>
          <p className="settings-card-desc" style={{ marginBottom: 0 }}>
            Built with Vite + React (JavaScript) and the Trello Power-Up Client SDK (
            <code>connector.html</code> &amp; <code>manifest.json</code>). Point your Trello
            Power-Up Admin Connector URL to <code>connector.html</code> over HTTPS to enable the{' '}
            <strong>Duplicates</strong> board button directly inside Trello.
          </p>
        </section>

        <section className="settings-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
            <ShieldCheck size={17} color="#0F5834" />
            <h3 className="settings-card-title" style={{ margin: 0 }}>
              Local &amp; Private Processing
            </h3>
          </div>
          <p className="settings-card-desc" style={{ marginBottom: 0 }}>
            All board scans run directly in your browser. No card titles, descriptions, or member
            details are sent to third-party servers.
          </p>
        </section>
      </div>
    </div>
  );
}
