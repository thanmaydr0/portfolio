import { GaugeBar } from '@/components/ui';

export interface MetricGaugeProps {
  label: string;
  value: number;
  statusText?: string;
}

export function MetricGauge({ label, value, statusText }: MetricGaugeProps) {
  return (
    <div className="chamfer-sm border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4">
      <GaugeBar label={label} value={value} statusText={statusText} />
    </div>
  );
}
