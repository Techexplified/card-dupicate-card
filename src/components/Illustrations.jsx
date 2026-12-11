import React from 'react';

export function BrandLogo() {
  return (
    <svg width="46" height="36" viewBox="0 0 64 50" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="10"
        width="34"
        height="26"
        rx="5"
        transform="rotate(-9 4 10)"
        fill="#2F8E4B"
      />
      <rect x="20" y="13" width="36" height="27" rx="5" fill="#6BCB58" />
    </svg>
  );
}

export function GroupCardsIcon({ size = 40 }) {
  return (
    <svg
      width={size}
      height={Math.round(size * 0.85)}
      viewBox="0 0 48 40"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="3"
        y="9"
        width="28"
        height="21"
        rx="4"
        transform="rotate(-11 3 9)"
        fill="#DCF2E2"
        stroke="#1C6B3C"
        strokeWidth="2"
      />
      <rect
        x="15"
        y="14"
        width="28"
        height="21"
        rx="4"
        fill="#FFFFFF"
        stroke="#1C6B3C"
        strokeWidth="2"
      />
      <line x1="15" y1="21" x2="43" y2="21" stroke="#1C6B3C" strokeWidth="1.8" />
    </svg>
  );
}

export function HomeHeroIllustration() {
  return (
    <svg width="210" height="146" viewBox="0 0 220 154" fill="none" aria-hidden="true">
      {/* Soft mint background blob */}
      <path
        d="M35 84C28 52 54 21 96 18C136 15 178 33 185 68C192 103 163 132 121 134C80 136 42 115 35 84Z"
        fill="#DCF5E6"
      />

      {/* Orange burst lines */}
      <path d="M34 38L23 28" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M27 51L14 48" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M47 29L43 17" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />

      {/* Back card */}
      <g transform="rotate(-8 62 34)">
        <rect
          x="52"
          y="32"
          width="88"
          height="62"
          rx="9"
          fill="#FFFFFF"
          stroke="#19344E"
          strokeWidth="2.4"
        />
        <rect x="59" y="39" width="74" height="13" rx="4" fill="#3B82F6" />
        <rect x="61" y="61" width="44" height="5" rx="2.5" fill="#D5DEE6" />
        <rect x="61" y="72" width="32" height="5" rx="2.5" fill="#D5DEE6" />
      </g>

      {/* Front card */}
      <g transform="rotate(4 128 54)">
        <rect
          x="98"
          y="46"
          width="90"
          height="62"
          rx="9"
          fill="#FFFFFF"
          stroke="#19344E"
          strokeWidth="2.4"
        />
        <rect x="105" y="53" width="76" height="13" rx="4" fill="#60A5FA" />
        <rect x="108" y="75" width="48" height="5" rx="2.5" fill="#D5DEE6" />
        <rect x="108" y="85" width="34" height="5" rx="2.5" fill="#D5DEE6" />
      </g>

      {/* Magnifying glass */}
      <circle
        cx="132"
        cy="96"
        r="27"
        fill="#FFFFFF"
        stroke="#0F2942"
        strokeWidth="5"
      />
      <rect x="122" y="86" width="20" height="20" rx="4" fill="#60A5FA" />
      <rect x="125.5" y="89.5" width="5.5" height="11" rx="1.5" fill="#FFFFFF" />
      <rect x="133" y="89.5" width="5.5" height="7" rx="1.5" fill="#FFFFFF" />
      <path
        d="M152 116L170 134"
        stroke="#0F2942"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ScanningRingIllustration({ progress }) {
  const radius = 66;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, progress));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div style={{ position: 'relative', width: 158, height: 158 }}>
      <svg width="158" height="158" viewBox="0 0 158 158" aria-hidden="true">
        <circle
          cx="79"
          cy="79"
          r={radius}
          fill="#F7FBF8"
          stroke="#DCECD9"
          strokeWidth="10"
        />
        <circle
          cx="79"
          cy="79"
          r={radius}
          fill="none"
          stroke="#63BA66"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform="rotate(-90 79 79)"
          style={{ transition: 'stroke-dashoffset 0.14s linear' }}
        />

        {/* Center green cards + magnifier */}
        <g transform="translate(36, 42)">
          <g transform="rotate(-10 18 18)">
            <rect
              x="4"
              y="8"
              width="42"
              height="30"
              rx="5"
              fill="#FFFFFF"
              stroke="#1C6B3C"
              strokeWidth="2"
            />
            <rect x="8" y="13" width="34" height="6" rx="2" fill="#63BA66" />
            <rect x="9" y="24" width="22" height="3" rx="1.5" fill="#DCE8DF" />
            <rect x="9" y="30" width="16" height="3" rx="1.5" fill="#DCE8DF" />
          </g>
          <g transform="rotate(6 52 24)">
            <rect
              x="34"
              y="14"
              width="42"
              height="30"
              rx="5"
              fill="#FFFFFF"
              stroke="#1C6B3C"
              strokeWidth="2"
            />
            <rect x="38" y="19" width="34" height="6" rx="2" fill="#4FA663" />
            <rect x="39" y="30" width="22" height="3" rx="1.5" fill="#DCE8DF" />
          </g>
          <circle cx="46" cy="44" r="14" fill="#FFFFFF" stroke="#182B1E" strokeWidth="3.2" />
          <rect x="40" y="38" width="12" height="12" rx="2.5" fill="#7EC884" />
          <rect x="42.5" y="40.5" width="3" height="6.5" rx="1" fill="#FFFFFF" />
          <rect x="46.5" y="40.5" width="3" height="4.5" rx="1" fill="#FFFFFF" />
          <path d="M56 54L66 64" stroke="#182B1E" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
