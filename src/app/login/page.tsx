'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { WalroStore } from '@/lib/store';
import { INITIAL_USER_PROFILES } from '@/lib/mockData';
import { useToast } from '@/components/Toast';

export default function LoginPage() {
  const router = useRouter();
  const toast = useToast();

  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      if (mode === 'forgot') {
        toast.success(`Password recovery link sent to ${email}`);
        setMode('signin');
        return;
      }

      if (mode === 'signup') {
        const newUser = {
          id: `user_${Date.now()}`,
          email: email.trim().toLowerCase(),
          full_name: fullName.trim() || 'Collector',
          avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
          role: 'user' as const,
          status: 'active' as const,
          created_at: new Date().toISOString(),
        };
        WalroStore.setCurrentUser(newUser);
        toast.success(`Welcome to WALRO, ${newUser.full_name}!`);
        router.push('/explore');
      } else {
        // Sign In - match or create
        const matched = INITIAL_USER_PROFILES.find(
          (p) => p.email.toLowerCase() === email.trim().toLowerCase()
        );
        const signedInUser =
          matched || {
            id: `user_${Date.now()}`,
            email: email.trim().toLowerCase(),
            full_name: email.split('@')[0],
            avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
            role: 'user' as const,
            status: 'active' as const,
            created_at: new Date().toISOString(),
          };

        WalroStore.setCurrentUser(signedInUser);
        toast.success(`Signed in as ${signedInUser.full_name}`);
        router.push(signedInUser.role === 'admin' ? '/admin' : '/explore');
      }
    }, 600);
  };

  const handleQuickSignIn = (role: 'admin' | 'creator' | 'user') => {
    const profile = INITIAL_USER_PROFILES.find((p) => p.role === role);
    if (profile) {
      WalroStore.setCurrentUser(profile);
      toast.success(`Signed in as ${profile.full_name} (${profile.role})`);
      if (role === 'admin') router.push('/admin');
      else if (role === 'creator') router.push('/creator');
      else router.push('/library');
    }
  };

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const googleUser = {
        id: `user_google_${Date.now()}`,
        email: 'google.collector@walro.art',
        full_name: 'Google Collector',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
        role: 'user' as const,
        status: 'active' as const,
        created_at: new Date().toISOString(),
      };
      WalroStore.setCurrentUser(googleUser);
      toast.success('Successfully authenticated via Google Account');
      router.push('/explore');
    }, 600);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-3xl bg-[#0F1117] border border-white/[0.12] p-8 shadow-2xl space-y-6">
        {/* Brand header */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center text-white font-black text-lg">
              W
            </div>
            <span className="text-xl font-bold text-white tracking-tight">WALRO</span>
          </Link>
          <h2 className="text-xl font-bold text-white">
            {mode === 'signin' && 'Sign in to your account'}
            {mode === 'signup' && 'Create your collector account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="text-xs text-white/50">
            {mode === 'signin' && 'Manage your 4K purchases, favorites, and creator payouts.'}
            {mode === 'signup' && 'Join the independent 4K wallpaper discovery platform.'}
            {mode === 'forgot' && "Enter your email address and we'll send a recovery link."}
          </p>
        </div>

        {/* Google 1-Tap Auth */}
        {mode !== 'forgot' && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white font-medium text-xs flex items-center justify-center gap-3 transition-colors"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-white/[0.08] w-full" />
              <span className="bg-[#0F1117] px-3 text-[10px] text-white/40 uppercase tracking-wider font-semibold">
                Or email
              </span>
            </div>
          </div>
        )}

        {/* Email & Password Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="text-xs text-white/70 block mb-1">Your Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Alex Sterling"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          )}

          <div>
            <label className="text-xs text-white/70 block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-white/70">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[11px] text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all hover:scale-102 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : mode === 'signin' ? (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : mode === 'signup' ? (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <span>Send Recovery Link</span>
            )}
          </button>
        </form>

        {/* Toggle sign in / sign up */}
        <div className="text-center text-xs text-white/50 pt-2">
          {mode === 'signin' ? (
            <p>
              Don&apos;t have an account?{' '}
              <button
                onClick={() => setMode('signup')}
                className="font-semibold text-brand-400 hover:text-brand-300"
              >
                Sign up
              </button>
            </p>
          ) : (
            <p>
              Already registered?{' '}
              <button
                onClick={() => setMode('signin')}
                className="font-semibold text-brand-400 hover:text-brand-300"
              >
                Sign in
              </button>
            </p>
          )}
        </div>

        {/* Quick Demo Personas */}
        <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-2">
          <p className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
            1-Click Demo Personas
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickSignIn('user')}
              className="py-1.5 px-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-[11px] text-white/80 font-medium"
            >
              Collector
            </button>
            <button
              onClick={() => handleQuickSignIn('creator')}
              className="py-1.5 px-2 rounded-lg bg-brand-500/15 hover:bg-brand-500/25 text-[11px] text-brand-300 font-medium"
            >
              Creator
            </button>
            <button
              onClick={() => handleQuickSignIn('admin')}
              className="py-1.5 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-[11px] text-amber-300 font-medium"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
