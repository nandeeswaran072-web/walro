'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Compass,
  Grid,
  Sparkles,
  Bookmark,
  User,
  ShieldCheck,
  Search,
  Menu,
  X,
  Upload,
  ChevronDown,
  Check,
  ArrowRight,
} from 'lucide-react';
import { WalroStore } from '@/lib/store';
import { UserProfile } from '@/lib/types';
import { INITIAL_USER_PROFILES } from '@/lib/mockData';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesCount, setFavoritesCount] = useState(0);

  const refreshUserData = () => {
    const user = WalroStore.getCurrentUser();
    setCurrentUser(user);
    const favs = WalroStore.getFavorites(user?.id);
    setFavoritesCount(favs.length);
  };

  useEffect(() => {
    refreshUserData();

    const handleAuthChange = () => refreshUserData();
    const handleFavChange = () => {
      const user = WalroStore.getCurrentUser();
      const favs = WalroStore.getFavorites(user?.id);
      setFavoritesCount(favs.length);
    };

    window.addEventListener('walro_auth_changed', handleAuthChange);
    window.addEventListener('walro_favorites_changed', handleFavChange);

    return () => {
      window.removeEventListener('walro_auth_changed', handleAuthChange);
      window.removeEventListener('walro_favorites_changed', handleFavChange);
    };
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/explore?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSwitchUser = (profile: UserProfile | null) => {
    WalroStore.setCurrentUser(profile);
    setIsUserMenuOpen(false);
    refreshUserData();
  };

  const isLinkActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#08090B]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Identity */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-accent-violet to-brand-400 p-[1px] shadow-lg shadow-brand-500/20 group-hover:scale-105 transition-transform duration-300">
              <div className="w-full h-full bg-[#08090B] rounded-[11px] flex items-center justify-center">
                <span className="font-extrabold text-xl text-white tracking-tighter">W</span>
              </div>
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                WALRO
                <span className="text-[10px] font-semibold tracking-wider px-1.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  2.0
                </span>
              </span>
              <span className="text-[10px] text-white/50 tracking-widest uppercase font-medium">
                Art & Discovery
              </span>
            </div>
          </Link>

          {/* Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              href="/"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                isLinkActive('/')
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Compass className="w-4 h-4 text-brand-400" />
              Discover
            </Link>
            <Link
              href="/explore"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                isLinkActive('/explore')
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Grid className="w-4 h-4 text-accent-purple" />
              Explore
            </Link>
            <Link
              href="/creator"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                isLinkActive('/creator')
                  ? 'bg-white/10 text-white shadow-sm'
                  : 'text-white/70 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              Creator Space
            </Link>
          </nav>
        </div>

        {/* Global Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden lg:flex items-center flex-1 max-w-sm relative"
        >
          <Search className="w-4 h-4 text-white/40 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search 4K, AMOLED, Cyberpunk, Nature..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-full bg-white/[0.06] border border-white/[0.08] text-white placeholder-white/40 focus:outline-none focus:border-brand-500/50 focus:bg-white/[0.08] transition-all"
          />
        </form>

        {/* Action Controls & Profile Menu */}
        <div className="flex items-center gap-3">
          {/* Library Link with counter */}
          <Link
            href="/library"
            className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 border ${
              isLinkActive('/library')
                ? 'bg-white/10 border-white/20 text-white'
                : 'border-white/[0.08] bg-white/[0.04] text-white/80 hover:text-white hover:border-white/20'
            }`}
          >
            <Bookmark className="w-4 h-4 text-accent-violet" />
            <span className="hidden sm:inline">My Library</span>
            {favoritesCount > 0 && (
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-brand-500 text-white">
                {favoritesCount}
              </span>
            )}
          </Link>

          {/* Upload / Studio button for creators */}
          {currentUser?.role === 'creator' && (
            <Link
              href="/creator/upload"
              className="hidden sm:flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/20 transition-all hover:scale-102"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload 4K
            </Link>
          )}

          {/* Admin link */}
          {currentUser?.role === 'admin' && (
            <Link
              href="/admin"
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                isLinkActive('/admin')
                  ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                  : 'bg-white/[0.04] border-white/[0.08] text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/30'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden md:inline">Admin</span>
            </Link>
          )}

          {/* User Account / Role Switcher Popover */}
          <div className="relative">
            <button
              onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl border border-white/[0.08] hover:border-white/20 bg-white/[0.03] hover:bg-white/[0.07] transition-all"
            >
              {currentUser?.avatar_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentUser.avatar_url}
                  alt={currentUser.full_name}
                  className="w-8 h-8 rounded-lg object-cover ring-1 ring-white/20"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-white/70">
                  <User className="w-4 h-4" />
                </div>
              )}
              <div className="hidden xl:flex flex-col text-left">
                <span className="text-xs font-medium text-white truncate max-w-[90px]">
                  {currentUser?.full_name || 'Guest'}
                </span>
                <span className="text-[10px] text-brand-300 capitalize">
                  {currentUser?.role || 'Visitor'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-white/40 mr-1" />
            </button>

            {isUserMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#0F1117] border border-white/[0.12] p-2 shadow-2xl z-50 animate-scale-in">
                <div className="px-3 py-2.5 border-b border-white/[0.08]">
                  <p className="text-xs text-white/50 uppercase tracking-wider font-semibold">
                    Current Persona
                  </p>
                  <p className="text-sm font-bold text-white mt-0.5">
                    {currentUser?.full_name || 'Guest Visitor'}
                  </p>
                  <p className="text-xs text-brand-400 font-mono mt-0.5">
                    {currentUser?.email || 'unauthenticated@walro'}
                  </p>
                </div>

                <div className="py-2">
                  <p className="px-3 py-1 text-[10px] text-white/40 uppercase tracking-wider font-semibold">
                    Switch Test Account
                  </p>
                  {INITIAL_USER_PROFILES.map((profile) => (
                    <button
                      key={profile.id}
                      onClick={() => handleSwitchUser(profile)}
                      className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors ${
                        currentUser?.id === profile.id
                          ? 'bg-brand-500/15 text-brand-300 font-semibold'
                          : 'text-white/80 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-medium">{profile.full_name}</span>
                        <span className="text-[10px] text-white/40 capitalize">
                          {profile.role} • {profile.email}
                        </span>
                      </div>
                      {currentUser?.id === profile.id && (
                        <Check className="w-4 h-4 text-brand-400" />
                      )}
                    </button>
                  ))}
                  <button
                    onClick={() => handleSwitchUser(null)}
                    className="w-full text-left px-3 py-1.5 rounded-xl text-xs text-rose-400/80 hover:bg-rose-500/10 transition-colors mt-1"
                  >
                    Clear Persona (Guest Mode)
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile menu hamburger */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-white/70 hover:text-white"
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-white/[0.08] bg-[#08090B] px-4 py-6 space-y-4 animate-fade-in">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search wallpapers..."
              className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl bg-white/[0.06] border border-white/[0.08] text-white"
            />
          </form>

          <div className="flex flex-col gap-2">
            <Link
              href="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white hover:bg-white/5"
            >
              <Compass className="w-5 h-5 text-brand-400" />
              Discover
            </Link>
            <Link
              href="/explore"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white hover:bg-white/5"
            >
              <Grid className="w-5 h-5 text-accent-purple" />
              Explore Artworks
            </Link>
            <Link
              href="/creator"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white hover:bg-white/5"
            >
              <Sparkles className="w-5 h-5 text-amber-400" />
              Creator Space (85% Royalty)
            </Link>
            <Link
              href="/library"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-white hover:bg-white/5"
            >
              <Bookmark className="w-5 h-5 text-accent-violet" />
              My Purchases & Favorites
            </Link>
            {currentUser?.role === 'admin' && (
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400 hover:bg-white/5"
              >
                <ShieldCheck className="w-5 h-5" />
                Administration Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
