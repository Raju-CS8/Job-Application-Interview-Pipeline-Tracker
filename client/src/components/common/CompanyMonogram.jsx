const MONOGRAM_PALETTES = [
  { bg: '#ecece6', fg: '#2b2b27' },
  { bg: '#e6f4ee', fg: '#047857' },
  { bg: '#f0fdfa', fg: '#0f766e' },
  { bg: '#fef3c7', fg: '#b45309' },
  { bg: '#ffedd5', fg: '#c2410c' },
  { bg: '#fee2e2', fg: '#b91c1c' },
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
