'use client';

import React, { useState } from 'react';
import {
  X,
  Lock,
  Mail,
  User,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Palette,
  Compass,
} from 'lucide-react';
import { WalroStore } from '@/lib/store';
import { INITIAL_USER_PROFILES } from '@/lib/mockData';
import { triggerCelebrationConfetti } from '@/lib/confetti';
import { useToast } from './Toast';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'signin' | 'signup';
  onClose: () => void;
  onSuccess?: () => void;
}

export function AuthModal({
  isOpen,
  initialMode = 'signin',
  onClose,
  onSuccess,
}: AuthModalProps) {
  const toast = useToast();
  const [mode, setMode] = useState<'signin' | 'signup' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<'user' | 'creator'>('user');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  // Simple password strength calculation
  const getPasswordStrength = () => {
    if (!password) return { label: 'Empty', score: 0, color: 'bg-white/10' };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 2) return { label: 'Weak', score: 1, color: 'bg-rose-500' };
    if (score <= 4) return { label: 'Good', score: 2, color: 'bg-amber-500' };
    return { label: 'Strong', score: 3, color: 'bg-emerald-500' };
  };

  const strength = getPasswordStrength();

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
          username: username.trim().toLowerCase() || email.split('@')[0],
          full_name: fullName.trim() || 'Collector',
          avatar_url:
            role === 'creator'
              ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'
              : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
          role: role,
          status: 'active' as const,
          created_at: new Date().toISOString(),
        };

        WalroStore.setCurrentUser(newUser);
        triggerCelebrationConfetti();
        toast.success(`Welcome to WALRO, ${newUser.full_name}!`);
        if (onSuccess) onSuccess();
        onClose();
      } else {
        // Sign In
        const matched = INITIAL_USER_PROFILES.find(
          (p) => p.email.toLowerCase() === email.trim().toLowerCase()
        );

        const signedInUser =
          matched || {
            id: `user_${Date.now()}`,
            email: email.trim().toLowerCase(),
            username: email.split('@')[0],
            full_name: email.split('@')[0],
            avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
            role: 'user' as const,
            status: 'active' as const,
            created_at: new Date().toISOString(),
          };

        WalroStore.setCurrentUser(signedInUser);
        toast.success(`Signed in as ${signedInUser.full_name}`);
        if (onSuccess) onSuccess();
        onClose();
      }
    }, 600);
  };

  const handleQuickSignIn = (selectedRole: 'admin' | 'creator' | 'user') => {
    const profile = INITIAL_USER_PROFILES.find((p) => p.role === selectedRole);
    if (profile) {
      WalroStore.setCurrentUser(profile);
      toast.success(`Signed in as ${profile.full_name} (${profile.role})`);
      if (onSuccess) onSuccess();
      onClose();
    }
  };

  const handleGoogleSignIn = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const googleUser = {
        id: `user_google_${Date.now()}`,
        email: 'collector@gmail.com',
        username: 'google_collector',
        full_name: 'Google Collector',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
        role: 'user' as const,
        status: 'active' as const,
        created_at: new Date().toISOString(),
      };
      WalroStore.setCurrentUser(googleUser);
      triggerCelebrationConfetti();
      toast.success('Successfully connected with Google Account');
      if (onSuccess) onSuccess();
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 sm:p-8 shadow-2xl animate-scale-in overflow-hidden">
        {/* Ambient Top Glow */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-brand-600/20 via-accent-violet/10 to-transparent pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="relative text-center space-y-1.5 mb-6">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-[11px] font-bold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>WALRO Digital Identity</span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            {mode === 'signin' && 'Welcome back to WALRO'}
            {mode === 'signup' && 'Create your WALRO account'}
            {mode === 'forgot' && 'Reset your password'}
          </h2>
          <p className="text-xs text-white/50 max-w-xs mx-auto">
            {mode === 'signin' && 'Sign in to access your 4K purchases, favorites, and creator tools.'}
            {mode === 'signup' && 'Join visual collectors and creators. Unlock 4K originals directly.'}
            {mode === 'forgot' && 'Enter your email and we will send a password reset link.'}
          </p>

          {/* Animated Tab Switcher */}
          {mode !== 'forgot' && (
            <div className="mt-4 inline-flex p-1 rounded-2xl bg-white/[0.04] border border-white/[0.06] w-full max-w-xs">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signin'
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
                  mode === 'signup'
                    ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/25'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>
          )}
        </div>

        {/* Google 1-Tap */}
        {mode !== 'forgot' && (
          <div className="space-y-4 mb-5">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-white/20 text-white font-medium text-xs flex items-center justify-center gap-3 transition-all group shadow-sm"
            >
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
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
              <span className="bg-[#0F1117] px-3 text-[10px] text-white/40 uppercase tracking-widest font-semibold">
                Or with email
              </span>
            </div>
          </div>
        )}

        {/* Main Auth Form */}
        <form onSubmit={handleAuthSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div className="space-y-3">
              {/* Role selector */}
              <div>
                <label className="text-[11px] font-semibold text-white/70 block mb-1.5">
                  I want to use WALRO to:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRole('user')}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      role === 'user'
                        ? 'border-brand-500 bg-brand-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                    }`}
                  >
                    <Compass className="w-4 h-4 text-brand-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold leading-tight">Collector</p>
                      <p className="text-[10px] text-white/50">Discover & download 4K</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('creator')}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                      role === 'creator'
                        ? 'border-brand-500 bg-brand-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                    }`}
                  >
                    <Palette className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <p className="text-xs font-bold leading-tight">Creator</p>
                      <p className="text-[10px] text-white/50">Sell & earn 85% royalty</p>
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-white/70 block mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Alex Sterling"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-white/70 block mb-1">Username</label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="@alexvibe"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="text-[11px] font-semibold text-white/70 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-white/40 absolute left-3.5 top-2.5 pointer-events-none" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-10 pr-4 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-semibold text-white/70">Password</label>
                {mode === 'signin' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[10px] text-brand-400 hover:text-brand-300 transition-colors"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-white/40 absolute left-3.5 top-2.5 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-white/40 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Password strength indicator for signup */}
              {mode === 'signup' && password.length > 0 && (
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-[10px] text-white/50">
                    <span>Password Strength:</span>
                    <span className="font-semibold">{strength.label}</span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full ${strength.color} transition-all duration-300`}
                      style={{ width: `${(strength.score / 3) * 100}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-500 via-accent-violet to-brand-600 hover:opacity-95 text-white font-bold text-xs shadow-xl shadow-brand-500/25 transition-all hover:scale-101 disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <span>Authenticating...</span>
            ) : mode === 'signin' ? (
              <>
                <span>Sign In to WALRO</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : mode === 'signup' ? (
              <>
                <span>Complete Registration</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <span>Send Reset Instructions</span>
            )}
          </button>
        </form>

        {/* 1-Tap Quick Personas Switcher */}
        <div className="pt-4 border-t border-white/[0.06] mt-4 space-y-2">
          <p className="text-[10px] uppercase font-bold text-white/40 tracking-wider text-center">
            Or 1-Tap Quick Test Persona
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleQuickSignIn('user')}
              className="py-1.5 px-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.08] text-[11px] text-white/80 font-medium transition-colors text-center"
            >
              Collector
            </button>
            <button
              type="button"
              onClick={() => handleQuickSignIn('creator')}
              className="py-1.5 px-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 text-[11px] text-brand-300 font-medium transition-colors text-center"
            >
              Creator
            </button>
            <button
              type="button"
              onClick={() => handleQuickSignIn('admin')}
              className="py-1.5 px-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-[11px] text-amber-300 font-medium transition-colors text-center"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
