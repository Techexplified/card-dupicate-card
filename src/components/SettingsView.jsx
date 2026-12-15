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
  hasCredentials,
  onOpenApiModal,
}) {
  const [savedNotice, setSavedNotice] = useState('');

  const handleResetDefaults = () => {
    onUpdateSettings(DEFAULT_SETTINGS);
    setSavedNotice('Settings restored to default.');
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

        <button
          type="button"
          className="btn-outline"
          onClick={onOpenApiModal}
          title="Configure Trello API Key and Member Token"
        >
          <KeyRound size={14} />
          <span>{hasCredentials ? 'Trello API Connected' : 'Connect Trello API'}</span>
        </button>
      </div>

      <div className="settings-stack">
        {/* 1. Duplicate Detection */}
        <section className="settings-split-row">
          <div className="settings-split-left">
            <span className="settings-row-icon-plain">
              <Target size={22} color="#21783F" strokeWidth={1.9} />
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
            <span className="settings-row-icon-plain">
              <SlidersHorizontal size={21} color="#21783F" strokeWidth={1.9} />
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
            <span className="settings-row-icon-plain">
              <Bell size={21} color="#21783F" strokeWidth={1.9} />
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
            <span className="settings-row-icon-plain">
              <RefreshCw size={21} color="#21783F" strokeWidth={1.9} />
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
              {savedNotice && (
                <span className="saved-pill">
                  <CheckCircle2 size={14} />
                  {savedNotice}
                </span>
              )}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
