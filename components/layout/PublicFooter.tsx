'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { AdBanner, BrandLogo } from '@/components/common/CommonUI';
import { IconBookmark, IconHome, IconMapPin, IconSend, IconVideo } from '@/components/common/Icons';

export function PublicFooter() {
  const pathname = usePathname();
  const { db, subscribeNewsletter } = useAppStore();
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(email);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error ?? 'Subscription failed.' });
    } else {
      setFeedback({ type: 'ok', text: t.footer.subscribed });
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
                {t.brand.tagline}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-blue-200">
                Phase 2 Prototype • Bilingual + Live TV
              </div>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">{t.footer.coverage}</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/live" className="text-red-300 hover:text-white font-bold">{t.nav.liveTv}</Link></li>
                <li><Link href="/state/uttar-pradesh" className="hover:text-white">{t.nav.uttarPradesh} (75)</Link></li>
                <li><Link href="/state/uttarakhand" className="hover:text-white">{t.nav.uttarakhand} (13)</Link></li>
                <li><Link href="/national" className="hover:text-white">{t.nav.national}</Link></li>
                <li><Link href="/international" className="hover:text-white">{t.nav.international}</Link></li>
                <li><Link href="/videos" className="hover:text-white">{t.nav.videos}</Link></li>
                <li><Link href="/gallery" className="hover:text-white">{t.nav.gallery}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">{t.footer.organization}</h3>
              <ul className="space-y-2 text-xs">
                <li><Link href="/about" className="hover:text-white">{t.footer.about}</Link></li>
                <li><Link href="/contact" className="hover:text-white">{t.footer.contact}</Link></li>
                <li><Link href="/advertise" className="hover:text-white">{t.footer.advertise}</Link></li>
                <li><Link href="/privacy" className="hover:text-white">{t.footer.privacy}</Link></li>
                <li><Link href="/mobile-app" className="text-blue-300 hover:text-white">{t.nav.appPreview}</Link></li>
                <li><Link href="/login" className="text-red-300 hover:text-white">{t.nav.adminCms} / {t.nav.login}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4">{t.footer.briefingTitle}</h3>
              <p className="text-xs text-slate-400 mb-3">{t.footer.briefingDesc}</p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.footer.emailPlaceholder}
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
                {db.seo.contactEmail} • {db.seo.contactPhone}
              </p>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500">
            <p>{t.footer.copyright}</p>
            <p>{t.footer.demoDisclaimer}</p>
          </div>
        </div>
      </footer>

      {/* Mobile bottom app-like navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 md:hidden border-t border-slate-200 bg-white/95 backdrop-blur-md no-print">
        <div className="grid grid-cols-5 h-14">
          {[
            { href: '/', label: t.nav.home, icon: IconHome },
            { href: '/live', label: t.nav.liveTv, icon: IconVideo },
            { href: '/districts', label: t.nav.districts, icon: IconMapPin },
            { href: '/bookmarks', label: t.nav.saved, icon: IconBookmark },
            { href: '/mobile-app', label: 'App', icon: IconSend },
          ].map((item) => {
            const active = pathname === item.href || (item.href === '/live' && pathname.startsWith('/live'));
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
                <span className="truncate max-w-full px-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
