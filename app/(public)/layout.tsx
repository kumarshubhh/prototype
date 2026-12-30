import React, { Suspense } from 'react';
import { PublicHeader } from '@/components/layout/PublicHeader';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F7FB]">
      <Suspense fallback={<div className="h-28 bg-white border-b border-slate-200" />}>
        <PublicHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<div className="h-24 bg-[#101828]" />}>
        <PublicFooter />
      </Suspense>
    </div>
  );
}
