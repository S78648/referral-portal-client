import React from 'react';

export type BadgeTone = 'blue' | 'emerald' | 'amber' | 'rose' | 'teal' | 'slate';

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-brand-soft text-brand-text border-blue-200',
  emerald: 'bg-emerald-badge text-emerald-ink border-emerald-200',
  amber: 'bg-amber-badge text-amber-ink border-amber-200',
  rose: 'bg-rose-badge text-rose-ink border-rose-200',
  teal: 'bg-teal-badge text-teal-ink border-teal-200',
  slate: 'bg-surface-low text-ink-muted border-surface-border',
};

const DOT_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-brand',
  emerald: 'bg-emerald-main',
  amber: 'bg-amber-main',
  rose: 'bg-rose-main',
  teal: 'bg-teal-main',
  slate: 'bg-ink-subtle',
};

export function Badge({
  children,
  tone = 'slate',
  dot = false,
  className = '',
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${TONE_CLASSES[tone]} ${className}`}
    >
      {dot && <span className={`w-1.5 h-1.5 rounded-full ${DOT_CLASSES[tone]}`} />}
      {children}
    </span>
  );
}

export function statusTone(status: string): BadgeTone {
  const s = status.toUpperCase();
  if (['CREDITED', 'COMPLETED', 'PAID', 'ACTIVE', 'PASSED', 'SUCCESS'].includes(s)) return 'emerald';
  if (['PENDING', 'ON_PROCESS', 'ON PROCESS', 'PROCESSING', 'SCHEDULED', 'IN_PROGRESS'].includes(s)) return 'amber';
  if (['REJECTED', 'CANCELLED', 'INACTIVE', 'FAILED'].includes(s)) return 'rose';
  if (['PROMOTIONAL', 'MILESTONE', 'RECRUITER'].includes(s)) return 'blue';
  if (['MERCHANDISE', 'SPOT_ON'].includes(s)) return 'teal';
  return 'slate';
}

export function formatStatus(status: string): string {
  return status
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
