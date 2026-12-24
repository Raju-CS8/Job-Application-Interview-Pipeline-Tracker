export default function BrandMark({ size = 28, theme = 'dark' }) {
  const isLightOnDark = theme === 'dark';
  const bg = isLightOnDark ? '#ffffff' : '#141e33';
  const fg = isLightOnDark ? '#141e33' : '#ffffff';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect width="32" height="32" rx="7" fill={bg} />
      <path
        d="M9.5 10.5H22.5V13.6H17.65V22.5H14.35V13.6H9.5V10.5Z"
        fill={fg}
      />
    </svg>
  );
}
