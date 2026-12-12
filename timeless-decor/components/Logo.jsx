export default function Logo({ name, light = false }) {
  return (
    <span className="inline-flex items-center gap-3">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        className={light ? 'text-bronze-light' : 'text-bronze'}
      >
        <circle cx="16" cy="16" r="14" stroke="currentColor" strokeWidth="1.5" />
        <path d="M16 7.5V16l5.5 3.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="16" cy="16" r="1.3" fill="currentColor" />
      </svg>
      <span className={`font-serif text-[1.35rem] font-medium tracking-wide ${light ? 'text-ivory' : 'text-charcoal'}`}>
        {name}
      </span>
    </span>
  );
}
