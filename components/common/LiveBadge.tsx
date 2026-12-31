'use client';

import React from 'react';
import { useI18n } from '@/i18n/hooks';

export type LiveBadgeVariant = 'live' | 'upcoming' | 'ended' | 'offline' | 'cancelled' | 'draft';

export function LiveBadge({
  variant = 'live',
  size = 'sm',
  labelOverride,
  className = '',
}: {
  variant?: LiveBadgeVariant;
  size?: 'xs' | 'sm' | 'md';
  labelOverride?: string;
  className?: string;
}) {
  const { t, lang } = useI18n();

  const label =
    labelOverride ??
    (variant === 'live'
      ? lang === 'hi'
        ? 'लाइव'
        : 'LIVE'
      : variant === 'upcoming'
      ? lang === 'hi'
        ? 'आगामी'
        : 'UPCOMING'
      : variant === 'ended'
      ? t.dashboard.status.ended
      : variant === 'cancelled'
      ? t.dashboard.status.cancelled
      : variant === 'draft'
      ? t.dashboard.status.draft
      : t.dashboard.status.offline);

  const sizeClass =
    size === 'xs'
      ? 'h-[18px] px-1.5 text-[9px] gap-1'
      : size === 'md'
      ? 'h-7 px-3 text-[11px] gap-1.5'
      : 'h-[22px] px-2.5 text-[10px] gap-1.5';

  const colorClass =
    variant === 'live'
      ? 'bg-[#E31B32] text-white shadow-sm ring-1 ring-white/25'
      : variant === 'upcoming'
      ? 'bg-[#1746A2] text-white'
      : variant === 'ended'
      ? 'bg-slate-700 text-white'
      : variant === 'cancelled'
      ? 'bg-amber-600 text-white'
      : 'bg-slate-200 text-slate-700';

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-black uppercase tracking-wider whitespace-nowrap shrink-0 leading-none select-none align-middle ${sizeClass} ${colorClass} ${className}`}
    >
      {variant === 'live' && (
        <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0 animate-pulse" aria-hidden="true" />
      )}
      <span className="leading-none">{label}</span>
    </span>
  );
}
