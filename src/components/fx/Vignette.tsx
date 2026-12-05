export function Vignette() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20"
      style={{
        background:
          'radial-gradient(circle at center, transparent 58%, rgba(5, 6, 10, 0.72) 100%)',
      }}
    />
  );
}
