import { HudPanel } from '@/components/ui';

export interface ArchitectureDiagramProps {
  title: string;
  stack: string[];
  domains: string[];
}

export function ArchitectureDiagram({ title, stack, domains }: ArchitectureDiagramProps) {
  const clientNodes = stack.filter((s) =>
    /(react|expo|electron|chrome|html|tailwind|three)/i.test(s),
  );
  const coreNodes = stack.filter((s) =>
    /(fastapi|express|node|python|socket|webrtc|chess|scikit|pytorch|opencv)/i.test(s),
  );
  const dataNodes = stack.filter((s) =>
    /(supabase|sql|sqlite|postgres|docker|terraform|gemini|openai|elevenlabs|modal|solidity)/i.test(
      s,
    ),
  );

  const layers = [
    {
      label: '01 // CLIENT_INTERFACE',
      items: clientNodes.length > 0 ? clientNodes : [domains[0] ?? 'Client Surface'],
    },
    {
      label: '02 // CORE_RUNTIME',
      items: coreNodes.length > 0 ? coreNodes : [stack[0] ?? 'Core Logic'],
    },
    {
      label: '03 // DATA_&_CLOUD',
      items: dataNodes.length > 0 ? dataNodes : ['Local / Cloud State'],
    },
  ];

  return (
    <HudPanel title="SYS//ARCHITECTURE_TOPOLOGY" telemetry={title}>
      <svg
        role="img"
        aria-label={`${title} three-layer architecture diagram`}
        viewBox="0 0 820 210"
        className="w-full"
      >
        <defs>
          <marker
            id="hud-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent-primary)" />
          </marker>
        </defs>

        {layers.map((layer, idx) => {
          const x = 18 + idx * 276;
          return (
            <g key={layer.label}>
              <rect
                x={x}
                y={22}
                width={232}
                height={166}
                fill="var(--bg-void)"
                stroke="var(--accent-primary)"
                strokeOpacity={idx === 1 ? '0.9' : '0.45'}
                strokeWidth="1.5"
              />
              <text
                x={x + 14}
                y={48}
                fill="var(--accent-primary)"
                fontFamily="monospace"
                fontSize="11"
              >
                {layer.label}
              </text>
              <line
                x1={x + 14}
                y1={58}
                x2={x + 218}
                y2={58}
                stroke="var(--border-subtle)"
                strokeWidth="1"
              />
              {layer.items.slice(0, 4).map((item, itemIdx) => (
                <text
                  key={item}
                  x={x + 16}
                  y={84 + itemIdx * 24}
                  fill="var(--text-primary)"
                  fontFamily="monospace"
                  fontSize="12"
                >
                  &gt; {item.slice(0, 24)}
                </text>
              ))}
              {idx < layers.length - 1 && (
                <line
                  x1={x + 234}
                  y1={105}
                  x2={x + 272}
                  y2={105}
                  stroke="var(--accent-primary)"
                  strokeWidth="2"
                  markerEnd="url(#hud-arrow)"
                />
              )}
            </g>
          );
        })}
      </svg>
    </HudPanel>
  );
}
