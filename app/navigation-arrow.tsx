export function NavigationArrow({ direction, jump }: { direction: -1 | 1; jump?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform={direction < 0 ? "translate(24 0) scale(-1 1)" : undefined}>
        <path d="M4 12h14m-6-6 6 6-6 6" />
        {jump && <path d="M21 5v14" />}
      </g>
    </svg>
  );
}
