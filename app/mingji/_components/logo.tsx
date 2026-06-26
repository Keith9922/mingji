// 明济 Logo —— 圆角方标内一条心电脉搏(医疗 + 守护 + 暖意),末端暖色心跳点。
export function MingjiLogo({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className={className}
      role="img"
      aria-label="明济"
    >
      <defs>
        <linearGradient id="mjLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="url(#mjLogoGrad)" />
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#ffffff" opacity="0.06" />
      <path
        d="M8 21.5 H14.5 L17.2 13 L21.4 28.5 L24.2 21.5 H30"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="21.5" r="2.1" fill="#fbbf24" />
    </svg>
  );
}
