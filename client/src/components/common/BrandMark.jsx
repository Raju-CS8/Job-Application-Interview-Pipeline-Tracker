export default function BrandMark({ size = 28, theme = 'light' }) {
  const bg = theme === 'dark' ? '#ffffff' : '#141413';
  const bar1 = theme === 'dark' ? 'rgba(20,20,19,0.35)' : 'rgba(255,255,255,0.42)';
  const bar2 = theme === 'dark' ? 'rgba(20,20,19,0.68)' : 'rgba(255,255,255,0.76)';
  const bar3 = '#15803d';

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
      <rect x="7" y="16" width="4.5" height="9" rx="1.4" fill={bar1} />
      <rect x="13.75" y="11.5" width="4.5" height="13.5" rx="1.4" fill={bar2} />
      <rect x="20.5" y="7" width="4.5" height="18" rx="1.4" fill={theme === 'dark' ? bar3 : '#34d399'} />
    </svg>
  );
}
