import { Chip, HudPanel } from '@/components/ui';

export interface StackGridProps {
  stack: string[];
  domains?: string[];
  tags?: string[];
}

export function StackGrid({ stack, domains = [], tags = [] }: StackGridProps) {
  return (
    <HudPanel title="SYS//TECH_STACK" telemetry={`${stack.length} MODULES`}>
      <div className="space-y-4">
        <div>
          <p className="mb-2 font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
            Core Stack
          </p>
          <div className="flex flex-wrap gap-2">
            {stack.map((tech) => (
              <Chip key={tech} tone="accent">
                {tech}
              </Chip>
            ))}
          </div>
        </div>

        {domains.length > 0 && (
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
              Domains
            </p>
            <div className="flex flex-wrap gap-2">
              {domains.map((domain) => (
                <Chip key={domain} tone="info">
                  {domain}
                </Chip>
              ))}
            </div>
          </div>
        )}

        {tags.length > 0 && (
          <div>
            <p className="mb-2 font-mono text-[10px] tracking-widest text-[var(--text-muted)] uppercase">
              Tags
            </p>
            <div className="flex flex-wrap gap-1.5">
              {tags.map((tag) => (
                <Chip key={tag}>#{tag}</Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </HudPanel>
  );
}
