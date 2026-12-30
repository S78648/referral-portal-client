import React from 'react';

export function Card({
  children,
  className = '',
  padding = true,
}: {
  children: React.ReactNode;
  className?: string;
  padding?: boolean;
}) {
  return (
    <div
      className={`bg-surface border border-surface-border rounded-md shadow-card ${padding ? 'p-5' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  subtext,
  icon,
  tone = 'blue',
  delta,
}: {
  label: string;
  value: string | number;
  subtext?: string;
  icon: React.ReactNode;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose' | 'teal' | 'slate';
  delta?: string;
}) {
  const iconTone = {
    blue: 'bg-brand-soft text-brand',
    emerald: 'bg-emerald-badge text-emerald-main',
    amber: 'bg-amber-badge text-amber-main',
    rose: 'bg-rose-badge text-rose-main',
    teal: 'bg-teal-badge text-teal-main',
    slate: 'bg-surface-low text-ink-muted',
  }[tone];

  return (
    <Card className="hover:border-slate-300 transition-colors duration-state">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-ink-muted">{label}</p>
          <p className="font-headline text-[28px] leading-tight font-bold text-ink tabular-nums mt-1.5">
            {value}
          </p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
          {icon}
        </div>
      </div>
      {(subtext || delta) && (
        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-surface-border/70">
          {delta && (
            <span className="text-xs font-semibold text-emerald-main tabular-nums">{delta}</span>
          )}
          {subtext && <span className="text-xs text-ink-subtle truncate">{subtext}</span>}
        </div>
      )}
    </Card>
  );
}
