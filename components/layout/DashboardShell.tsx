'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { useI18n } from '@/i18n/hooks';
import { BrandLogo } from '@/components/common/CommonUI';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import type { UserRole } from '@/types';
import {
  IconBarChart,
  IconBell,
  IconChevronRight,
  IconClock,
  IconEdit,
  IconFolder,
  IconHome,
  IconImage,
  IconLayout,
  IconLogOut,
  IconMapPin,
  IconMegaphone,
  IconMenu,
  IconMessage,
  IconNewspaper,
  IconPlus,
  IconSettings,
  IconShield,
  IconUser,
  IconUsers,
  IconVideo,
  IconX,
} from '@/components/common/Icons';

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/admin', icon: IconLayout },
  { label: 'News Management', href: '/admin/news', icon: IconNewspaper },
  { label: 'Add News', href: '/admin/news/new', icon: IconPlus },
  { label: 'Categories & Districts', href: '/admin/categories', icon: IconMapPin },
  { label: 'Reporters', href: '/admin/reporters', icon: IconUsers },
  { label: 'Media Library', href: '/admin/media', icon: IconFolder },
  { label: 'Advertisements', href: '/admin/ads', icon: IconMegaphone },
  { label: 'Homepage & Ticker', href: '/admin/homepage', icon: IconHome },
  { label: 'Video Management', href: '/admin/videos', icon: IconVideo },
  { label: 'Photo Gallery', href: '/admin/gallery', icon: IconImage },
  { label: 'Comments', href: '/admin/comments', icon: IconMessage },
  { label: 'Notifications', href: '/admin/notifications', icon: IconBell },
  { label: 'Analytics', href: '/admin/analytics', icon: IconBarChart },
  { label: 'SEO & Demo Reset', href: '/admin/settings', icon: IconSettings },
];

const REPORTER_NAV = [
  { label: 'Dashboard', href: '/reporter', icon: IconLayout },
  { label: 'Submit News', href: '/reporter/submit', icon: IconEdit },
  { label: 'My Articles', href: '/reporter/articles', icon: IconNewspaper },
  { label: 'Notifications', href: '/reporter/notifications', icon: IconBell },
  { label: 'Profile', href: '/reporter/profile', icon: IconUser },
];

export function DashboardShell({
  role,
  title,
  breadcrumb,
  children,
}: {
  role: 'admin' | 'reporter';
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F5F7FB] flex items-center justify-center text-xs text-slate-500">Loading workspace...</div>}>
      <DashboardShellInner role={role} title={title} breadcrumb={breadcrumb}>
        {children}
      </DashboardShellInner>
    </Suspense>
  );
}

