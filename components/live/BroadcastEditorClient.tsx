'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { LivePlayer, isValidStreamUrl } from '@/components/live/LivePlayer';
import type { BroadcastStatus, StreamProvider } from '@/types';

const THUMB_OPTIONS = [
  { label: 'Studio Breaking', url: '/images/news/live-studio.jpg' },
  { label: 'Lucknow Capital', url: '/images/news/lucknow-metro.jpg' },
  { label: 'Dehradun Hills', url: '/images/news/dehradun-weather.jpg' },
  { label: 'Varanasi Ghats', url: '/images/news/varanasi-ghats.jpg' },
  { label: 'Weather Alert', url: '/images/news/dehradun-weather.jpg' },
  { label: 'Education Desk', url: '/images/news/education-smart.jpg' },
  { label: 'Business Pulse', url: '/images/news/business-tech.jpg' },
  { label: 'Law & Order', url: '/images/news/crime-police.jpg' },
  { label: 'Sports Arena', url: '/images/news/sports-cricket.jpg' },
];

export function BroadcastEditorClient({ broadcastId }: { broadcastId?: string }) {
  const router = useRouter();
  const { db, upsertBroadcast } = useAppStore();
  const existing = broadcastId ? db.broadcasts.find((b) => b.id === broadcastId) : undefined;

  const [titleEn, setTitleEn] = useState(existing?.titleEn ?? '');
  const [titleHi, setTitleHi] = useState(existing?.titleHi ?? '');
  const [descriptionEn, setDescriptionEn] = useState(existing?.descriptionEn ?? '');
  const [descriptionHi, setDescriptionHi] = useState(existing?.descriptionHi ?? '');
  const [categorySlug, setCategorySlug] = useState(existing?.categorySlug ?? 'politics');
  const [thumbnail, setThumbnail] = useState(existing?.thumbnail ?? '/images/news/live-studio.jpg');
  const [provider, setProvider] = useState<StreamProvider>(existing?.provider ?? 'youtube');
  const [streamUrl, setStreamUrl] = useState(existing?.streamUrl ?? 'https://www.youtube.com/embed/aqz-KE-bpKQ');
  const [recordingUrl, setRecordingUrl] = useState(existing?.recordingUrl ?? '');
  const [scheduledAt, setScheduledAt] = useState(
    existing?.scheduledAt ? existing.scheduledAt.slice(0, 16) : '2026-12-31T18:00'
  );
  const [durationMinutes, setDurationMinutes] = useState(existing?.durationMinutes ?? 45);
  const [anchorName, setAnchorName] = useState(existing?.anchorName ?? 'Rajesh Sharma');
  const [status, setStatus] = useState<BroadcastStatus>(existing?.status ?? 'scheduled');
  const [error, setError] = useState('');

  const handleSubmit = (overrideStatus?: BroadcastStatus) => {
    setError('');
    if (!titleEn.trim() && !titleHi.trim()) {
      setError('Please enter an English or Hindi broadcast title.');
      return;
    }
    if (!isValidStreamUrl(streamUrl)) {
      setError('Please provide a valid https:// or http:// stream URL.');
      return;
    }
    const finalStatus = overrideStatus ?? status;
    const res = upsertBroadcast({
      id: existing?.id,
      titleEn: titleEn.trim() || titleHi.trim(),
      titleHi: titleHi.trim() || titleEn.trim(),
      descriptionEn: descriptionEn.trim(),
      descriptionHi: descriptionHi.trim(),
      categorySlug,
      thumbnail,
      provider,
      streamUrl: streamUrl.trim(),
      recordingUrl: recordingUrl.trim() || undefined,
      scheduledAt: new Date(scheduledAt).toISOString(),
      durationMinutes: Number(durationMinutes) || 30,
      anchorName: anchorName.trim() || 'Newsroom Desk',
      status: finalStatus,
      isDemoStream: true,
    });
    if (!res.ok) {
      setError(res.error ?? 'Failed to save broadcast.');
      return;
    }
    router.push('/admin/live');
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-[#E31B32]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#101828]">Bilingual Broadcast Details</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">English Title *</label>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Evening News Bulletin..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Hindi Title (हिंदी शीर्षक)</label>
              <input value={titleHi} onChange={(e) => setTitleHi(e.target.value)} placeholder="शाम का प्रमुख बुलेटिन..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">English Description</label>
            <textarea rows={2} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Hindi Description (हिंदी विवरण)</label>
            <textarea rows={2} value={descriptionHi} onChange={(e) => setDescriptionHi(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
          </div>

          <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Stream Provider</label>
              <select value={provider} onChange={(e) => setProvider(e.target.value as StreamProvider)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
                <option value="youtube">YouTube Live / Embed</option>
                <option value="hls">HLS (.m3u8)</option>
                <option value="mp4">Direct MP4 Video</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
              <select value={categorySlug} onChange={(e) => setCategorySlug(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
                {db.categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as BroadcastStatus)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
                <option value="draft">Draft</option>
                <option value="scheduled">Scheduled</option>
                <option value="live">Live Now</option>
                <option value="ended">Ended</option>
                <option value="cancelled">Cancelled</option>
                <option value="offline">Offline</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Stream URL (YouTube / HLS / MP4) *</label>
            <input value={streamUrl} onChange={(e) => setStreamUrl(e.target.value)} placeholder="https://www.youtube.com/embed/..." className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Optional Recording URL (for Archive)</label>
            <input value={recordingUrl} onChange={(e) => setRecordingUrl(e.target.value)} placeholder="Leave empty if recording is unavailable" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono" />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Scheduled Date & Time</label>
              <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Duration (mins)</label>
              <input type="number" min={5} value={durationMinutes} onChange={(e) => setDurationMinutes(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Anchor Name</label>
              <input value={anchorName} onChange={(e) => setAnchorName(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs" />
            </div>
          </div>
        </div>

        {/* Live Preview & Actions */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">Stream Preview</h3>
            <LivePlayer
              provider={provider}
              streamUrl={streamUrl}
              title={titleEn || 'Broadcast Preview'}
              thumbnail={thumbnail}
              isLive={status === 'live'}
              isDemoStream
            />
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Thumbnail Graphic</label>
              <select value={thumbnail} onChange={(e) => setThumbnail(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white">
                {THUMB_OPTIONS.map((o) => <option key={o.url} value={o.url}>{o.label}</option>)}
              </select>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
            <button onClick={() => handleSubmit()} className="w-full rounded-xl bg-[#1746A2] py-2.5 text-xs font-bold text-white hover:bg-[#10347A]">
              Save Broadcast
            </button>
            <button onClick={() => handleSubmit('live')} className="w-full rounded-xl bg-[#E31B32] py-2.5 text-xs font-black text-white hover:bg-red-700">
              Save & Go LIVE Now (Demo)
            </button>
            <Link href="/admin/live" className="block text-center text-xs font-semibold text-slate-500 hover:text-[#1746A2] pt-1">
              Cancel & Back to Broadcasts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
