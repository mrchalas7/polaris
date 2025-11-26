import React from 'react';

const colorMap = {
  oasis: ['#023E8A','#00B4D8'],
  foromayores: ['#0ea5e9','#6366f1'],
  csw: ['#be185d','#fb7185'],
  peacebuilding: ['#065f46','#06b6d4'],
  'csnu-extremo': ['#4b0000','#ef4444'],
  cij: ['#1e293b','#6366f1'],
  carp: ['#083344','#38bdf8'],
  ceap: ['#065f46','#14b8a6'],
  segunda: ['#3730a3','#06b6d4'],
  onuturismo: ['#92400e','#f59e0b'],
  tercera: ['#9f1239','#fb7185'],
  coi: ['#b91c1c','#fb7185'],
  pspl: ['#065f46','#0ea5e9'],
  cdh: ['#0f172a','#38bdf8'],
  csnu: ['#0b1220','#06b6d4'],
  oms: ['#065f46','#10b981'],
  bretton: ['#6d28d9','#f472b6'],
  unicef: ['#0ea5e9','#7dd3fc'],
  ua: ['#065f46','#a3e635'],
};

export default function CommissionIcon({ id, label, logo, text, size = 56 }) {
  const displayText = text || (label || id || '').split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
  const palette = colorMap[id] || ['#0ea5e9','#60a5fa'];
  const [c1, c2] = palette;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={`g-${id}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="64" height="64" rx="12" fill={`url(#g-${id})`} />
      <circle cx="16" cy="16" r="10" fill="rgba(255,255,255,0.08)" />
      {logo ? (
        <text x="50%" y="55%" textAnchor="middle" fontFamily="Apple Color Emoji, Segoe UI Emoji, Noto Color Emoji, sans-serif" fontSize="32" dominantBaseline="middle">{logo}</text>
      ) : (
        <text x="50%" y="54%" textAnchor="middle" fontFamily="Inter, Arial, sans-serif" fontSize={displayText.length > 2 ? "13" : "20"} fontWeight="700" fill="#ffffff" opacity="0.98">{displayText}</text>
      )}
    </svg>
  );
}
