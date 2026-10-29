'use client';

import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  User,
  ShieldCheck,
  Palette,
  Check,
  ChevronUp,
  ChevronDown,
  LogIn,
  UserPlus,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import { WalroStore } from '@/lib/store';
import { UserProfile } from '@/lib/types';
import { INITIAL_USER_PROFILES } from '@/lib/mockData';
import { useToast } from './Toast';

export function PersonaSwitcher() {
  const toast = useToast();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setCurrentUser(WalroStore.getCurrentUser());

    const handleAuthChange = () => {
      setCurrentUser(WalroStore.getCurrentUser());
    };

    window.addEventListener('walro_auth_changed', handleAuthChange);
    return () => window.removeEventListener('walro_auth_changed', handleAuthChange);
  }, []);

  const handleSelectPersona = (profile: UserProfile | null) => {
    WalroStore.setCurrentUser(profile);
    if (profile) {
      toast.success(`Switched active persona to ${profile.full_name} (${profile.role})`);
    } else {
      toast.info('Switched to Guest / Visitor mode (Signed Out)');
    }
    setIsOpen(false);
  };

  const openAuthModal = (mode: 'signin' | 'signup') => {
    setIsOpen(false);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('walro_open_auth', { detail: { mode } }));
    }
  };

  const getPersonaBadge = () => {
    if (!currentUser) {
      return {
        label: 'Guest Visitor',
        role: 'Signed Out',
        color: 'text-white/70',
        dotColor: 'bg-white/40',
        borderColor: 'border-white/10',
      };
    }
    if (currentUser.role === 'admin') {
      return {
        label: 'Admin',
        role: currentUser.full_name,
        color: 'text-amber-400',
        dotColor: 'bg-amber-400',
        borderColor: 'border-amber-500/30',
      };
    }
    if (currentUser.role === 'creator') {
      return {
        label: 'Creator',
        role: currentUser.full_name,
        color: 'text-brand-300',
        dotColor: 'bg-brand-400',
        borderColor: 'border-brand-500/30',
      };
    }
    return {
      label: 'Collector',
      role: currentUser.full_name,
      color: 'text-emerald-300',
      dotColor: 'bg-emerald-400',
      borderColor: 'border-emerald-500/30',
    };
  };

  const badge = getPersonaBadge();

  return (
    <aside aria-label="Demo Persona Switcher" className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {/* Expanded Popover Panel */}
      {isOpen && (
        <div className="mb-3 w-80 rounded-2xl bg-[#0F1117]/95 backdrop-blur-2xl border border-white/[0.15] p-3 shadow-2xl shadow-black/80 animate-slide-up">
          <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-white/[0.08] px-1">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Persona Switcher
              </span>
            </div>
            <span className="text-[10px] text-white/40 font-mono">WALRO 2.0</span>
          </div>

          <p className="text-[11px] text-white/50 px-1 mb-2">
            Instantly switch personas to test buyer, creator, and administrator journeys:
          </p>

          <div className="space-y-1.5">
            {/* 1. Guest / Visitor */}
            <button
              onClick={() => handleSelectPersona(null)}
              className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-all ${
                currentUser === null
                  ? 'bg-white/10 text-white font-bold border border-white/20'
                  : 'hover:bg-white/5 text-white/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/60">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div>
                  <p className="font-semibold text-white">Guest / Visitor</p>
                  <p className="text-[10px] text-white/40">Signed out • Catalog discovery</p>
                </div>
              </div>
              {currentUser === null && <Check className="w-4 h-4 text-brand-400" />}
            </button>

            {/* 2. Registered Personas */}
            {INITIAL_USER_PROFILES.map((profile) => {
              const isActive = currentUser?.id === profile.id;
              const isCreator = profile.role === 'creator';
              const isAdmin = profile.role === 'admin';

              return (
                <button
                  key={profile.id}
                  onClick={() => handleSelectPersona(profile)}
                  className={`w-full text-left p-2 rounded-xl text-xs flex items-center justify-between transition-all ${
                    isActive
                      ? 'bg-brand-500/15 text-white font-bold border border-brand-500/30'
                      : 'hover:bg-white/5 text-white/70 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={profile.avatar_url}
                      alt={profile.full_name}
                      className="w-7 h-7 rounded-lg object-cover ring-1 ring-white/10"
                    />
                    <div>
                      <p className="font-semibold text-white flex items-center gap-1.5">
                        {profile.full_name}
                        {isAdmin && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 font-bold">
                            ADMIN
                          </span>
                        )}
                        {isCreator && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-brand-500/20 text-brand-300 font-bold">
                            CREATOR
                          </span>
                        )}
                      </p>
                      <p className="text-[10px] text-white/40">
                        {isAdmin
                          ? 'Platform oversight & moderation'
                          : isCreator
                          ? '₹5,890 balance • 4K uploads'
                          : '4K Collector • Purchased library'}
                      </p>
                    </div>
                  </div>
                  {isActive && <Check className="w-4 h-4 text-brand-400" />}
                </button>
              );
            })}
          </div>

          {/* Quick Action Footer */}
          <div className="mt-3 pt-2.5 border-t border-white/[0.08] grid grid-cols-2 gap-2">
            <button
              onClick={() => openAuthModal('signin')}
              className="py-1.5 px-2.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-white text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <LogIn className="w-3 h-3 text-brand-400" />
              Sign In Modal
            </button>
            <button
              onClick={() => openAuthModal('signup')}
              className="py-1.5 px-2.5 rounded-lg bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors border border-brand-500/30"
            >
              <UserPlus className="w-3 h-3 text-brand-300" />
              Sign Up Modal
            </button>
          </div>
        </div>
      )}

      {/* Trigger Floating Pill Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`group flex items-center gap-2.5 pl-3 pr-2.5 py-2 rounded-full bg-[#0F1117]/90 hover:bg-[#161922] backdrop-blur-xl border ${badge.borderColor} shadow-2xl hover:shadow-brand-500/20 transition-all duration-300 hover:scale-105 active:scale-95`}
        title="Switch persona or sign in"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span
            className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${badge.dotColor}`}
          />
          <span
            className={`relative inline-flex rounded-full h-2.5 w-2.5 ${badge.dotColor}`}
          />
        </span>

        <div className="flex items-center gap-1.5 text-xs font-semibold">
          <span className="text-white/50 text-[11px]">Role:</span>
          <span className={badge.color}>{badge.label}</span>
        </div>

        <div className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-white/60 group-hover:text-white transition-colors">
          {isOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
        </div>
      </button>
    </aside>
  );
}
