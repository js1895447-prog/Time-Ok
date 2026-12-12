/** Minimal clock-hand spinner used for loading states. */
export default function ClockLoader({ label = 'Loading', size = 44 }) {
  return (
    <div className="flex flex-col items-center gap-4" role="status" aria-live="polite">
      <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className="text-bronze" aria-hidden="true">
        <circle cx="24" cy="24" r="21" stroke="currentColor" strokeWidth="1.5" opacity="0.35" />
        <g className="origin-center animate-hand" style={{ transformOrigin: '24px 24px' }}>
          <path d="M24 9v15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </g>
        <circle cx="24" cy="24" r="2" fill="currentColor" />
      </svg>
      <span className="text-xs uppercase tracking-[0.25em] text-charcoal-soft">{label}</span>
    </div>
  );
}

export function Spinner({ className = 'h-4 w-4' }) {
  return (
    <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
