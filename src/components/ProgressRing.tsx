interface ProgressRingProps {
  percent: number;
  size?: number;
  stroke?: number;
  tone?: 'light' | 'dark' | 'coral';
  label?: string;
}

export function ProgressRing({
  percent,
  size = 56,
  stroke = 5,
  tone = 'dark',
  label,
}: ProgressRingProps) {
  const safePercent = Math.max(0, Math.min(100, percent));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePercent / 100) * circumference;
  const toneClass = tone === 'light' ? 'ring-light' : tone === 'coral' ? 'ring-coral' : 'ring-dark';

  return (
    <div
      className={`progress-ring ${toneClass}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label ?? `${safePercent}% complete`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="ring-track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
        />
        <circle
          className="ring-value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span className="ring-label">{safePercent}%</span>
    </div>
  );
}
