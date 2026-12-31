'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { ConfirmDialog, StatusBadge } from '@/components/common/CommonUI';
import { slugify } from '@/lib/utils/format';
import type { ArticleStatus, StateCode } from '@/types';
import { IconCheck, IconEye, IconX } from '@/components/common/Icons';

const PRESET_IMAGES = [
  { label: 'Lucknow Capital', url: '/images/news/lucknow-metro.jpg' },
  { label: 'Dehradun Hills', url: '/images/news/dehradun-weather.jpg' },
  { label: 'Varanasi Ghats', url: '/images/news/varanasi-ghats.jpg' },
  { label: 'Politics', url: '/images/news/india-politics.jpg' },
  { label: 'Crime / Police', url: '/images/news/crime-police.jpg' },
  { label: 'Education', url: '/images/news/education-smart.jpg' },
  { label: 'Sports', url: '/images/news/sports-cricket.jpg' },
  { label: 'Business', url: '/images/news/business-tech.jpg' },
  { label: 'Technology', url: '/images/news/business-tech.jpg' },
  { label: 'Infrastructure', url: '/images/news/highway-expressway.jpg' },
  { label: 'Agriculture', url: '/images/news/agriculture-farms.jpg' },
  { label: 'Health', url: '/images/news/health-hospital.jpg' },
  { label: 'Weather Alert', url: '/images/news/dehradun-weather.jpg' },
  { label: 'Tourism', url: '/images/news/varanasi-ghats.jpg' },
  { label: 'Entertainment', url: '/images/news/sports-cricket.jpg' },
  { label: 'National', url: '/images/news/india-politics.jpg' },
  { label: 'International', url: '/images/news/india-politics.jpg' },
  { label: 'Studio Breaking', url: '/images/news/live-studio.jpg' },
];

