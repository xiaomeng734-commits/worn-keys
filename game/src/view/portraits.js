// Small SVG portraits of the islanders, drawn from each person's colours in telegrams.js:
// a sky disc, coat shoulders, a face, hair and two eyes. Original, flat and readable when small.

export function portraitSvg(person, size = 76) {
  const { skin, hair, coat } = person;
  return `<svg width="${size}" height="${size}" viewBox="0 0 80 80" aria-hidden="true">
    <rect width="80" height="80" fill="#9cc3d5"/>
    <path d="M0 64 Q40 30 80 64 L80 80 L0 80 Z" fill="#3d6a85" opacity=".5"/>
    <path d="M10 80 Q14 56 40 54 Q66 56 70 80 Z" fill="${coat}" stroke="#1f1a14" stroke-width="2"/>
    <path d="M33 56 L40 66 L47 56" fill="none" stroke="#1f1a14" stroke-width="2"/>
    <ellipse cx="40" cy="36" rx="15" ry="18" fill="${skin}" stroke="#1f1a14" stroke-width="2"/>
    <path d="M24 34 Q24 14 40 14 Q58 14 56 34 Q50 24 40 24 Q30 24 24 34 Z" fill="${hair}" stroke="#1f1a14" stroke-width="2"/>
    <circle cx="34" cy="37" r="2.4" fill="#1f1a14"/>
    <circle cx="46" cy="37" r="2.4" fill="#1f1a14"/>
    <path d="M35 46 Q40 49 45 46" fill="none" stroke="#1f1a14" stroke-width="2" stroke-linecap="round"/>
  </svg>`;
}