function DashboardShellInner({
  role,
  title,
  breadcrumb,
  children,
}: {
  role: 'admin' | 'reporter';
  title: string;
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { db, hydrated, currentUser, logout } = useAppStore();
  const { t } = useI18n();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const hasLive = db.broadcasts.some((b) => b.status === 'live');

  const navItems = role === 'admin'
    ? [
        { label: t.dashboard.adminNav.dashboard, href: '/admin', icon: IconLayout },
        { label: t.dashboard.adminNav.news, href: '/admin/news', icon: IconNewspaper },
        { label: t.dashboard.adminNav.addNews, href: '/admin/news/new', icon: IconPlus },
        { label: t.dashboard.adminNav.live, href: '/admin/live', icon: IconVideo, isLiveDot: hasLive },
        { label: t.dashboard.adminNav.liveSchedule, href: '/admin/live/schedule', icon: IconClock },
        { label: t.dashboard.adminNav.liveUpdates, href: '/admin/live/updates', icon: IconMegaphone },
        { label: t.dashboard.adminNav.categories, href: '/admin/categories', icon: IconMapPin },
        { label: t.dashboard.adminNav.reporters, href: '/admin/reporters', icon: IconUsers },
        { label: t.dashboard.adminNav.media, href: '/admin/media', icon: IconFolder },
        { label: t.dashboard.adminNav.ads, href: '/admin/ads', icon: IconMegaphone },
        { label: t.dashboard.adminNav.homepage, href: '/admin/homepage', icon: IconHome },
        { label: t.dashboard.adminNav.videos, href: '/admin/videos', icon: IconVideo },
        { label: t.dashboard.adminNav.gallery, href: '/admin/gallery', icon: IconImage },
        { label: t.dashboard.adminNav.comments, href: '/admin/comments', icon: IconMessage },
        { label: t.dashboard.adminNav.notifications, href: '/admin/notifications', icon: IconBell },
        { label: t.dashboard.adminNav.analytics, href: '/admin/analytics', icon: IconBarChart },
        { label: t.dashboard.adminNav.settings, href: '/admin/settings', icon: IconSettings },
      ]
    : [
        { label: t.dashboard.reporterNav.dashboard, href: '/reporter', icon: IconLayout },
        { label: t.dashboard.reporterNav.submit, href: '/reporter/submit', icon: IconEdit },
        { label: t.dashboard.reporterNav.articles, href: '/reporter/articles', icon: IconNewspaper },
        { label: t.dashboard.reporterNav.notifications, href: '/reporter/notifications', icon: IconBell },
        { label: t.dashboard.reporterNav.profile, href: '/reporter/profile', icon: IconUser },
      ];

  const pendingCount = db.articles.filter((a) => a.status === 'pending').length;
  const unreadNotifs = db.notifications.filter(
    (n) => !n.read && (n.targetRole === role || n.targetRole === 'all')
  ).length;

  // Protected Role Guard
  if (hydrated && (!currentUser || currentUser.role !== role)) {
    const allowedLabel = role === 'admin' ? 'Admin (Chief Editor)' : 'Reporter';
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F5F7FB] p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-xl text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-[#E31B32]">
            <IconShield size={28} />
          </div>
          <h1 className="text-xl font-black text-[#101828]">Restricted Workspace</h1>
          <p className="mt-2 text-sm text-slate-600">
            This portal requires <strong className="text-[#1746A2]">{allowedLabel}</strong> access.
            {currentUser ? (
              <>
                {' '}You are currently signed in as <strong className="uppercase">{currentUser.role}</strong>.
              </>
            ) : (
              ' Please sign in using the corresponding demo account.'
            )}
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}&role=${role}`}
              className="rounded-xl bg-[#1746A2] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#10347A]"
            >
              Go to Demo Login
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Return to Public News Site
            </Link>
          </div>
          <p className="mt-5 text-[11px] text-slate-400">
            Demo role-based access control — client-side simulation only.
          </p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const renderRoleBadge = (r: UserRole) =>
    r === 'admin' ? 'bg-red-100 text-[#E31B32]' : 'bg-blue-100 text-[#1746A2]';

  return (
    <div className="min-h-screen flex bg-[#F5F7FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col bg-[#101828] text-slate-300 sticky top-0 h-screen">
        <div className="border-b border-white/10 px-4 py-4">
          <BrandLogo dark compact />
          <div className="mt-3 flex items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${renderRoleBadge(role)}`}>
              {role === 'admin' ? 'Admin CMS' : 'Reporter Panel'}
            </span>
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              DEMO MODE
            </span>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === `/${role}` ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#1746A2] text-white shadow-sm'
                    : 'text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Icon size={16} />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.href === '/admin/news' && pendingCount > 0 && (
                  <span className="rounded-full bg-[#E31B32] px-1.5 py-0.5 text-[10px] font-black text-white">
                    {pendingCount}
                  </span>
                )}
                {item.href.endsWith('/notifications') && unreadNotifs > 0 && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                    {unreadNotifs}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3 space-y-2">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 rounded-lg border border-white/15 py-2 text-xs font-bold text-white hover:bg-white/10"
          >
            <IconHome size={14} />
            <span>View Public Site</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-lg bg-red-600/20 py-2 text-xs font-bold text-red-300 hover:bg-red-600 hover:text-white transition-colors"
          >
            <IconLogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-[#101828] text-slate-300 h-full shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
              <BrandLogo dark compact />
              <button onClick={() => setSidebarOpen(false)} className="text-white p-1" aria-label="Close sidebar">
                <IconX size={20} />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.href === `/${role}` ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-semibold ${
                      active ? 'bg-[#1746A2] text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-white/10 p-3 flex gap-2">
              <Link href="/" className="flex-1 rounded-lg border border-white/15 py-2 text-center text-xs font-bold text-white">
                Public Site
              </Link>
              <button onClick={handleLogout} className="flex-1 rounded-lg bg-[#E31B32] py-2 text-xs font-bold text-white">
                Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 py-3 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700"
              aria-label="Open menu"
            >
              <IconMenu size={18} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400">
                <Link href={`/${role}`} className="hover:text-[#1746A2] capitalize">{role}</Link>
                <IconChevronRight size={12} />
                <span className="truncate text-slate-600">{breadcrumb ?? title}</span>
              </div>
              <h1 className="text-base sm:text-lg font-black text-[#101828] truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <LanguageSwitcher compact />
            <Link
              href={role === 'admin' ? '/admin/notifications' : '/reporter/notifications'}
              className="relative rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <IconBell size={16} />
              {unreadNotifs > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E31B32] text-[9px] font-black text-white">
                  {unreadNotifs}
                </span>
              )}
            </Link>
            <div className="hidden sm:flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1746A2] text-xs font-bold text-white">
                {currentUser?.name?.charAt(0) ?? 'U'}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-[#101828]">{currentUser?.name ?? 'Demo User'}</p>
                <p className="text-[10px] font-semibold uppercase text-slate-500">{currentUser?.role ?? role}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
