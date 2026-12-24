export default function BrandMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={{
        flexShrink: 0,
        display: 'block',
        filter: 'drop-shadow(0 4px 10px rgba(16, 185, 129, 0.42))',
      }}
    >
      <defs>
        <linearGradient id="thPlaneGrad" x1="2" y1="4" x2="30" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="55%" stopColor="#059669" />
          <stop offset="100%" stopColor="#0f766e" />
        </linearGradient>
      </defs>
      <path
        d="M28.6 4.1a1.2 1.2 0 0 0-1.26-.2L3.9 13.7a1.2 1.2 0 0 0 .06 2.24l9.12 3.12 3.12 9.12a1.2 1.2 0 0 0 2.24.06l9.8-23.44a1.2 1.2 0 0 0-.34-1.3Z"
        fill="url(#thPlaneGrad)"
      />
      <path
        d="M13.08 19.06 26.8 6.4l-9.6 15.86-4.12-3.2Z"
        fill="#ffffff"
        fillOpacity="0.28"
      />
    </svg>
  );
}
