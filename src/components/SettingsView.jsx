import React, { useState } from 'react';
import {
  Bell,
  Check,
  CheckCircle2,
  KeyRound,
  RefreshCw,
  SlidersHorizontal,
  Target,
} from 'lucide-react';
import { DEFAULT_SETTINGS } from '../utils/duplicateDetector.js';
import { SettingsGearsIcon } from './Illustrations.jsx';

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
  const [showApiForm, setShowApiForm] = useState(
    Boolean(!credentials.apiKey || !credentials.token)
  );

  const handleSaveCreds = async (e) => {
    e.preventDefault();
    await onSaveCredentials({ apiKey, token });
    setSavedNotice('Trello credentials saved.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_SETTINGS);
    setSavedNotice('Settings restored to default.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  const handleResetDemo = () => {
    onResetDemo();
    setSavedNotice('Demo board reset to 128 cards.');
    setTimeout(() => setSavedNotice(''), 2500);
  };

  return (
    <div className="content-view">
      <div className="view-header-row" style={{ marginBottom: 16 }}>
        <div className="view-title-group">
          <SettingsGearsIcon size={44} />
          <div>
            <h2 className="view-title">Settings</h2>
            <p className="view-subtitle">
              Customize how the Duplicate Card Detector works for your boards.
            </p>
          </div>
        </div>
      </div>

      <div className="settings-stack">
        {/* 1. Duplicate Detection */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon">
              <Target size={20} color="#21783F" />
            </span>
            <div>
              <h3 className="settings-row-title">Duplicate Detection</h3>
              <p className="settings-row-desc">Choose how we identify duplicate cards.</p>
            </div>
          </div>

          <div className="settings-split-right">
            <label className="choice-item">
              <input
                type="radio"
                name="detectionMode"
                className="sr-only-input"
                checked={settings.detectionMode === 'exact'}
                onChange={() => onUpdateSettings({ ...settings, detectionMode: 'exact' })}
              />
              <span
                className={`custom-radio ${settings.detectionMode === 'exact' ? 'is-checked' : ''}`}
              >
                {settings.detectionMode === 'exact' && <span className="custom-radio-dot" />}
              </span>
              <div>
                <div className="choice-title">Exact Match</div>
                <div className="choice-sub">Find cards with the same title (100% match)</div>
              </div>
            </label>

            <label className="choice-item">
              <input
                type="radio"
                name="detectionMode"
                className="sr-only-input"
                checked={settings.detectionMode !== 'exact'}
                onChange={() => onUpdateSettings({ ...settings, detectionMode: 'similar' })}
              />
              <span
                className={`custom-radio ${settings.detectionMode !== 'exact' ? 'is-checked' : ''}`}
              >
                {settings.detectionMode !== 'exact' && <span className="custom-radio-dot" />}
              </span>
              <div style={{ flex: 1 }}>
                <div className="choice-title">Similar Match</div>
                <div className="choice-sub">
                  Find cards with similar titles (e.g., {settings.similarityThreshold}%+ match)
                </div>
                {settings.detectionMode !== 'exact' && (
                  <div className="inline-threshold-row">
                    <input
                      type="range"
                      min="60"
                      max="95"
                      step="1"
                      className="slider-input"
                      value={settings.similarityThreshold}
                      onChange={(e) =>
                        onUpdateSettings({
                          ...settings,
                          similarityThreshold: Number(e.target.value),
                        })
                      }
                    />
                    <span className="slider-value">{settings.similarityThreshold}%</span>
                  </div>
                )}
              </div>
            </label>

            <label className="choice-item">
              <input
                type="checkbox"
                className="sr-only-input"
                checked={settings.compareDescriptions}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, compareDescriptions: e.target.checked })
                }
              />
              <span
                className={`custom-checkbox ${settings.compareDescriptions ? 'is-checked' : ''}`}
              >
                {settings.compareDescriptions && <Check size={12} strokeWidth={3} />}
              </span>
              <div>
                <div className="choice-title">Check card description as well</div>
                <div className="choice-sub">Also compare card descriptions for better results</div>
              </div>
            </label>
          </div>
        </section>

        {/* 2. Scan Preferences */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon">
              <SlidersHorizontal size={19} color="#21783F" />
            </span>
            <div>
              <h3 className="settings-row-title">Scan Preferences</h3>
              <p className="settings-row-desc">Set default options for scanning boards.</p>
            </div>
          </div>

          <div className="settings-split-right">
            <label className="choice-item compact">
              <input
                type="checkbox"
                className="sr-only-input"
                checked={settings.includeArchived}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, includeArchived: e.target.checked })
                }
              />
              <span className={`custom-checkbox ${settings.includeArchived ? 'is-checked' : ''}`}>
                {settings.includeArchived && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="choice-inline-label">Include closed (archived) cards</span>
            </label>

            <label className="choice-item compact">
              <input
                type="checkbox"
                className="sr-only-input"
                checked={settings.groupByMatchType}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, groupByMatchType: e.target.checked })
                }
              />
              <span className={`custom-checkbox ${settings.groupByMatchType ? 'is-checked' : ''}`}>
                {settings.groupByMatchType && <Check size={12} strokeWidth={3} />}
              </span>
              <span className="choice-inline-label">
                Group duplicates by match type (Exact / Similar)
              </span>
            </label>
          </div>
        </section>

        {/* 3. Notifications */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon">
              <Bell size={19} color="#21783F" />
            </span>
            <div>
              <h3 className="settings-row-title">Notifications</h3>
              <p className="settings-row-desc">Choose what alerts you want to receive.</p>
            </div>
          </div>

          <div className="settings-split-right">
            <label className="choice-item compact">
              <button
                type="button"
                role="switch"
                aria-checked={settings.showArchiveConfirmation}
                className={`toggle-switch ${settings.showArchiveConfirmation ? 'is-on' : ''}`}
                onClick={() =>
                  onUpdateSettings({
                    ...settings,
                    showArchiveConfirmation: !settings.showArchiveConfirmation,
                  })
                }
              >
                <span className="toggle-switch-thumb" />
              </button>
              <span className="choice-inline-label">
                Show a confirmation after archiving cards
              </span>
            </label>
          </div>
        </section>

        {/* 4. Reset */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon">
              <RefreshCw size={19} color="#21783F" />
            </span>
            <div>
              <h3 className="settings-row-title">Reset</h3>
              <p className="settings-row-desc">Restore settings to default.</p>
            </div>
          </div>

          <div className="settings-split-right">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <button type="button" className="btn-outline" onClick={handleResetDefaults}>
                <RefreshCw size={14} />
                <span>Reset to Default</span>
              </button>
              {!isTrelloMode && (
                <button type="button" className="btn-outline" onClick={handleResetDemo}>
                  <span>Reset Demo Board</span>
                </button>
              )}
              {savedNotice && (
                <span className="saved-pill">
                  <CheckCircle2 size={14} />
                  {savedNotice}
                </span>
              )}
            </div>
          </div>
        </section>

        {/* 5. Trello REST API Connection */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon">
              <KeyRound size={19} color="#21783F" />
            </span>
            <div>
              <h3 className="settings-row-title">Trello REST API</h3>
              <p className="settings-row-desc">
                {credentials.apiKey && credentials.token
                  ? 'Credentials saved for archiving live Trello cards.'
                  : 'Required for archiving cards directly on live Trello boards.'}
              </p>
            </div>
          </div>

          <div className="settings-split-right">
            {!showApiForm ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="saved-pill">
                  <CheckCircle2 size={14} />
                  Connected
                </span>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowApiForm(true)}
                >
                  Edit Credentials
                </button>
              </div>
            ) : (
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
                      placeholder="32-character API key"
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
                      placeholder="ATTA... token"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                    />
                  </div>
                </div>
                <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <button type="submit" className="btn-archive">
                    Save Credentials
                  </button>
                  {credentials.apiKey && credentials.token && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => setShowApiForm(false)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
