import React from 'react';
import { Home, CreditCard, Settings, Info, Lightbulb } from 'lucide-react';
import { BrandLogo } from './Illustrations.jsx';

const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'duplicates', label: 'Duplicates', icon: CreditCard },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'about', label: 'About', icon: Info },
];

export default function Sidebar({ activeNav, onNavigate, proTipText, duplicateCount }) {
  return (
    <aside className="sidebar" aria-label="Primary Navigation">
      <div className="sidebar-top">
        <div className="brand-block">
          <BrandLogo />
          <h1 className="brand-title">
            Duplicate Card
            <br />
            Detector
          </h1>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => onNavigate(item.id)}
              >
                <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.label}</span>
                {item.id === 'duplicates' && typeof duplicateCount === 'number' && duplicateCount > 0 && (
                  <span className="nav-badge">{duplicateCount}</span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="pro-tip-card">
          <div className="pro-tip-header">
            <Lightbulb size={15} color="#F59E0B" fill="#FBBF24" />
            <span>Pro Tip</span>
          </div>
          <p className="pro-tip-text">{proTipText}</p>
        </div>
      </div>

      <svg
        className="sidebar-wave"
        viewBox="0 0 215 64"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0 30C42 12 88 48 136 30C168 18 192 26 215 40V64H0V30Z"
          fill="#D4ECD8"
          opacity="0.7"
        />
        <path
          d="M0 44C54 26 112 58 164 42C186 35 202 38 215 48V64H0V44Z"
          fill="#BFE3C6"
          opacity="0.75"
        />
      </svg>
    </aside>
  );
}
