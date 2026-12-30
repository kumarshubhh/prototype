'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { AdBanner, BrandLogo } from '@/components/common/CommonUI';
import { IconBookmark, IconHome, IconMapPin, IconSend, IconVideo } from '@/components/common/Icons';

export function PublicFooter() {
  const pathname = usePathname();
  const { db, subscribeNewsletter } = useAppStore();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Subscription failed.' });
    } else {
      setFeedback({ type: 'ok', text: 'Subscribed! Daily morning bulletin will be simulated here.' });
      setEmail('');
    }
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 mt-10 mb-6 no-print">
        <AdBanner placement="footer_banner" />
      </div>

      <footer className="bg-[#101828] text-slate-300 no-print pb-16 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <BrandLogo dark />
              <p className="mt-4 text-xs leading-relaxed text-slate-400">
                Dedicated regional and national digital news network delivering verified reporting across all
                <strong className="text-white"> 75 Uttar Pradesh</strong> and
                <strong className="text-white"> 13 Uttarakhand</strong> districts.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-blue-200">
                Demo Prototype • Proposal Ref: SD/2026/EN24-101
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">Coverage</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/state/uttar-pradesh" className="hover:text-white">Uttar Pradesh (75 Districts)</Link></li>
                <li><Link href="/state/uttarakhand" className="hover:text-white">Uttarakhand (13 Districts)</Link></li>
                <li><Link href="/national" className="hover:text-white">National News</Link></li>
                <li><Link href="/international" className="hover:text-white">International News</Link></li>
                <li><Link href="/videos" className="hover:text-white">Video News</Link></li>
                <li><Link href="/gallery" className="hover:text-white">Photo Gallery</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">Organization</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/about" className="hover:text-white">About E NEWS 24</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact Editorial Desk</Link></li>
                <li><Link href="/advertise" className="hover:text-white">Advertise With Us</Link></li>
                <li><Link href="/privacy" className="hover:text-white">Privacy & Demo Policy</Link></li>
                <li><Link href="/mobile-app" className="text-blue-300 hover:text-white">Android App Preview</Link></li>
                <li><Link href="/login" className="text-red-300 hover:text-white">Admin & Reporter Login</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">Morning News Briefing</h3>
              <p className="text-xs text-slate-400 mb-3">
                Get top headlines from Lucknow, Dehradun, and your district delivered daily.
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email address"
                  className="flex-1 min-w-0 rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:border-blue-400 focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#E31B32] px-3 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors"
                  aria-label="Subscribe"
                >
                  <IconSend size={14} />
                </button>
              </form>
              {feedback && (
                <p className={`mt-2 text-[11px] font-medium ${feedback.type === 'ok' ? 'text-emerald-400' : 'text-red-400'}`}>
                  {feedback.text}
                </p>
              )}
              <p className="mt-3 text-[11px] text-slate-500">
                Contact: {db.seo.contactEmail} • {db.seo.contactPhone}
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <p>© 2026 E NEWS 24 UK AND UP. Frontend-First Client Prototype.</p>
            <p>Demo authentication & LocalStorage persistence — not a production backend.</p>
          </div>
        </div>
      </footer>

      {/* Mobile bottom app-like navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md no-print">
        <div className="grid grid-cols-5 h-14">
          {[
            { href: '/', label: 'Home', icon: IconHome },
            { href: '/districts', label: 'Districts', icon: IconMapPin },
            { href: '/videos', label: 'Videos', icon: IconVideo },
            { href: '/bookmarks', label: 'Saved', icon: IconBookmark },
            { href: '/mobile-app', label: 'App', icon: IconSend },
          ].map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
                  active ? 'text-[#E31B32]' : 'text-slate-500'
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
