'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { PRIMARY_NAV_ITEMS } from '@/constants';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { BrandLogo } from '@/components/common/CommonUI';
import {
  IconBell,
  IconBookmark,
  IconLogOut,
  IconMenu,
  IconSearch,
  IconSmartphone,
  IconUser,
  IconX,
} from '@/components/common/Icons';
import { BreakingTicker } from './BreakingTicker';
import { formatRelativeTime } from '@/lib/utils/format';

export function PublicHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { db, currentUser, logout, bookmarks, markNotificationRead, markAllNotificationsRead } = useAppStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateLabel, setDateLabel] = useState('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setDateLabel(
        now.toLocaleString('en-IN', {
          weekday: 'short',
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    };
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const readerNotifs = db.notifications
    .filter((n) => n.targetRole === 'reader' || n.targetRole === 'all')
    .slice(0, 6);
  const unreadCount = readerNotifs.filter((n) => !n.read).length;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm no-print">
      {/* Top utility bar */}
      <div className="bg-[#101828] text-slate-200 text-[11px]">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 font-semibold text-white shrink-0">
              <span className="h-2 w-2 rounded-full bg-[#E31B32] animate-pulse" />
              75 UP + 13 UK Districts
            </span>
            <span className="hidden md:inline text-slate-400 truncate">
              {dateLabel || 'Wednesday, 30 Dec 2026'}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Link href="/mobile-app" className="hidden sm:inline-flex items-center gap-1 text-blue-300 hover:text-white font-semibold">
              <IconSmartphone size={12} />
              <span>App Preview</span>
            </Link>
            <Link href="/admin" className="hover:text-white font-semibold">
              Admin CMS
            </Link>
            <Link href="/reporter" className="hover:text-white font-semibold">
              Reporter Panel
            </Link>
          </div>
        </div>
      </div>

      {/* Main masthead */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMenuOpen(true)}
            className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
            aria-label="Open navigation menu"
          >
            <IconMenu size={20} />
          </button>
          <BrandLogo />
        </div>

        {/* Desktop search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md items-center">
          <div className="relative w-full">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search news, districts (Lucknow, Dehradun...)"
              className="w-full rounded-full border border-slate-300 bg-[#F5F7FB] pl-4 pr-11 py-2 text-xs sm:text-sm text-[#101828] placeholder:text-slate-400 focus:border-[#1746A2] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1746A2]/15"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-full bg-[#1746A2] text-white hover:bg-[#E31B32] transition-colors"
              aria-label="Search news"
            >
              <IconSearch size={14} />
            </button>
          </div>
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/bookmarks"
            className="relative inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            aria-label="Saved bookmarks"
          >
            <IconBookmark size={16} className="text-[#1746A2]" />
            <span className="hidden sm:inline">Saved</span>
            {bookmarks.length > 0 && (
              <span className="ml-0.5 rounded-full bg-[#E31B32] px-1.5 text-[10px] font-bold text-white">
                {bookmarks.length}
              </span>
            )}
          </Link>

          {/* Notifications dropdown */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <IconBell size={16} />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#E31B32] text-[9px] font-black text-white">
                  {unreadCount}
                </span>
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-200 bg-white shadow-2xl z-50 overflow-hidden">
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-2.5">
                  <span className="text-xs font-extrabold text-[#101828]">News Alerts (Demo)</span>
                  <button
                    onClick={() => markAllNotificationsRead('reader')}
                    className="text-[11px] font-bold text-[#1746A2] hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {readerNotifs.length === 0 ? (
                    <p className="p-4 text-xs text-slate-500 text-center">No alerts yet.</p>
                  ) : (
                    readerNotifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          setNotifOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${!n.read ? 'bg-blue-50/40' : ''}`}
                      >
                        <p className="text-xs font-bold text-[#101828]">{n.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{n.message}</p>
                        <p className="text-[10px] text-slate-400 mt-1">{formatRelativeTime(n.createdAt)}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {currentUser ? (
            <div className="flex items-center gap-1.5">
              <Link
                href={currentUser.role === 'admin' ? '/admin' : currentUser.role === 'reporter' ? '/reporter' : '/bookmarks'}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#1746A2] px-3 py-2 text-xs font-bold text-white hover:bg-[#10347A]"
              >
                <IconUser size={14} />
                <span className="max-w-[90px] truncate">{currentUser.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-red-50 hover:text-[#E31B32]"
                aria-label="Logout"
              >
                <IconLogOut size={16} />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1746A2] px-3 py-2 text-xs font-bold text-white hover:bg-[#10347A] transition-colors"
            >
              <IconUser size={14} />
              <span>Login</span>
            </Link>
          )}
        </div>
      </div>

      {/* Category navigation strip */}
      <nav className="border-t border-slate-200 bg-[#1746A2] text-white hidden lg:block">
        <div className="mx-auto flex max-w-7xl items-center gap-0.5 overflow-x-auto no-scrollbar px-4">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap px-3 py-2.5 text-xs font-bold tracking-wide transition-colors ${
                  active
                    ? 'bg-[#E31B32] text-white'
                    : 'text-blue-50 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Breaking news ticker */}
      <BreakingTicker />

      {/* Mobile slide-over drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/60" onClick={() => setMenuOpen(false)} />
          <div className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-white h-full shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
              <BrandLogo compact />
              <button onClick={() => setMenuOpen(false)} className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100" aria-label="Close menu">
                <IconX size={20} />
              </button>
            </div>
            <form onSubmit={handleSearch} className="p-3 border-b border-slate-100">
              <div className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search news or district..."
                  className="w-full rounded-lg border border-slate-300 bg-slate-50 pl-3 pr-9 py-2 text-xs"
                />
                <button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 text-[#1746A2]" aria-label="Search">
                  <IconSearch size={16} />
                </button>
              </div>
            </form>
            <div className="flex-1 overflow-y-auto py-2">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={`block px-4 py-2.5 text-sm font-semibold ${
                    pathname === item.href ? 'bg-blue-50 text-[#1746A2] border-l-4 border-[#E31B32]' : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-4 border-t border-slate-100 pt-3 px-4 space-y-2">
                <Link href="/mobile-app" onClick={() => setMenuOpen(false)} className="block rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-[#1746A2]">
                  Android App Preview
                </Link>
                <Link href="/admin" onClick={() => setMenuOpen(false)} className="block rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800">
                  Admin CMS Dashboard
                </Link>
                <Link href="/reporter" onClick={() => setMenuOpen(false)} className="block rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800">
                  Reporter Panel
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
