const MONOGRAM_PALETTES = [
  { bg: '#ecece6', fg: '#2b2b27' },
  { bg: '#e8eff5', fg: '#1d4e89' },
  { bg: '#e7f2ef', fg: '#0f6b4e' },
  { bg: '#f6ede3', fg: '#9a5b13' },
  { bg: '#e9f1f3', fg: '#0e6270' },
  { bg: '#f3e9e9', fg: '#8f3030' },
];

export default function CompanyMonogram({ name = '', size = 28 }) {
  const clean = name.trim() || '?';
  const letter = clean[0].toUpperCase();
  const hash = clean.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const palette = MONOGRAM_PALETTES[hash % MONOGRAM_PALETTES.length];

  return (
    <span
      className="company-monogram"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.44),
        backgroundColor: palette.bg,
        color: palette.fg,
      }}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}
