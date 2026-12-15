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

export function SettingsGearsIcon({ size = 42 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="19" cy="27" r="9" fill="#E6F5EA" stroke="#1E7B3F" strokeWidth="2.2" />
      <circle cx="19" cy="27" r="3.5" fill="#FFFFFF" stroke="#1E7B3F" strokeWidth="2" />
      <path
        d="M19 15V18M19 36V39M7 27H10M28 27H31M10.5 18.5L12.7 20.7M25.3 33.3L27.5 35.5M27.5 18.5L25.3 20.7M12.7 33.3L10.5 35.5"
        stroke="#1E7B3F"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="34" cy="15" r="6" fill="#FFFFFF" stroke="#1E7B3F" strokeWidth="2" />
      <circle cx="34" cy="15" r="2.2" fill="#E6F5EA" stroke="#1E7B3F" strokeWidth="1.8" />
      <path
        d="M34 6.5V9M34 21V23.5M25.5 15H28M40 15H42.5M28 9L29.8 10.8M38.2 19.2L40 21M40 9L38.2 10.8M29.8 19.2L28 21"
        stroke="#1E7B3F"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function AboutHeroIllustration() {
  return (
    <svg width="166" height="92" viewBox="0 0 180 100" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="54" rx="74" ry="38" fill="#E9F6EB" />
      <g transform="rotate(-11 45 24)">
        <rect
          x="42"
          y="22"
          width="66"
          height="46"
          rx="7"
          fill="#FFFFFF"
          stroke="#1C6B3C"
          strokeWidth="2.6"
        />
      </g>
      <g transform="rotate(4 88 32)">
        <rect
          x="74"
          y="30"
          width="68"
          height="46"
          rx="7"
          fill="#FFFFFF"
          stroke="#1C6B3C"
          strokeWidth="2.6"
        />
        <rect x="82" y="38" width="24" height="5" rx="2.5" fill="#9BD8A3" />
        <rect x="110" y="38" width="24" height="5" rx="2.5" fill="#DCEEE0" />
        <rect x="82" y="48" width="46" height="4" rx="2" fill="#E6F0E8" />
        <rect x="82" y="56" width="32" height="4" rx="2" fill="#E6F0E8" />
      </g>
      <path d="M138 22L147 13" stroke="#53B04E" strokeWidth="3" strokeLinecap="round" />
      <path d="M148 31L160 28" stroke="#53B04E" strokeWidth="3" strokeLinecap="round" />
      <path d="M131 15L133 5" stroke="#53B04E" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function ArchiveBoxIllustration() {
  return (
    <svg width="144" height="96" viewBox="0 0 150 100" fill="none" aria-hidden="true">
      <path d="M24 72C24 38 48 16 76 16C104 16 126 38 126 72H24Z" fill="#EDF7EE" />
      <g transform="rotate(-10 52 24)">
        <rect
          x="46"
          y="20"
          width="42"
          height="34"
          rx="4"
          fill="#FFFFFF"
          stroke="#1C6B3C"
          strokeWidth="2.2"
        />
        <rect x="52" y="27" width="24" height="4" rx="2" fill="#A9DBAF" />
        <rect x="52" y="34" width="18" height="3.5" rx="1.75" fill="#DCEADF" />
      </g>
      <g transform="rotate(6 78 24)">
        <rect
          x="64"
          y="22"
          width="44"
          height="34"
          rx="4"
          fill="#FFFFFF"
          stroke="#1C6B3C"
          strokeWidth="2.2"
        />
        <rect x="70" y="29" width="26" height="4" rx="2" fill="#89CD91" />
        <rect x="70" y="36" width="20" height="3.5" rx="1.75" fill="#DCEADF" />
      </g>
      {/* Green Archive Box */}
      <rect x="38" y="47" width="74" height="12" rx="3" fill="#63B83E" />
      <rect x="43" y="59" width="64" height="30" rx="4" fill="#4BA232" />
      <rect x="65" y="67" width="20" height="5" rx="2.5" fill="#FFFFFF" opacity="0.92" />
      {/* Burst strokes */}
      <path d="M116 24L126 14" stroke="#53B04E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M122 33L134 30" stroke="#53B04E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M108 17L110 7" stroke="#53B04E" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function ArchiveSuccessIllustration() {
  return (
    <svg width="132" height="92" viewBox="0 0 132 92" fill="none" aria-hidden="true">
      <circle cx="66" cy="48" r="32" fill="#59AD32" />
      <path
        d="M52 48.5L61.5 58L80.5 39"
        stroke="#FFFFFF"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M27 32L18 24" stroke="#85C75B" strokeWidth="3" strokeLinecap="round" />
      <path d="M22 46L11 46" stroke="#85C75B" strokeWidth="3" strokeLinecap="round" />
      <path d="M105 32L114 24" stroke="#85C75B" strokeWidth="3" strokeLinecap="round" />
      <circle cx="109" cy="54" r="3" fill="#85C75B" />
      <circle cx="34" cy="18" r="2.5" fill="#85C75B" />
    </svg>
  );
}

export function HomeHeroIllustration() {
  return (
    <svg width="210" height="146" viewBox="0 0 220 154" fill="none" aria-hidden="true">
      <path
        d="M35 84C28 52 54 21 96 18C136 15 178 33 185 68C192 103 163 132 121 134C80 136 42 115 35 84Z"
        fill="#DCF5E6"
      />
      <path d="M34 38L23 28" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M27 51L14 48" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M47 29L43 17" stroke="#F59E0B" strokeWidth="3.2" strokeLinecap="round" />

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

      <circle cx="132" cy="96" r="27" fill="#FFFFFF" stroke="#0F2942" strokeWidth="5" />
      <rect x="122" y="86" width="20" height="20" rx="4" fill="#60A5FA" />
      <rect x="125.5" y="89.5" width="5.5" height="11" rx="1.5" fill="#FFFFFF" />
      <rect x="133" y="89.5" width="5.5" height="7" rx="1.5" fill="#FFFFFF" />
      <path d="M152 116L170 134" stroke="#0F2942" strokeWidth="7.5" strokeLinecap="round" />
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
