import { cn } from '@/lib/cn';

export function GridFloor({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none relative h-40 w-full overflow-hidden', className)}
    >
      <div
        className="absolute inset-x-[-20%] bottom-0 h-56 origin-bottom opacity-35"
        style={{
          transform: 'perspective(380px) rotateX(62deg)',
          backgroundImage:
            'linear-gradient(to right, var(--border-accent) 1px, transparent 1px), linear-gradient(to bottom, var(--border-accent) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.95), transparent)',
        }}
      />
    </div>
  );
}
