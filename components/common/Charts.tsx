'use client';

import React, { useState } from 'react';
import { formatCompactNumber } from '@/lib/utils/format';

export interface ChartPoint {
  label: string;
  value: number;
  secondary?: number;
}

export function AreaViewsChart({ data, color = '#1746A2' }: { data: ChartPoint[]; color?: string }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const w = 640;
  const h = 220;
  const padX = 36;
  const padY = 24;
  const maxVal = Math.max(...data.map((d) => d.value), 10);

  const pts = data.map((d, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * (w - padX * 2);
    const y = h - padY - (d.value / maxVal) * (h - padY * 2);
    return { x, y, ...d };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1]?.x ?? padX} ${h - padY} L ${padX} ${h - padY} Z`;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-56 overflow-visible">
        <defs>
          <linearGradient id="areaGradBlue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.22" />
            <stop offset="100%" stopColor={color} stopOpacity="0.01" />
          </linearGradient>
        </defs>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = h - padY - t * (h - padY * 2);
          return (
            <g key={t}>
              <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="#E2E8F0" strokeDasharray="4 4" />
              <text x={padX - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#64748B">
                {formatCompactNumber(Math.round(maxVal * t))}
              </text>
            </g>
          );
        })}
        <path d={areaPath} fill="url(#areaGradBlue)" />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        {pts.map((p, i) => (
          <g key={p.label} onMouseEnter={() => setHoverIdx(i)} onMouseLeave={() => setHoverIdx(null)}>
            <circle cx={p.x} cy={p.y} r={hoverIdx === i ? 6 : 3.5} fill={hoverIdx === i ? '#E31B32' : color} stroke="#fff" strokeWidth="2" className="cursor-pointer transition-all" />
            <rect x={p.x - 22} y={padY} width="44" height={h - padY * 2} fill="transparent" className="cursor-pointer" />
            <text x={p.x} y={h - 6} textAnchor="middle" fontSize="11" fill="#475569" fontWeight={hoverIdx === i ? 700 : 500}>
              {p.label}
            </text>
          </g>
        ))}
      </svg>
      {hoverIdx !== null && pts[hoverIdx] && (
        <div
          className="pointer-events-none absolute top-2 right-4 rounded-lg bg-[#101828] px-3 py-1.5 text-xs text-white shadow-lg"
        >
          <span className="font-semibold">{pts[hoverIdx].label}:</span>{' '}
          <span className="text-blue-300 font-bold">{pts[hoverIdx].value.toLocaleString('en-IN')} views</span>
        </div>
      )}
    </div>
  );
}

export function BarPublishChart({ data, color = '#1746A2' }: { data: ChartPoint[]; color?: string }) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const maxVal = Math.max(...data.map((d) => d.value), 1);

  return (
    <div className="space-y-2">
      <div className="flex items-end gap-2 sm:gap-3 h-44 pt-4 px-1">
        {data.map((d, i) => {
          const pct = Math.max(8, Math.round((d.value / maxVal) * 100));
          const active = hoverIdx === i;
          return (
            <div
              key={d.label}
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
              className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end cursor-pointer"
            >
              <span className={`text-[11px] font-bold transition-colors ${active ? 'text-[#E31B32]' : 'text-slate-600'}`}>
                {d.value}
              </span>
              <div
                style={{ height: `${pct}%`, backgroundColor: active ? '#E31B32' : color }}
                className="w-full max-w-[38px] rounded-t-md transition-all"
              />
              <span className="text-[11px] text-slate-500 font-medium truncate max-w-full">{d.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function HorizontalBarList({
  items,
}: {
  items: Array<{ label: string; value: number; color?: string; subtitle?: string }>;
}) {
  const max = Math.max(...items.map((i) => i.value), 1);
  return (
    <div className="space-y-3">
      {items.map((item) => {
        const pct = Math.max(4, Math.round((item.value / max) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800 truncate pr-2">
                {item.label}
                {item.subtitle ? <span className="font-normal text-slate-400 ml-1.5">{item.subtitle}</span> : null}
              </span>
              <span className="font-bold text-slate-700 shrink-0">{formatCompactNumber(item.value)}</span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{ width: `${pct}%`, backgroundColor: item.color ?? '#1746A2' }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
