'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { ArticleCard } from '@/components/news/ArticleCard';
import { EmptyState } from '@/components/common/CommonUI';

export default function BookmarksPage() {
  const { db, bookmarks, clearBookmarks } = useAppStore();

  const savedArticles = useMemo(
    () =>
      bookmarks
        .map((id) => db.articles.find((a) => a.id === id))
        .filter((a): a is NonNullable<typeof a> => Boolean(a)),
    [bookmarks, db.articles]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b-2 border-[#1746A2] pb-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#1746A2]">Reader Library</p>
          <h1 className="text-2xl sm:text-3xl font-black text-[#101828]">
            Saved Bookmarks ({savedArticles.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Persisted locally in your browser so your saved stories remain after refresh.
          </p>
        </div>
        {savedArticles.length > 0 && (
          <button
            onClick={clearBookmarks}
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-[#E31B32] hover:bg-red-100"
          >
            Clear All Bookmarks
          </button>
        )}
      </div>

      {savedArticles.length === 0 ? (
        <EmptyState
          title="No saved articles yet"
          description="Tap the bookmark icon on any news story to save it here for quick reading later."
          action={
            <Link href="/" className="rounded-lg bg-[#1746A2] px-5 py-2.5 text-xs font-bold text-white">
              Browse Latest News
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {savedArticles.map((art) => (
            <ArticleCard key={art.id} article={art} />
          ))}
        </div>
      )}
    </div>
  );
}
