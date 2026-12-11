import React, { useState } from 'react';
import { RotateCcw, Save, CheckCircle2, Settings as SettingsIcon } from 'lucide-react';
import { DEFAULT_SETTINGS } from '../utils/duplicateDetector.js';

export default function SettingsView({
  settings,
  onUpdateSettings,
  credentials,
  onSaveCredentials,
  isTrelloMode,
  onResetDemo,
}) {
  const [apiKey, setApiKey] = useState(credentials.apiKey || '');
  const [token, setToken] = useState(credentials.token || '');
  const [savedNotice, setSavedNotice] = useState('');

  const handleSaveCreds = async (e) => {
    e.preventDefault();
    await onSaveCredentials({ apiKey, token });
    setSavedNotice('Settings saved.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleResetDemo = () => {
    onResetDemo();
    setSavedNotice('Demo board reset to 128 cards.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="content-view">
      <div className="view-header-row">
        <div className="view-title-group">
          <div className="group-icon-box" style={{ width: 42, height: 42 }}>
            <SettingsIcon size={21} />
          </div>
          <div>
            <h2 className="view-title">Settings</h2>
            <p className="view-subtitle">
              Customize duplicate matching sensitivity and Trello Power-Up options.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-outline"
          onClick={() => onUpdateSettings(DEFAULT_SETTINGS)}
        >
          <RotateCcw size={14} />
          <span>Reset Defaults</span>
        </button>
      </div>

      <div className="settings-grid">
        <section className="settings-card">
          <h3 className="settings-card-title">Similarity Threshold</h3>
          <p className="settings-card-desc">
            Cards with similarity at or above this percentage are grouped as Similar Matches.
          </p>
          <div className="slider-row">
            <input
              type="range"
              min="55"
              max="95"
              step="1"
              className="slider-input"
              value={settings.similarityThreshold}
              onChange={(e) =>
                onUpdateSettings({ ...settings, similarityThreshold: Number(e.target.value) })
              }
            />
            <span className="slider-value">{settings.similarityThreshold}%</span>
          </div>
        </section>

        <section className="settings-card">
          <h3 className="settings-card-title">Matching Rules</h3>
          <p className="settings-card-desc">
            Choose which card fields and normalization rules are used during board scans.
          </p>
          <div className="toggle-list">
            <label className="toggle-row">
              <span>Compare card titles</span>
              <input
                type="checkbox"
                checked={settings.compareTitles}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, compareTitles: e.target.checked })
                }
              />
            </label>
            <label className="toggle-row">
              <span>Compare card descriptions</span>
              <input
                type="checkbox"
                checked={settings.compareDescriptions}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, compareDescriptions: e.target.checked })
                }
              />
            </label>
            <label className="toggle-row">
              <span>Ignore letter case &amp; punctuation</span>
              <input
                type="checkbox"
                checked={settings.ignoreCaseAndPunctuation}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, ignoreCaseAndPunctuation: e.target.checked })
                }
              />
            </label>
            <label className="toggle-row">
              <span>Include already archived cards in scans</span>
              <input
                type="checkbox"
                checked={settings.includeArchived}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, includeArchived: e.target.checked })
                }
              />
            </label>
          </div>
        </section>

        <section className="settings-card">
          <h3 className="settings-card-title">Trello REST API (for Archiving Live Cards)</h3>
          <p className="settings-card-desc">
            {isTrelloMode
              ? 'Reading cards uses the Trello Power-Up SDK. Enter your Trello API Key and Token to archive cards directly from this modal.'
              : 'Running in standalone Demo Mode. Add a Trello Power-Up API Key and Token when embedding on Trello.'}
          </p>

          <form onSubmit={handleSaveCreds}>
            <div className="form-grid">
              <div>
                <label className="field-label" htmlFor="trello-api-key">
                  Trello API Key
                </label>
                <input
                  id="trello-api-key"
                  type="text"
                  className="text-input"
                  placeholder="32-character Trello Power-Up API key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="trello-token">
                  Trello Member Token
                </label>
                <input
                  id="trello-token"
                  type="password"
                  className="text-input"
                  placeholder="Read/write member token"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                />
              </div>
            </div>

            <div className="settings-actions">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button type="submit" className="btn-archive">
                  <Save size={15} />
                  <span>Save Credentials</span>
                </button>
                {!isTrelloMode && (
                  <button type="button" className="btn-outline" onClick={handleResetDemo}>
                    <RotateCcw size={14} />
                    <span>Reset Demo Board</span>
                  </button>
                )}
              </div>

              {savedNotice && (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    color: '#177B38',
                  }}
                >
                  <CheckCircle2 size={15} />
                  {savedNotice}
                </span>
              )}
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
