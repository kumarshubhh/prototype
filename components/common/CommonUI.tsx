'use client';

import React from 'react';
import Link from 'next/link';
import { STATUS_META } from '@/constants';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import type { AdPlacement, ArticleStatus } from '@/types';
import { IconAlertTriangle, IconCheckCircle, IconX } from './Icons';

export function BrandLogo({ compact = false, dark = false }: { compact?: boolean; dark?: boolean }) {
  const { t } = useI18n();
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 group shrink-0">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-[#1746A2] text-white shadow-sm ring-1 ring-white/15">
        <span className="font-black text-base tracking-tighter">G</span>
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E31B32] text-[8px] font-black text-white shadow">
          24
        </span>
      </div>
      <div className="flex flex-col leading-none">
        <div className="flex items-center gap-1.5">
          <span className={`font-black tracking-tight ${compact ? 'text-base' : 'text-lg sm:text-xl'} ${dark ? 'text-white' : 'text-[#101828]'}`}>
            {t.brand.name}
          </span>
        </div>
        <span className={`text-[10px] font-bold tracking-[0.16em] uppercase mt-0.5 ${dark ? 'text-blue-200' : 'text-[#1746A2]'}`}>
          {t.brand.subtitle}
        </span>
      </div>
    </Link>
  );
}

export function StatusBadge({ status }: { status: ArticleStatus }) {
  const { t } = useI18n();
  const meta = STATUS_META[status];
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}>
      {t.dashboard.status[status] ?? meta.label}
    </span>
  );
}

export function SectionHeading({
  title,
  hindi,
  accent = '#1746A2',
  href,
  linkLabel = 'View All',
}: {
  title: string;
  hindi?: string;
  accent?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between border-b-2 border-slate-200 pb-2 mb-5">
      <div className="flex items-center gap-2.5">
        <span className="h-6 w-1.5 rounded-full" style={{ backgroundColor: accent }} />
        <div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#101828] leading-tight">
            {title}
          </h2>
          {hindi && <p className="text-[11px] font-medium text-slate-500">{hindi}</p>}
        </div>
      </div>
      {href && (
        <Link
          href={href}
          className="text-xs font-bold uppercase tracking-wider text-[#1746A2] hover:text-[#E31B32] transition-colors shrink-0"
        >
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

export function AdBanner({ placement, className = '' }: { placement: AdPlacement; className?: string }) {
  const { db } = useAppStore();
  const { t } = useI18n();
  const ad = db.ads.find((a) => a.placement === placement && a.active);
  if (!ad) return null;

  const isSidebar = placement === 'homepage_sidebar';

  return (
    <Link
      href={ad.targetUrl || '/advertise'}
      className={`group block overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-shadow ${className}`}
    >
      <div className="flex items-center justify-between bg-slate-50 px-3 py-1 border-b border-slate-100">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{t.home.adLabel}</span>
        <span className="text-[10px] font-medium text-slate-400">{ad.advertiser}</span>
      </div>
      <div className={`relative ${isSidebar ? 'p-3' : 'flex flex-col sm:flex-row items-center gap-4 p-3 sm:p-4'}`}>
        <img
          src={ad.imageUrl}
          alt={ad.title}
          className={`${isSidebar ? 'w-full h-36 rounded-lg mb-3' : 'w-full sm:w-44 h-24 sm:h-20 rounded-lg shrink-0'} object-cover`}
        />
        <div className="min-w-0 flex-1">
          <p className="text-sm sm:text-base font-extrabold text-[#101828] group-hover:text-[#1746A2] transition-colors line-clamp-2">
            {ad.title}
          </p>
          <p className="text-xs text-slate-500 mt-1">{t.home.sponsoredBy} {ad.advertiser} • {t.home.clickToLearnMore}</p>
        </div>
        {!isSidebar && (
          <span className="shrink-0 rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white group-hover:bg-[#E31B32] transition-colors">
            {t.home.explore}
          </span>
        )}
      </div>
    </Link>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <IconAlertTriangle size={22} />
      </div>
      <h3 className="text-base font-bold text-[#101828]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-500">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ToastContainer() {
  const { toasts, dismissToast } = useAppStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-full max-w-xs sm:max-w-sm px-4 sm:px-0 no-print">
      {toasts.map((t) => {
        const colors =
          t.tone === 'success'
            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
            : t.tone === 'error'
            ? 'border-red-200 bg-red-50 text-red-900'
            : t.tone === 'warning'
            ? 'border-amber-200 bg-amber-50 text-amber-900'
            : 'border-blue-200 bg-blue-50 text-blue-900';
        return (
          <div
            key={t.id}
            className={`flex items-start gap-2.5 rounded-xl border p-3 shadow-lg ${colors}`}
          >
            <span className="mt-0.5 shrink-0">
              {t.tone === 'success' ? <IconCheckCircle size={17} /> : <IconAlertTriangle size={17} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold">{t.title}</p>
              {t.message && <p className="text-[11px] opacity-85 mt-0.5 truncate">{t.message}</p>}
            </div>
            <button onClick={() => dismissToast(t.id)} className="opacity-60 hover:opacity-100" aria-label="Dismiss">
              <IconX size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  danger = false,
  children,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  children?: React.ReactNode;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-[1px]">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-200">
        <h3 className="text-lg font-extrabold text-[#101828]">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>
        {children && <div className="mt-4">{children}</div>}
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-xs font-bold text-white shadow-sm ${
              danger ? 'bg-[#E31B32] hover:bg-red-700' : 'bg-[#1746A2] hover:bg-[#10347A]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
