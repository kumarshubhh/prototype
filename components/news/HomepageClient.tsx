'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { pickBilingualText, useI18n } from '@/i18n/hooks';
import { AdBanner, SectionHeading } from '@/components/common/CommonUI';
import { ArticleCard } from '@/components/news/ArticleCard';
import { LiveSectionHome } from '@/components/live/LiveSectionHome';
import { IconFlame, IconMapPin, IconPlay, IconSmartphone } from '@/components/common/Icons';
import { formatCompactNumber } from '@/lib/utils/format';

export function HomepageClient() {
  const { db } = useAppStore();
  const { lang, t } = useI18n();
  const [districtTab, setDistrictTab] = useState<'UP' | 'UK'>('UP');

  const published = useMemo(
    () =>
      db.articles
        .filter((a) => a.status === 'published')
        .sort((a, b) => new Date(b.publishedAt ?? b.createdAt).getTime() - new Date(a.publishedAt ?? a.createdAt).getTime()),
    [db.articles]
  );

  const heroArticle =
    published.find((a) => a.id === db.homepage.heroArticleId) ?? published[0];

  const featuredArticles = useMemo(() => {
    const picked = db.homepage.featuredArticleIds
      .map((id) => published.find((a) => a.id === id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a) && a?.id !== heroArticle?.id);
    const extras = published.filter(
      (a) => a.id !== heroArticle?.id && !picked.some((p) => p.id === a.id)
    );
    return [...picked, ...extras].slice(0, 4);
  }, [db.homepage.featuredArticleIds, published, heroArticle]);

  const trendingArticles = useMemo(() => {
    const picked = db.homepage.trendingArticleIds
      .map((id) => published.find((a) => a.id === id))
      .filter((a): a is NonNullable<typeof a> => Boolean(a));
    if (picked.length >= 5) return picked.slice(0, 6);
    return [...published].sort((a, b) => b.views - a.views).slice(0, 6);
  }, [db.homepage.trendingArticleIds, published]);

  const upNews = useMemo(() => published.filter((a) => a.state === 'UP').slice(0, 4), [published]);
  const ukNews = useMemo(() => published.filter((a) => a.state === 'UK').slice(0, 4), [published]);
  const nationalNews = useMemo(() => published.filter((a) => a.state === 'NATIONAL').slice(0, 3), [published]);
  const intlNews = useMemo(() => published.filter((a) => a.state === 'INTERNATIONAL').slice(0, 3), [published]);
  const latestNews = useMemo(() => published.slice(0, 6), [published]);
  const popularNews = useMemo(() => [...published].sort((a, b) => b.views - a.views).slice(0, 5), [published]);

  const catSpotlights = useMemo(
    () =>
      ['politics', 'crime', 'education', 'sports', 'business'].map((slug) => ({
        slug,
        cat: db.categories.find((c) => c.slug === slug),
        articles: published.filter((a) => a.categorySlug === slug).slice(0, 3),
      })),
    [db.categories, published]
  );

  const visibleDistricts = useMemo(
    () =>
      db.districts
        .filter((d) => d.active && d.state === districtTab)
        .slice(0, districtTab === 'UP' ? 18 : 13),
    [db.districts, districtTab]
  );

  const enabledSections = useMemo(() => {
    const map: Record<string, boolean> = {};
    db.homepage.sections.forEach((s) => {
      map[s.id] = s.enabled;
    });
    return map;
  }, [db.homepage.sections]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-10">
      {/* Top Ad Banner */}
      <AdBanner placement="homepage_top" />

      {/* HERO + TRENDING */}
      {enabledSections.hero !== false && heroArticle && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <ArticleCard article={heroArticle} variant="hero" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {featuredArticles.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between border-b-2 border-[#E31B32] pb-2 mb-3">
                <h2 className="flex items-center gap-1.5 text-sm font-black uppercase tracking-wider text-[#101828]">
                  <IconFlame size={15} className="text-[#E31B32]" />
                  {t.home.trendingNow}
                </h2>
                <span className="text-[10px] font-bold text-slate-400">{t.home.topReads}</span>
              </div>
              <div className="divide-y divide-slate-100">
                {trendingArticles.map((art, i) => (
                  <Link key={art.id} href={`/news/${art.slug}`} className="group flex items-start gap-3 py-2.5">
                    <span className="text-xl font-black text-slate-200 group-hover:text-[#E31B32] transition-colors w-6 shrink-0 leading-none">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-[#101828] group-hover:text-[#1746A2] line-clamp-2 leading-snug">
                        {pickBilingualText(lang, art.headline, art.headlineHi).text}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-1">
                        {formatCompactNumber(art.views)} {t.article.views} • {art.reporterName}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            <AdBanner placement="homepage_sidebar" />

            {/* Mobile App Promo Card */}
            <Link
              href="/mobile-app"
              className="group rounded-2xl bg-gradient-to-br from-[#1746A2] to-[#101828] p-5 text-white shadow-md hover:shadow-lg transition-shadow"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 shrink-0">
                  <IconSmartphone size={22} />
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-200">{t.nav.appPreview}</p>
                  <h3 className="text-sm font-black">{t.home.appPromoTitle}</h3>
                </div>
              </div>
              <p className="mt-2.5 text-xs text-blue-100/90">
                {t.home.appPromoSubtitle}
              </p>
              <span className="mt-3 inline-block rounded-lg bg-[#E31B32] px-3 py-1.5 text-[11px] font-bold group-hover:bg-red-700 transition-colors">
                {t.home.launchPreview} →
              </span>
            </Link>
          </aside>
        </section>
      )}

      {/* DEDICATED LIVE NEWS BROADCAST SECTION */}
      <LiveSectionHome />

      {/* LATEST NEWS STRIP */}
      <section>
        <SectionHeading title={t.home.latestNews} hindi={t.home.latestHindi} accent="#E31B32" href="/search" linkLabel={t.home.exploreAll} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {latestNews.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      </section>

      {/* UTTAR PRADESH */}
      {enabledSections.up !== false && (
        <section>
          <SectionHeading
            title={t.home.upBureau}
            hindi={t.home.upSubtitle}
            accent="#1746A2"
            href="/state/uttar-pradesh"
            linkLabel={t.home.allUpNews}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {upNews.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {/* UTTARAKHAND */}
      {enabledSections.uk !== false && (
        <section>
          <SectionHeading
            title={t.home.ukBureau}
            hindi={t.home.ukSubtitle}
            accent="#0D9488"
            href="/state/uttarakhand"
            linkLabel={t.home.allUkNews}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {ukNews.map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
          </div>
        </section>
      )}

      {/* DISTRICT COVERAGE EXPLORER STRIP */}
      {enabledSections.districts !== false && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-[#101828] flex items-center gap-2">
                <IconMapPin size={20} className="text-[#E31B32]" />
                {t.home.districtCoverage}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.home.districtSubtitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDistrictTab('UP')}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  districtTab === 'UP' ? 'bg-[#1746A2] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                UP (75)
              </button>
              <button
                onClick={() => setDistrictTab('UK')}
                className={`rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  districtTab === 'UK' ? 'bg-[#0D9488] text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                UK (13)
              </button>
              <Link
                href="/districts"
                className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-bold text-[#1746A2] hover:bg-blue-50"
              >
                All 88 →
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
            {visibleDistricts.map((dist) => {
              const count = published.filter((a) => a.districtSlug === dist.slug).length;
              return (
                <Link
                  key={dist.id}
                  href={`/district/${dist.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-[#F5F7FB] px-3 py-2.5 hover:border-[#1746A2] hover:bg-blue-50/50 transition-colors"
                >
                  <span className="text-xs font-bold text-[#101828] group-hover:text-[#1746A2] truncate">
                    {dist.name}
                  </span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-[10px] text-slate-500 truncate">{dist.hindiName}</span>
                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-[#1746A2] border border-slate-200">
                      {count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* NATIONAL + INTERNATIONAL */}
      {enabledSections.national !== false && (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <SectionHeading title={t.home.nationalNews} accent="#1E3A8A" href="/national" linkLabel={t.home.viewAll} />
            <div className="space-y-3">
              {nationalNews.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          </div>
          <div>
            <SectionHeading title={t.home.internationalNews} accent="#0E7490" href="/international" linkLabel={t.home.viewAll} />
            <div className="space-y-3">
              {intlNews.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CATEGORY SPOTLIGHTS */}
      {enabledSections.categories !== false && (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {catSpotlights.map(({ slug, cat, articles }) => (
            <div key={slug} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-center justify-between border-b-2 pb-2 mb-3" style={{ borderColor: cat?.color ?? '#1746A2' }}>
                <div>
                  <h3 className="text-sm font-black text-[#101828] uppercase tracking-wide">{cat?.name ?? slug}</h3>
                  <p className="text-[10px] text-slate-400">{cat?.hindiName}</p>
                </div>
                <Link href={`/category/${slug}`} className="text-[11px] font-bold text-[#1746A2] hover:text-[#E31B32]">
                  More →
                </Link>
              </div>
              {articles.length === 0 ? (
                <p className="text-xs text-slate-400 py-4">No articles in this category yet.</p>
              ) : (
                <div>
                  {articles.map((art) => (
                    <ArticleCard key={art.id} article={art} variant="compact" />
                  ))}
                </div>
              )}
            </div>
          ))}
          {/* Popular Articles Box */}
          <div className="rounded-2xl border border-slate-200 bg-[#101828] p-4 text-white shadow-xs">
            <div className="flex items-center justify-between border-b border-white/15 pb-2 mb-3">
              <h3 className="text-sm font-black uppercase tracking-wide">Most Popular</h3>
              <span className="text-[10px] font-bold text-red-400">ALL TIME</span>
            </div>
            <div className="divide-y divide-white/10">
              {popularNews.map((art, i) => (
                <Link key={art.id} href={`/news/${art.slug}`} className="flex items-start gap-2.5 py-2.5 group">
                  <span className="text-base font-black text-[#E31B32] w-5 shrink-0">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white group-hover:text-blue-300 line-clamp-2">{art.headline}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{formatCompactNumber(art.views)} views</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* VIDEO NEWS */}
      {enabledSections.videos !== false && (
        <section>
          <SectionHeading title={t.home.videoNews} accent="#E31B32" href="/videos" linkLabel={t.home.viewAll} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {db.videos.slice(0, 4).map((vid) => (
              <Link
                key={vid.id}
                href={`/videos?v=${vid.id}`}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs hover:shadow-md transition-all"
              >
                <div className="relative aspect-video bg-slate-900 overflow-hidden">
                  <img src={vid.thumbnail} alt={vid.title} className="h-full w-full object-cover opacity-90 group-hover:scale-105 transition-transform" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E31B32] text-white shadow-lg group-hover:scale-110 transition-transform">
                      <IconPlay size={18} />
                    </span>
                  </div>
                  <span className="absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {vid.duration}
                  </span>
                  {vid.isLiveSimulation && (
                    <span className="absolute top-2 left-2 rounded bg-[#E31B32] px-2 py-0.5 text-[9px] font-black uppercase text-white">
                      Demo Clip
                    </span>
                  )}
                </div>
                <div className="p-3.5">
                  <h3 className="text-xs font-extrabold text-[#101828] line-clamp-2 group-hover:text-[#1746A2]">
                    {vid.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">{formatCompactNumber(vid.views)} views</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* PHOTO GALLERY */}
      {enabledSections.gallery !== false && (
        <section>
          <SectionHeading title={t.home.photoGallery} accent="#1746A2" href="/gallery" linkLabel={t.home.viewAll} />
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {db.gallery.slice(0, 6).map((item) => (
              <Link
                key={item.id}
                href={`/gallery?photo=${item.id}`}
                className="group relative overflow-hidden rounded-xl aspect-[4/3] bg-slate-900"
              >
                <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover group-hover:scale-110 transition-transform duration-300" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-2.5">
                  <p className="text-[11px] font-bold text-white line-clamp-2 leading-tight">{item.title}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
