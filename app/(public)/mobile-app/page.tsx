'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import {
  IconBell,
  IconBookmark,
  IconFlame,
  IconHome,
  IconMapPin,
  IconPlay,
  IconShare,
  IconVideo,
} from '@/components/common/Icons';
import { formatRelativeTime } from '@/lib/utils/format';

export default function MobileAppPreviewPage() {
  const { db, bookmarks, toggleBookmark, isBookmarked, toast } = useAppStore();
  const [darkMode, setDarkMode] = useState(false);
  const [tab, setTab] = useState<'home' | 'districts' | 'videos' | 'saved' | 'alerts'>('home');
  const [selectedState, setSelectedState] = useState<'UP' | 'UK'>('UP');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('');
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const published = useMemo(
    () => db.articles.filter((a) => a.status === 'published'),
    [db.articles]
  );

  const filtered = useMemo(
    () =>
      selectedDistrict
        ? published.filter((a) => a.districtSlug === selectedDistrict)
        : published,
    [published, selectedDistrict]
  );

  const activeArticle = activeSlug ? published.find((a) => a.slug === activeSlug) : null;
  const savedArticles = bookmarks
    .map((id) => db.articles.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const shellClass = darkMode ? 'bg-[#0F172A] text-white' : 'bg-[#F5F7FB] text-[#101828]';
  const cardClass = darkMode ? 'bg-[#1E293B] border-slate-700 text-white' : 'bg-white border-slate-200 text-[#101828]';

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left description */}
        <div className="lg:col-span-5 space-y-4">
          <span className="inline-block rounded-full bg-blue-100 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-[#1746A2]">
            Proposed Android App Preview
          </span>
          <h1 className="text-3xl font-black text-[#101828] leading-tight">
            E NEWS 24 UK & UP Mobile Reader Experience
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            This interactive phone frame demonstrates how the proposed <strong>React Native Android application</strong> connects
            to the same centralized news feed, district directory, bookmarks, and breaking alerts.
          </p>
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Prototype Note:</strong> This is a web-based interactive preview — no native APK or Firebase Cloud Messaging push service is claimed here.
          </div>
          <ul className="space-y-2 text-xs text-slate-700">
            <li>• Live sync with articles published in the Admin CMS</li>
            <li>• Dark Mode toggle for night reading</li>
            <li>• All 75 UP & 13 UK district switcher</li>
            <li>• Offline-ready local bookmarks shared with the website</li>
            <li>• Simulated push notification inbox</li>
          </ul>
          <div className="pt-2 flex items-center gap-3">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-xl bg-[#101828] px-4 py-2 text-xs font-bold text-white hover:bg-[#1746A2]"
            >
              Toggle App {darkMode ? 'Light' : 'Dark'} Mode
            </button>
            <Link href="/" className="text-xs font-bold text-[#1746A2] hover:underline">
              Back to Web Portal →
            </Link>
          </div>
        </div>

        {/* Phone frame */}
        <div className="lg:col-span-7 flex justify-center">
          <div className="w-[340px] sm:w-[375px] rounded-[42px] border-[10px] border-[#101828] bg-[#101828] shadow-2xl overflow-hidden">
            {/* Notch */}
            <div className="flex items-center justify-between bg-[#101828] px-6 py-2 text-[10px] font-bold text-white">
              <span>12:48</span>
              <span className="h-4 w-20 rounded-full bg-black" />
              <span>5G • 94%</span>
            </div>

            {/* App Screen */}
            <div className={`h-[600px] flex flex-col ${shellClass}`}>
              {/* App Header */}
              <div className="flex items-center justify-between bg-[#1746A2] px-4 py-3 text-white shrink-0">
                <div>
                  <p className="text-sm font-black tracking-tight">
                    E NEWS <span className="text-red-300">24</span>
                  </p>
                  <p className="text-[9px] uppercase tracking-widest text-blue-200">UK & UP Mobile</p>
                </div>
                <button
                  onClick={() => setDarkMode((d) => !d)}
                  className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-bold"
                >
                  {darkMode ? '☀ Light' : '☾ Dark'}
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {activeArticle ? (
                  <div className="space-y-3">
                    <button
                      onClick={() => setActiveSlug(null)}
                      className="text-xs font-bold text-[#1746A2]"
                    >
                      ← Back to Feed
                    </button>
                    <img src={activeArticle.featuredImage} alt="" className="w-full h-40 rounded-xl object-cover" />
                    <h2 className="text-base font-black leading-snug">{activeArticle.headline}</h2>
                    <div className="flex items-center justify-between text-[10px] opacity-70">
                      <span>{activeArticle.reporterName} • {formatRelativeTime(activeArticle.publishedAt)}</span>
                      <div className="flex items-center gap-2">
                        <button onClick={() => toggleBookmark(activeArticle.id)}>
                          <IconBookmark size={14} filled={isBookmarked(activeArticle.id)} />
                        </button>
                        <button onClick={() => toast('Share link copied (demo)', 'info')}>
                          <IconShare size={14} />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90 whitespace-pre-line">
                      {activeArticle.content.slice(0, 520)}...
                    </p>
                    <Link
                      href={`/news/${activeArticle.slug}`}
                      className="block rounded-lg bg-[#1746A2] py-2 text-center text-xs font-bold text-white"
                    >
                      Open Full Web Article
                    </Link>
                  </div>
                ) : tab === 'home' ? (
                  <>
                    <div className="rounded-lg bg-[#E31B32] px-3 py-1.5 text-[10px] font-bold text-white flex items-center gap-1.5">
                      <IconFlame size={12} />
                      <span className="truncate">{db.homepage.breakingHeadlines[0]}</span>
                    </div>
                    {selectedDistrict && (
                      <div className="flex items-center justify-between rounded-lg bg-blue-500/15 px-3 py-1.5 text-[11px] font-bold text-blue-600">
                        <span>Filtered: {selectedDistrict.replace(/-/g, ' ')}</span>
                        <button onClick={() => setSelectedDistrict('')} className="underline">Clear</button>
                      </div>
                    )}
                    {filtered.slice(0, 8).map((art) => (
                      <button
                        key={art.id}
                        onClick={() => setActiveSlug(art.slug)}
                        className={`w-full text-left flex gap-2.5 rounded-xl border p-2 ${cardClass}`}
                      >
                        <img src={art.featuredImage} alt="" className="h-16 w-22 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <span className="text-[9px] font-bold uppercase text-[#E31B32]">{art.categorySlug}</span>
                          <p className="text-xs font-extrabold line-clamp-2 leading-tight">{art.headline}</p>
                          <p className="text-[9px] opacity-60 mt-1">{formatRelativeTime(art.publishedAt)}</p>
                        </div>
                      </button>
                    ))}
                  </>
                ) : tab === 'districts' ? (
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      {(['UP', 'UK'] as const).map((st) => (
                        <button
                          key={st}
                          onClick={() => setSelectedState(st)}
                          className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                            selectedState === st ? 'bg-[#1746A2] text-white' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {st === 'UP' ? 'UP (75)' : 'UK (13)'}
                        </button>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {db.districts
                        .filter((d) => d.state === selectedState)
                        .map((d) => (
                          <button
                            key={d.id}
                            onClick={() => {
                              setSelectedDistrict(d.slug);
                              setTab('home');
                            }}
                            className={`rounded-lg border p-2 text-left text-[11px] font-bold ${cardClass}`}
                          >
                            {d.name}
                            <p className="text-[9px] font-normal opacity-60">{d.hindiName}</p>
                          </button>
                        ))}
                    </div>
                  </div>
                ) : tab === 'videos' ? (
                  <div className="space-y-3">
                    {db.videos.slice(0, 6).map((v) => (
                      <div key={v.id} className={`rounded-xl border overflow-hidden ${cardClass}`}>
                        <div className="relative h-28">
                          <img src={v.thumbnail} alt="" className="h-full w-full object-cover" />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                            <IconPlay size={22} />
                          </span>
                        </div>
                        <p className="p-2 text-xs font-bold line-clamp-2">{v.title}</p>
                      </div>
                    ))}
                  </div>
                ) : tab === 'saved' ? (
                  savedArticles.length === 0 ? (
                    <p className="py-12 text-center text-xs opacity-60">No bookmarks saved yet.</p>
                  ) : (
                    savedArticles.map((art) => (
                      <button
                        key={art.id}
                        onClick={() => setActiveSlug(art.slug)}
                        className={`w-full text-left rounded-xl border p-3 ${cardClass}`}
                      >
                        <p className="text-xs font-bold">{art.headline}</p>
                      </button>
                    ))
                  )
                ) : (
                  <div className="space-y-2.5">
                    {db.notifications.slice(0, 6).map((n) => (
                      <div key={n.id} className={`rounded-xl border p-3 ${cardClass}`}>
                        <p className="text-xs font-bold">{n.title}</p>
                        <p className="text-[10px] opacity-70 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom App Nav */}
              <div className={`grid grid-cols-5 border-t py-2 shrink-0 ${darkMode ? 'bg-[#1E293B] border-slate-700' : 'bg-white border-slate-200'}`}>
                {[
                  { id: 'home', label: 'Home', icon: IconHome },
                  { id: 'districts', label: 'Districts', icon: IconMapPin },
                  { id: 'videos', label: 'Videos', icon: IconVideo },
                  { id: 'saved', label: 'Saved', icon: IconBookmark },
                  { id: 'alerts', label: 'Alerts', icon: IconBell },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id && !activeArticle;
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setActiveSlug(null);
                        setTab(item.id as typeof tab);
                      }}
                      className={`flex flex-col items-center gap-0.5 text-[9px] font-bold ${
                        active ? 'text-[#E31B32]' : 'opacity-60'
                      }`}
                    >
                      <Icon size={16} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
