'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { DEMO_ACCOUNTS } from '@/constants';
import { useAppStore } from '@/components/providers/AppStoreProvider';
import { BrandLogo } from '@/components/common/CommonUI';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { IconShield } from '@/components/common/Icons';

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const nextUrl = params.get('next');
  const { login } = useAppStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(email, password);
    if (!res.ok || !res.data) {
      setError(res.error ?? 'Login failed.');
      return;
    }
    const target =
      nextUrl &&
      ((res.data.role === 'admin' && nextUrl.startsWith('/admin')) ||
        (res.data.role === 'reporter' && nextUrl.startsWith('/reporter')) ||
        res.data.role === 'reader')
        ? nextUrl
        : res.data.role === 'admin'
        ? '/admin'
        : res.data.role === 'reporter'
        ? '/reporter'
        : '/';
    router.push(target);
  };

  const quickFill = (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#101828] via-[#1746A2]/95 to-[#101828] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 rounded-3xl overflow-hidden bg-white shadow-2xl">
        {/* Left Demo Credentials Panel */}
        <div className="md:col-span-5 bg-[#101828] text-white p-7 flex flex-col justify-between">
          <div>
            <BrandLogo dark />
            <h1 className="mt-6 text-xl font-black">Role-Based Demo Access</h1>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              Click any role below to auto-fill credentials and explore the Admin CMS, Reporter Panel, or Reader Portal.
            </p>
            <div className="mt-5 space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => quickFill(acc)}
                  className="w-full text-left rounded-xl border border-white/15 bg-white/5 hover:bg-white/15 p-3 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black uppercase tracking-wider text-blue-300">{acc.role}</span>
                    <span className="text-[10px] font-bold rounded bg-[#E31B32] px-1.5 py-0.5">Use</span>
                  </div>
                  <p className="text-xs font-bold mt-1">{acc.title}</p>
                  <p className="text-[11px] text-slate-300 font-mono mt-0.5">{acc.email}</p>
                  <p className="text-[10px] text-slate-400 font-mono">Pass: {acc.password}</p>
                </button>
              ))}
            </div>
          </div>
          <p className="mt-6 flex items-center gap-1.5 text-[10px] text-amber-300">
            <IconShield size={13} /> Demo authentication only — not production security.
          </p>
        </div>

        {/* Right Sign-In Form */}
        <div className="md:col-span-7 p-7 sm:p-10 flex flex-col justify-center">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-[#101828]">Sign In to Workspace</h2>
              <p className="text-xs text-slate-500 mt-1">
                Enter your demo credentials or click a quick-fill card on the left.
              </p>
            </div>
            <LanguageSwitcher compact />
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@enews24.demo"
                className="w-full rounded-xl border border-slate-300 bg-[#F5F7FB] px-3.5 py-2.5 text-sm focus:border-[#1746A2] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-[#F5F7FB] px-3.5 py-2.5 text-sm focus:border-[#1746A2] focus:bg-white focus:outline-none"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-[#E31B32]">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-[#1746A2] py-3 text-sm font-black text-white shadow-sm hover:bg-[#10347A] transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs">
            <Link href="/" className="font-bold text-slate-600 hover:text-[#1746A2]">
              ← Back to News Portal
            </Link>
            <Link href="/mobile-app" className="font-bold text-[#1746A2] hover:underline">
              Mobile App Preview →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#101828] text-white text-sm">Loading login...</div>}>
      <LoginInner />
    </Suspense>
  );
}