export function ArticleEditorClient({
  mode,
  articleId,
}: {
  mode: 'admin' | 'reporter';
  articleId?: string;
}) {
  const router = useRouter();
  const { db, currentUser, createArticle, updateArticle, transitionArticleStatus, toast } = useAppStore();

  const existing = articleId ? db.articles.find((a) => a.id === articleId) : undefined;
  const isReporterLocked = mode === 'reporter' && existing?.status === 'published';

  const [headline, setHeadline] = useState(existing?.headline ?? '');
  const [subheadline, setSubheadline] = useState(existing?.subheadline ?? '');
  const [slug, setSlug] = useState(existing?.slug ?? '');
  const [summary, setSummary] = useState(existing?.summary ?? '');
  const [content, setContent] = useState(existing?.content ?? '');
  const [categorySlug, setCategorySlug] = useState(existing?.categorySlug ?? 'politics');
  const [state, setState] = useState<StateCode>(existing?.state ?? 'UP');
  const [districtSlug, setDistrictSlug] = useState(existing?.districtSlug ?? 'lucknow');
  const [reporterId, setReporterId] = useState(
    existing?.reporterId ?? currentUser?.reporterId ?? db.reporters[0]?.id ?? 'rep-1'
  );
  const [featuredImage, setFeaturedImage] = useState(existing?.featuredImage ?? '/images/news/lucknow-metro.jpg');
  const [videoUrl, setVideoUrl] = useState(existing?.videoUrl ?? '');
  const [tagsText, setTagsText] = useState((existing?.tags ?? []).join(', '));
  const [language, setLanguage] = useState<'en' | 'hi' | 'bilingual'>(existing?.language ?? 'en');
  const [seoTitle, setSeoTitle] = useState(existing?.seoTitle ?? '');
  const [seoDescription, setSeoDescription] = useState(existing?.seoDescription ?? '');
  const [altText, setAltText] = useState(existing?.altText ?? '');
  const [isBreaking, setIsBreaking] = useState(existing?.isBreaking ?? false);
  const [isFeatured, setIsFeatured] = useState(existing?.isFeatured ?? false);
  const [isTrending, setIsTrending] = useState(existing?.isTrending ?? false);
  const [scheduledFor, setScheduledFor] = useState(
    existing?.scheduledFor ? existing.scheduledFor.slice(0, 16) : ''
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [formError, setFormError] = useState('');

  const availableDistricts = useMemo(
    () => db.districts.filter((d) => (state === 'UP' || state === 'UK') && d.state === state && d.active),
    [db.districts, state]
  );

  const handleSave = (targetStatus: ArticleStatus) => {
    setFormError('');
    if (!headline.trim()) {
      setFormError('Headline is required.');
      return;
    }
    if (!summary.trim()) {
      setFormError('Short description / summary is required.');
      return;
    }
    if (!content.trim()) {
      setFormError('Full article content is required.');
      return;
    }
    if (targetStatus === 'scheduled' && !scheduledFor) {
      setFormError('Please select a schedule date and time.');
      return;
    }

    const rep = db.reporters.find((r) => r.id === reporterId);
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      headline: headline.trim(),
      subheadline: subheadline.trim(),
      slug: slug.trim() || slugify(headline),
      summary: summary.trim(),
      content: content.trim(),
      categorySlug,
      state,
      districtSlug: state === 'UP' || state === 'UK' ? districtSlug : undefined,
      reporterId,
      reporterName: rep?.name ?? currentUser?.name ?? 'Bureau Reporter',
      featuredImage,
      galleryImages: [featuredImage, '/images/news/live-studio.jpg'],
      altText: altText.trim() || headline.trim(),
      videoUrl: videoUrl.trim() || undefined,
      tags: tags.length ? tags : [categorySlug],
      language,
      status: targetStatus,
      isBreaking: mode === 'admin' ? isBreaking : false,
      isFeatured: mode === 'admin' ? isFeatured : false,
      isTrending: mode === 'admin' ? isTrending : false,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      scheduledFor: targetStatus === 'scheduled' ? new Date(scheduledFor).toISOString() : undefined,
      rejectionReason: targetStatus === 'pending' ? undefined : existing?.rejectionReason,
    };

    const res = existing
      ? updateArticle(existing.id, payload)
      : createArticle(payload);

    if (!res.ok) {
      setFormError(res.error ?? 'Failed to save article.');
      return;
    }

    router.push(mode === 'admin' ? '/admin/news' : '/reporter/articles');
  };

  const handleReject = () => {
    if (!existing) return;
    const res = transitionArticleStatus(existing.id, 'rejected', { rejectionReason: rejectReason });
    if (!res.ok) {
      toast(res.error ?? 'Please enter a rejection reason', 'error');
      return;
    }
    setRejectOpen(false);
    router.push('/admin/news');
  };

  return (
    <div className="space-y-6">
      {existing && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={existing.status} />
            <span className="text-xs text-slate-500">
              Reporter: <strong className="text-[#101828]">{existing.reporterName}</strong>
            </span>
          </div>
          {mode === 'admin' && (
            <div className="flex flex-wrap items-center gap-2">
              {(existing.status === 'pending' || existing.status === 'draft') && (
                <button
                  type="button"
                  onClick={() => {
                    transitionArticleStatus(existing.id, 'approved');
                    router.push('/admin/news');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
                >
                  <IconCheck size={14} /> Approve
                </button>
              )}
              {existing.status !== 'published' && (
                <button
                  type="button"
                  onClick={() => handleSave('published')}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <IconCheck size={14} /> Approve & Publish
                </button>
              )}
              {existing.status === 'pending' && (
                <button
                  type="button"
                  onClick={() => setRejectOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#E31B32] px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700"
                >
                  <IconX size={14} /> Reject with Reason
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {existing?.status === 'rejected' && existing.rejectionReason && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          <p className="font-black uppercase tracking-wider text-[#E31B32]">Admin Rejection Feedback</p>
          <p className="mt-1 font-medium">{existing.rejectionReason}</p>
        </div>
      )}

      {isReporterLocked && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
          This article is already published. Reporters cannot edit published stories directly — contact the Admin desk for updates.
        </div>
      )}

      {formError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-[#E31B32]">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main editor column */}
        <div className="lg:col-span-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Headline *</label>
            <input
              disabled={isReporterLocked}
              value={headline}
              onChange={(e) => {
                setHeadline(e.target.value);
                if (!existing && !slug) setSlug(slugify(e.target.value));
              }}
              placeholder="Enter compelling Hindi or English headline..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-semibold focus:border-[#1746A2] focus:outline-none disabled:bg-slate-100"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Subheadline</label>
              <input
                disabled={isReporterLocked}
                value={subheadline}
                onChange={(e) => setSubheadline(e.target.value)}
                placeholder="Supporting deck line..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#1746A2] focus:outline-none disabled:bg-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">URL Slug</label>
              <input
                disabled={isReporterLocked}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="auto-generated-from-headline"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-mono focus:border-[#1746A2] focus:outline-none disabled:bg-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Short Description / Summary *</label>
            <textarea
              disabled={isReporterLocked}
              rows={2}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="2-sentence editorial summary for cards and SEO..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#1746A2] focus:outline-none disabled:bg-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Full Article Content * <span className="font-normal text-slate-400">(separate paragraphs with blank lines)</span>
            </label>
            <textarea
              disabled={isReporterLocked}
              rows={10}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write the complete verified news report here..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm leading-relaxed focus:border-[#1746A2] focus:outline-none disabled:bg-slate-100"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Tags (comma-separated)</label>
              <input
                disabled={isReporterLocked}
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Lucknow, Metro, Infrastructure"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Optional Video URL (YouTube)</label>
              <input
                disabled={isReporterLocked}
                value={videoUrl}
                onChange={(e) => setVideoUrl(e.target.value)}
                placeholder="https://youtube.com/watch?v=..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          {mode === 'admin' && (
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <p className="text-xs font-black uppercase tracking-wider text-slate-500">SEO Metadata</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <input
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="SEO Title (optional)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
                <input
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Image Alt Text (optional)"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <input
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="SEO Meta Description (optional)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          )}
        </div>

        {/* Right settings column */}
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">Classification</h3>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Category</label>
              <select
                disabled={isReporterLocked}
                value={categorySlug}
                onChange={(e) => setCategorySlug(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                {db.categories.filter((c) => c.active).map((c) => (
                  <option key={c.id} value={c.slug}>{c.name} ({c.hindiName})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">State / Desk</label>
              <select
                disabled={isReporterLocked}
                value={state}
                onChange={(e) => {
                  const st = e.target.value as StateCode;
                  setState(st);
                  if (st === 'UP') setDistrictSlug('lucknow');
                  if (st === 'UK') setDistrictSlug('dehradun');
                }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="UP">Uttar Pradesh (75 Districts)</option>
                <option value="UK">Uttarakhand (13 Districts)</option>
                <option value="NATIONAL">National</option>
                <option value="INTERNATIONAL">International</option>
              </select>
            </div>
            {(state === 'UP' || state === 'UK') && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">District</label>
                <select
                  disabled={isReporterLocked}
                  value={districtSlug}
                  onChange={(e) => setDistrictSlug(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  {availableDistricts.map((d) => (
                    <option key={d.id} value={d.slug}>{d.name} ({d.hindiName})</option>
                  ))}
                </select>
              </div>
            )}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 mb-1">Language</label>
              <select
                disabled={isReporterLocked}
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'en' | 'hi' | 'bilingual')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
              >
                <option value="en">English</option>
                <option value="hi">Hindi</option>
                <option value="bilingual">Bilingual / Hinglish</option>
              </select>
            </div>
            {mode === 'admin' && (
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Assigned Reporter</label>
                <select
                  value={reporterId}
                  onChange={(e) => setReporterId(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
                >
                  {db.reporters.map((r) => (
                    <option key={r.id} value={r.id}>{r.name} ({r.state})</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Image picker */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">Featured Image</h3>
            <img src={featuredImage} alt="Preview" className="w-full aspect-video rounded-xl object-cover border border-slate-200" />
            <select
              disabled={isReporterLocked}
              value={featuredImage}
              onChange={(e) => setFeaturedImage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs bg-white"
            >
              {PRESET_IMAGES.map((img) => (
                <option key={img.url} value={img.url}>{img.label}</option>
              ))}
            </select>
          </div>

          {/* Admin Flags & Schedule */}
          {mode === 'admin' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-[#101828]">Editorial Flags</h3>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={isBreaking} onChange={(e) => setIsBreaking(e.target.checked)} className="rounded" />
                Mark as Breaking News (updates ticker)
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="rounded" />
                Featured on Homepage
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input type="checkbox" checked={isTrending} onChange={(e) => setIsTrending(e.target.checked)} className="rounded" />
                Trending Story
              </label>
              <div className="pt-2 border-t border-slate-100">
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Schedule Publish Date</label>
                <input
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(e) => setScheduledFor(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-2.5">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <IconEye size={14} /> Preview Article
            </button>
            {!isReporterLocked && (
              <>
                <button
                  type="button"
                  onClick={() => handleSave('draft')}
                  className="w-full rounded-xl bg-slate-100 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-200"
                >
                  Save as Draft
                </button>
                {mode === 'reporter' ? (
                  <button
                    type="button"
                    onClick={() => handleSave('pending')}
                    className="w-full rounded-xl bg-[#1746A2] py-2.5 text-xs font-bold text-white hover:bg-[#10347A]"
                  >
                    {existing?.status === 'rejected' ? 'Resubmit for Admin Approval' : 'Submit for Admin Approval'}
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleSave('scheduled')}
                      className="w-full rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      Schedule Publication
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSave('published')}
                      className="w-full rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                    >
                      Publish Live Immediately
                    </button>
                  </>
                )}
              </>
            )}
            <Link
              href={mode === 'admin' ? '/admin/news' : '/reporter/articles'}
              className="block text-center text-xs font-semibold text-slate-500 hover:text-[#1746A2] pt-1"
            >
              Cancel & Go Back
            </Link>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#1746A2]">Article Preview</span>
              <button onClick={() => setPreviewOpen(false)} className="text-slate-500 hover:text-black">
                <IconX size={18} />
              </button>
            </div>
            <img src={featuredImage} alt="" className="w-full aspect-video rounded-xl object-cover mb-4" />
            <h2 className="text-2xl font-black text-[#101828]">{headline || 'Untitled Headline'}</h2>
            {subheadline && <p className="mt-2 text-sm font-medium text-slate-600">{subheadline}</p>}
            <p className="mt-3 rounded-lg bg-blue-50 p-3 text-xs font-semibold text-[#101828]">{summary}</p>
            <div className="mt-4 space-y-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">{content}</div>
          </div>
        </div>
      )}

      {/* Reject Reason Dialog */}
      <ConfirmDialog
        open={rejectOpen}
        title="Reject Submission"
        message="Provide clear feedback explaining why this article is being returned. The reporter will see this reason in their dashboard."
        confirmLabel="Reject Article"
        danger
        onCancel={() => setRejectOpen(false)}
        onConfirm={handleReject}
      >
        <textarea
          rows={3}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Please include official police statement and verify dates..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </ConfirmDialog>
    </div>
  );
}
