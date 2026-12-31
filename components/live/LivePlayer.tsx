'use client';

import React, { useMemo, useState } from 'react';
import { useI18n } from '@/i18n/hooks';
import type { StreamProvider } from '@/types';
import { IconAlertTriangle, IconPlay } from '@/components/common/Icons';

export function parseYouTubeEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw.trim());
    if (!['http:', 'https:'].includes(u.protocol)) return null;
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : null;
    }
    if (u.hostname.includes('youtube.com')) {
      if (u.pathname.startsWith('/embed/')) {
        return `https://www.youtube.com${u.pathname}?rel=0&modestbranding=1`;
      }
      if (u.pathname.startsWith('/live/')) {
        const id = u.pathname.split('/live/')[1]?.split('/')[0];
        return id ? `https://www.youtube.com/embed/${id}?rel=0&modestbranding=1` : null;
      }
      const v = u.searchParams.get('v');
      return v ? `https://www.youtube.com/embed/${v}?rel=0&modestbranding=1` : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function isValidStreamUrl(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

export function LivePlayer({
  provider,
  streamUrl,
  title,
  thumbnail,
  isLive = false,
  isDemoStream = true,
  offlineMode = false,
}: {
  provider: StreamProvider;
  streamUrl: string;
  title: string;
  thumbnail: string;
  isLive?: boolean;
  isDemoStream?: boolean;
  offlineMode?: boolean;
}) {
  const { t } = useI18n();
  const [activated, setActivated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const valid = isValidStreamUrl(streamUrl);
  const ytEmbed = useMemo(
    () => (provider === 'youtube' ? parseYouTubeEmbedUrl(streamUrl) : null),
    [provider, streamUrl]
  );

  if (offlineMode) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#101828] text-white flex flex-col items-center justify-center p-6 text-center">
        <img src={thumbnail} alt={title} className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="relative z-10 max-w-md space-y-2">
          <span className="inline-block rounded-full bg-slate-700 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-200">
            {t.dashboard.status.offline}
          </span>
          <h3 className="text-lg sm:text-xl font-black">{t.live.noActiveBroadcast}</h3>
          <p className="text-xs text-slate-300 leading-relaxed">{t.live.noActiveDesc}</p>
        </div>
      </div>
    );
  }

  if (!valid || (provider === 'youtube' && !ytEmbed)) {
    return (
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-slate-900 text-white flex flex-col items-center justify-center p-6 text-center border border-red-500/40">
        <IconAlertTriangle size={28} className="text-[#E31B32] mb-2" />
        <p className="text-sm font-bold">{t.live.invalidUrl}</p>
        <p className="text-xs text-slate-400 mt-1 break-all max-w-md">{streamUrl || 'Empty URL'}</p>
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-[#101828] shadow-lg">
      {!activated ? (
        <button
          type="button"
          onClick={() => {
            setErrorMsg(null);
            setLoading(true);
            setActivated(true);
          }}
          className="group relative h-full w-full text-left"
          aria-label={`Play ${title}`}
        >
          <img
            src={thumbnail}
            alt={title}
            className="h-full w-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute top-3 left-3 flex flex-wrap items-center gap-2">
            {isLive && (
              <span className="inline-flex items-center gap-1.5 rounded bg-[#E31B32] px-2.5 py-1 text-[10px] font-black uppercase tracking-widest text-white shadow">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                {t.live.liveIndicator}
              </span>
            )}
            {isDemoStream && (
              <span className="rounded bg-black/70 backdrop-blur-sm px-2.5 py-1 text-[10px] font-bold uppercase text-amber-300">
                DEMO STREAM
              </span>
            )}
            <span className="rounded bg-black/60 px-2 py-1 text-[10px] font-bold uppercase text-white">
              {provider}
            </span>
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full bg-[#E31B32] text-white shadow-2xl group-hover:scale-110 transition-transform">
              <IconPlay size={30} />
            </span>
          </div>
        </button>
      ) : errorMsg ? (
        <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center text-white">
          <IconAlertTriangle size={28} className="text-amber-400 mb-2" />
          <p className="text-sm font-bold">{t.live.playbackError}</p>
          <p className="text-xs text-slate-300 mt-1 max-w-md">{errorMsg}</p>
          <button
            type="button"
            onClick={() => {
              setErrorMsg(null);
              setActivated(false);
            }}
            className="mt-4 rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white"
          >
            Retry
          </button>
        </div>
      ) : provider === 'youtube' && ytEmbed ? (
        <>
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#101828] text-xs font-bold text-slate-300 z-10">
              {t.live.loadingStream}
            </div>
          )}
          <iframe
            src={ytEmbed}
            title={title}
            className="h-full w-full border-0"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            onLoad={() => setLoading(false)}
          />
        </>
      ) : (
        <div className="relative h-full w-full">
          <video
            src={streamUrl}
            poster={thumbnail}
            controls
            playsInline
            muted
            className="h-full w-full bg-black"
            onLoadedData={() => setLoading(false)}
            onError={() =>
              setErrorMsg(provider === 'hls' ? t.live.hlsNote : t.live.playbackError)
            }
          />
          {provider === 'hls' && (
            <span className="absolute top-3 right-3 rounded bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-amber-200">
              HLS (.m3u8)
            </span>
          )}
        </div>
      )}
    </div>
  );
}
