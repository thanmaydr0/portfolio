export function ViewportHudFrame() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-2 z-40 sm:inset-3">
      <span className="absolute top-0 left-0 h-5 w-5 border-t-2 border-l-2 border-[var(--accent-primary)]/70" />
      <span className="absolute top-0 right-0 h-5 w-5 border-t-2 border-r-2 border-[var(--accent-primary)]/70" />
      <span className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-[var(--accent-primary)]/70" />
      <span className="absolute right-0 bottom-0 h-5 w-5 border-r-2 border-b-2 border-[var(--accent-primary)]/70" />
    </div>
  );
}
