'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { FONT_SIZE_CLASSES, STATE_META, type FontSizeKey } from '@/constants';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { pickBilingualText, useI18n } from '@/i18n/hooks';
import { AdBanner, EmptyState } from '@/components/common/CommonUI';
import { ArticleCard } from '@/components/news/ArticleCard';
import {
  IconBookmark,
  IconClock,
  IconEye,
  IconFlame,
  IconMapPin,
  IconMessage,
  IconPrinter,
  IconShare,
} from '@/components/common/Icons';
import { formatCompactNumber, formatDateTime } from '@/lib/utils/format';

export function ArticleDetailClient({ slug }: { slug: string }) {
  const {
    db,
    fontSize,
    setFontSize,
    isBookmarked,
    toggleBookmark,
    incrementArticleViews,
    incrementArticleShares,
    addComment,
    toast,
  } = useAppStore();
  const { lang, t } = useI18n();

  const [progress, setProgress] = useState(0);
  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentText, setCommentText] = useState('');
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const viewedRef = useRef<string | null>(null);

  const article = useMemo(
    () => db.articles.find((a) => a.slug === slug),
    [db.articles, slug]
  );

  useEffect(() => {
    if (article && viewedRef.current !== article.id) {
      viewedRef.current = article.id;
      incrementArticleViews(article.id);
    }
  }, [article, incrementArticleViews]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) return setProgress(0);
      setProgress(Math.min(100, Math.round((doc.scrollTop / total) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!article) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <EmptyState
          title="Article Not Found"
          description="This news report may have been removed or moved to a different URL."
          action={
            <Link href="/" className="rounded-lg bg-[#1746A2] px-5 py-2.5 text-xs font-bold text-white">
              Back to Homepage
            </Link>
          }
        />
      </div>
    );
  }

  const category = db.categories.find((c) => c.slug === article.categorySlug);
  const district = article.districtSlug
    ? db.districts.find((d) => d.slug === article.districtSlug)
    : undefined;
  const saved = isBookmarked(article.id);
  const headlineObj = pickBilingualText(lang, article.headline, article.headlineHi);
  const subObj = pickBilingualText(lang, article.subheadline, article.subheadlineHi);
  const summaryObj = pickBilingualText(lang, article.summary, article.summaryHi);
  const bodyObj = pickBilingualText(lang, article.content, article.contentHi);
  const showFallbackNotice = lang === 'hi' && (headlineObj.isFallback || bodyObj.isFallback);

  const related = db.articles
    .filter(
      (a) =>
        a.id !== article.id &&
        a.status === 'published' &&
        (a.categorySlug === article.categorySlug || a.state === article.state)
    )
    .slice(0, 4);

  const comments = db.comments.filter(
    (c) => c.articleId === article.id && c.status === 'approved'
  );

  const handleShare = async () => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    incrementArticleShares(article.id);
    try {
      if (navigator.share) {
        await navigator.share({ title: article.headline, text: article.summary, url });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        toast('Article link copied to clipboard', 'success');
      }
    } catch {
      // User cancelled native share dialog
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addComment(article.id, commentName, commentEmail, commentText);
    if (res.ok) {
      setCommentName('');
      setCommentEmail('');
      setCommentText('');
    } else {
      toast(res.error ?? 'Could not submit comment', 'error');
    }
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.headline,
    description: article.summary,
    datePublished: article.publishedAt ?? article.createdAt,
    dateModified: article.updatedAt,
    author: { '@type': 'Person', name: article.reporterName },
    publisher: { '@type': 'Organization', name: 'E NEWS 24 UK AND UP' },
  };

  return (
    <>
      {/* Reading progress bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-transparent no-print pointer-events-none">
        <div className="h-full bg-[#E31B32] transition-all duration-150" style={{ width: `${progress}%` }} />
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Breadcrumb */}
        <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500 no-print">
          <Link href="/" className="hover:text-[#1746A2]">Home</Link>
          <span>/</span>
          <Link
            href={
              article.state === 'UP'
                ? '/state/uttar-pradesh'
                : article.state === 'UK'
                ? '/state/uttarakhand'
                : article.state === 'NATIONAL'
                ? '/national'
                : '/international'
            }
            className="hover:text-[#1746A2]"
          >
            {STATE_META[article.state].name}
          </Link>
          {district && (
            <>
              <span>/</span>
              <Link href={`/district/${district.slug}`} className="hover:text-[#1746A2]">
                {district.name}
              </Link>
            </>
          )}
          <span>/</span>
          <Link href={`/category/${article.categorySlug}`} className="font-semibold text-[#1746A2]">
            {category?.name ?? article.categorySlug}
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main article */}
          <article className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-xs">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {article.isBreaking && (
                <span className="inline-flex items-center gap-1 rounded bg-[#E31B32] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest text-white">
                  <IconFlame size={11} /> Breaking News
                </span>
              )}
              <Link
                href={`/category/${article.categorySlug}`}
                className="rounded px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white"
                style={{ backgroundColor: category?.color ?? '#1746A2' }}
              >
                {category?.name ?? article.categorySlug}
              </Link>
              {district && (
                <Link
                  href={`/district/${district.slug}`}
                  className="inline-flex items-center gap-1 rounded bg-blue-50 px-2.5 py-0.5 text-[10px] font-bold text-[#1746A2]"
                >
                  <IconMapPin size={10} /> {district.name} ({district.hindiName})
                </Link>
              )}
            </div>

            {showFallbackNotice && (
              <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-semibold text-amber-900">
                {t.article.translationNotice}
              </div>
            )}

            {article.isLiveCoverage && (
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase text-[#E31B32]">
                  <span className="h-2 w-2 rounded-full bg-[#E31B32] animate-pulse" />
                  {t.article.liveCoverage}
                </span>
                <Link href="/live" className="rounded-lg bg-[#E31B32] px-3 py-1 text-[11px] font-bold text-white hover:bg-red-700">
                  {t.article.watchLinkedBroadcast} →
                </Link>
              </div>
            )}

            <h1 className="text-2xl sm:text-4xl font-black text-[#101828] leading-tight">
              {headlineObj.text}
            </h1>
            {subObj.text && (
              <p className="mt-3 text-base sm:text-lg font-medium text-slate-600 leading-snug">
                {subObj.text}
              </p>
            )}

            {/* Meta + Reader Toolbar */}
            <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-y border-slate-200 py-3.5">
              <div className="space-y-0.5 text-xs text-slate-500">
                <p className="font-bold text-[#101828]">
                  By <span className="text-[#1746A2]">{article.reporterName}</span> • E NEWS 24 Bureau
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px]">
                  <span className="inline-flex items-center gap-1">
                    <IconClock size={12} /> Published: {formatDateTime(article.publishedAt ?? article.createdAt)}
                  </span>
                  <span>• {article.readTimeMinutes} min read</span>
                  <span className="inline-flex items-center gap-1">
                    <IconEye size={12} /> {formatCompactNumber(article.views)} views
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 no-print">
                <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {(['sm', 'md', 'lg', 'xl'] as FontSizeKey[]).map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setFontSize(sz)}
                      className={`rounded-md px-2 py-1 text-[11px] font-bold uppercase ${
                        fontSize === sz ? 'bg-[#1746A2] text-white' : 'text-slate-600 hover:bg-slate-200'
                      }`}
                      title={`Text size: ${sz}`}
                    >
                      A{sz === 'sm' ? '-' : sz === 'lg' ? '+' : sz === 'xl' ? '++' : ''}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => toggleBookmark(article.id)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                    saved
                      ? 'border-[#E31B32] bg-red-50 text-[#E31B32]'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <IconBookmark size={14} filled={saved} />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
                <button
                  onClick={handleShare}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <IconShare size={14} /> Share
                </button>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <IconPrinter size={14} /> Print
                </button>
              </div>
            </div>

            {/* Featured Image + Mini Gallery */}
            <div className="mt-6">
              <div className="overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={article.galleryImages[activeGalleryIdx] ?? article.featuredImage}
                  alt={article.altText || article.headline}
                  className="w-full aspect-[16/9] object-cover"
                />
              </div>
              {article.galleryImages.length > 1 && (
                <div className="mt-2.5 flex items-center gap-2">
                  {article.galleryImages.map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      onClick={() => setActiveGalleryIdx(i)}
                      className={`overflow-hidden rounded-lg border-2 h-14 w-24 ${
                        activeGalleryIdx === i ? 'border-[#E31B32]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-2 text-[11px] text-slate-400">Updated: {formatDateTime(article.updatedAt)}</p>
            </div>

            {/* Summary Highlight */}
            <div className="mt-6 rounded-xl border-l-4 border-[#1746A2] bg-blue-50/60 p-4">
              <p className="text-sm font-semibold text-[#101828] leading-relaxed">{summaryObj.text}</p>
            </div>

            {/* Body */}
            <div className={`editorial-prose mt-6 text-slate-800 ${FONT_SIZE_CLASSES[fontSize]} ${lang === 'hi' ? 'leading-[1.95]' : ''}`}>
              {bodyObj.text.split(/\n\s*\n/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            <div className="my-8">
              <AdBanner placement="article_inline" />
            </div>

            {/* Tags */}
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-5">
              <span className="text-xs font-bold text-slate-500">Tags:</span>
              {article.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-[#1746A2] hover:text-white transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>

            {/* Reader Comments */}
            <section className="mt-8 border-t border-slate-200 pt-6 no-print">
              <h2 className="flex items-center gap-2 text-base font-black text-[#101828] mb-4">
                <IconMessage size={18} className="text-[#1746A2]" />
                Reader Comments ({comments.length})
              </h2>
              <form onSubmit={handleCommentSubmit} className="space-y-3 rounded-xl bg-[#F5F7FB] p-4 border border-slate-200 mb-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    required
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    placeholder="Your Name *"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    type="email"
                    value={commentEmail}
                    onChange={(e) => setCommentEmail(e.target.value)}
                    placeholder="Email (optional)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <textarea
                  required
                  rows={3}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Share your perspective respectfully (moderated by editorial team)..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#1746A2] px-4 py-2 text-xs font-bold text-white hover:bg-[#10347A]"
                >
                  Submit Comment
                </button>
              </form>

              <div className="space-y-3">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500">No approved comments yet. Be the first to share your thoughts.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="rounded-xl border border-slate-200 p-3.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#101828]">{c.authorName}</span>
                        <span className="text-[10px] text-slate-400">{formatDateTime(c.createdAt)}</span>
                      </div>
                      <p className="mt-1.5 text-xs text-slate-600">{c.content}</p>
                    </div>
                  ))
                )}
              </div>
            </section>
          </article>

          {/* Sidebar */}
          <aside className="lg:col-span-4 space-y-6 no-print">
            <AdBanner placement="homepage_sidebar" />

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <h3 className="text-sm font-black uppercase tracking-wider text-[#101828] border-b-2 border-[#1746A2] pb-2 mb-3">
                Related News
              </h3>
              <div>
                {related.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="compact" />
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
