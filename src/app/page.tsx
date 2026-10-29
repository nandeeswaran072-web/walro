'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  ArrowRight,
  Download,
  Flame,
  Grid,
  ShieldCheck,
  CheckCircle2,
  TrendingUp,
  Lock,
  Layers,
  Award,
  Zap,
  UserPlus,
  LogIn,
  Sliders,
  ChevronRight,
  Eye,
  Heart,
} from 'lucide-react';
import { Wallpaper, Category, Creator, UserProfile } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, calculateRevenueSplit } from '@/lib/currency';
import { WallpaperGrid } from '@/components/WallpaperGrid';
import { CheckoutModal } from '@/components/CheckoutModal';
import { CreatorFeeModal } from '@/components/CreatorFeeModal';
import { AuthModal } from '@/components/AuthModal';

export default function DiscoverPage() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [featuredIndex, setFeaturedIndex] = useState(0);
  const [selectedWallpaperForCheckout, setSelectedWallpaperForCheckout] = useState<Wallpaper | null>(null);
  const [isCreatorModalOpen, setIsCreatorModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signup');
  const [trendingTab, setTrendingTab] = useState<'all' | 'amoled' | 'cyberpunk' | 'nature'>('all');

  // Creator Calculator state
  const [calcCopies, setCalcCopies] = useState(50);
  const [calcPrice, setCalcPrice] = useState(49); // ₹49

  const loadData = () => {
    const allWps = WalroStore.getWallpapers();
    const allCats = WalroStore.getCategories();
    const allCreators = WalroStore.getCreators();
    const user = WalroStore.getCurrentUser();

    setWallpapers(allWps);
    setCategories(allCats);
    setCreators(allCreators);
    setCurrentUser(user);
  };

  useEffect(() => {
    loadData();

    const handleCatalogChange = () => loadData();
    const handleAuthChange = () => {
      setCurrentUser(WalroStore.getCurrentUser());
    };

    window.addEventListener('walro_catalog_changed', handleCatalogChange);
    window.addEventListener('walro_auth_changed', handleAuthChange);

    return () => {
      window.removeEventListener('walro_catalog_changed', handleCatalogChange);
      window.removeEventListener('walro_auth_changed', handleAuthChange);
    };
  }, []);

  const openAuth = (mode: 'signin' | 'signup') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };

  const featuredPool = wallpapers.filter((w) => w.is_featured).length > 0
    ? wallpapers.filter((w) => w.is_featured)
    : wallpapers.slice(0, 3);

  const featuredWallpaper = featuredPool[featuredIndex % featuredPool.length] || wallpapers[0];
  const sideWallpaper1 = featuredPool[(featuredIndex + 1) % featuredPool.length] || wallpapers[1] || wallpapers[0];
  const sideWallpaper2 = featuredPool[(featuredIndex + 2) % featuredPool.length] || wallpapers[2] || wallpapers[0];

  const filteredTrending = wallpapers
    .filter((w) => {
      if (trendingTab === 'all') return w.is_trending;
      if (trendingTab === 'amoled') return w.category_id === 'cat-amoled';
      if (trendingTab === 'cyberpunk') return w.category_id === 'cat-cyberpunk';
      if (trendingTab === 'nature') return w.category_id === 'cat-nature';
      return w.is_trending;
    })
    .slice(0, 8);

  const freeWallpapers = wallpapers.filter((w) => !w.is_premium).slice(0, 6);
  const visibleCategories = categories.slice(0, 8);

  // Calculator Math: 85% in integer paise
  const totalGrossPaise = calcCopies * (calcPrice * 100);
  const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(totalGrossPaise);

  return (
    <div className="min-h-screen pb-24 overflow-hidden">
      {/* 1. Immersive Editorial Hero Spotlight */}
      {featuredWallpaper && (
        <section className="relative w-full border-b border-white/[0.08] overflow-hidden bg-[#07080B] pt-8 pb-16 sm:pb-24">
          {/* Animated Ambient Backdrop Mesh */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div
              className="absolute -top-32 left-1/4 w-[600px] h-[600px] rounded-full opacity-20 filter blur-[100px] animate-pulse-glow"
              style={{
                background: 'radial-gradient(circle, #6C7BFF 0%, #8B5CF6 50%, transparent 70%)',
              }}
            />
            <div
              className="absolute top-1/3 -right-20 w-[500px] h-[500px] rounded-full opacity-15 filter blur-[110px] animate-float-slow"
              style={{
                background: 'radial-gradient(circle, #10B981 0%, #06B6D4 50%, transparent 70%)',
              }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Live Activity Telemetry Ticker */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8 pb-4 border-b border-white/[0.06]">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span className="text-[11px] font-semibold text-white/80">
                  <strong className="text-white">142 Collectors</strong> exploring wallpapers now
                </span>
              </div>

              {/* Guest Sign In Callout Bar (Only shown to unauthenticated visitors) */}
              {!currentUser ? (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-white/60 hidden sm:inline">New to WALRO?</span>
                  <button
                    onClick={() => openAuth('signup')}
                    className="font-bold text-brand-300 hover:text-white transition-colors underline underline-offset-4"
                  >
                    Create Free Account
                  </button>
                  <span className="text-white/30">•</span>
                  <button
                    onClick={() => openAuth('signin')}
                    className="text-white/80 hover:text-white font-medium transition-colors"
                  >
                    Sign In
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-white/40">Signed in as</span>
                  <span className="font-semibold text-brand-300">{currentUser.full_name}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-white font-mono uppercase">
                    {currentUser.role}
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Left Column: Hero Copy & CTA */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-semibold backdrop-blur-md">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
                  <span>Curated Spotlight • 4K UHD Original Master</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.06]">
                  Digital art for <br />
                  <span className="bg-gradient-to-r from-white via-brand-200 to-accent-violet bg-clip-text text-transparent shimmer-text">
                    exceptional screens.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-white/70 leading-relaxed max-w-xl font-normal">
                  Discover, collect, and purchase high-resolution 4K & OLED wallpapers from an independent community of visual artists. Individual ownership with zero recurring subscriptions.
                </p>

                {/* Creator Attribution Pill */}
                <div className="flex items-center gap-3 pt-2">
                  {featuredWallpaper.creator?.avatar_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={featuredWallpaper.creator.avatar_url}
                      alt={featuredWallpaper.creator.display_name}
                      className="w-11 h-11 rounded-xl object-cover ring-2 ring-brand-500/40 shadow-lg"
                    />
                  )}
                  <div>
                    <p className="text-[10px] text-white/40 uppercase tracking-widest font-bold">
                      Curated Masterpiece
                    </p>
                    <p className="text-sm font-bold text-white flex items-center gap-1.5">
                      {featuredWallpaper.title}
                      <span className="text-xs font-normal text-white/50">
                        by {featuredWallpaper.creator?.display_name}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="flex flex-wrap items-center gap-3.5 pt-4">
                  <Link
                    href={`/wallpaper/${featuredWallpaper.id}`}
                    className="px-6 py-3.5 rounded-2xl bg-white text-black font-bold text-sm hover:bg-white/90 shadow-2xl transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2 group"
                  >
                    <span>View Wallpaper Studio</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>

                  {featuredWallpaper.is_premium ? (
                    <button
                      onClick={() => {
                        if (!currentUser) {
                          openAuth('signin');
                        } else {
                          setSelectedWallpaperForCheckout(featuredWallpaper);
                        }
                      }}
                      className="px-6 py-3.5 rounded-2xl bg-brand-500/20 border border-brand-500/40 hover:border-brand-400 text-brand-300 font-bold text-sm hover:bg-brand-500/30 shadow-lg shadow-brand-500/10 transition-all duration-300 hover:scale-105 active:scale-95 flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-brand-400" />
                      <span>Unlock 4K Original • {formatPaise(featuredWallpaper.price_paise)}</span>
                    </button>
                  ) : (
                    <Link
                      href={`/wallpaper/${featuredWallpaper.id}`}
                      className="px-6 py-3.5 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-sm hover:bg-emerald-500/30 flex items-center gap-2"
                    >
                      <Download className="w-4 h-4 text-emerald-400" />
                      <span>Download Free (4K)</span>
                    </Link>
                  )}
                </div>

                {/* Metrics Banner */}
                <div className="pt-6 border-t border-white/[0.08] grid grid-cols-3 gap-6 max-w-md">
                  <div className="space-y-0.5">
                    <span className="text-2xl font-black text-white">85%</span>
                    <p className="text-xs text-white/50">Direct Creator Share</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-2xl font-black text-white">4K UHD</span>
                    <p className="text-xs text-white/50">Native Resolution</p>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-2xl font-black text-white">0%</span>
                    <p className="text-xs text-white/50">Mandatory Sub</p>
                  </div>
                </div>
              </div>

              {/* Right Column: 3D Floating Perspective Deck */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end relative">
                <div className="relative w-full max-w-sm sm:max-w-md h-[460px] sm:h-[500px] flex items-center justify-center">
                  {/* Glowing backlight aura */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-brand-600/30 to-accent-purple/30 rounded-full filter blur-3xl opacity-60 animate-pulse-glow" />

                  {/* Card 2: Floating Behind Right (Tilted) */}
                  <div
                    onClick={() => setFeaturedIndex((prev) => prev + 1)}
                    className="absolute right-0 top-6 w-52 sm:w-60 aspect-[9/16] rounded-2xl overflow-hidden bg-[#111319] border border-white/20 shadow-2xl opacity-60 hover:opacity-100 transition-all duration-500 cursor-pointer animate-float-reverse hover:scale-105"
                    style={{ transform: 'rotate(8deg) translateZ(-40px)' }}
                    title="Click to spotlight this artwork"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sideWallpaper1.preview_url}
                      alt={sideWallpaper1.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40" />
                  </div>

                  {/* Card 3: Floating Behind Left (Tilted) */}
                  <div
                    onClick={() => setFeaturedIndex((prev) => prev + 2)}
                    className="absolute left-0 bottom-6 w-48 sm:w-56 aspect-[9/16] rounded-2xl overflow-hidden bg-[#111319] border border-white/20 shadow-2xl opacity-50 hover:opacity-100 transition-all duration-500 cursor-pointer animate-float-slow hover:scale-105"
                    style={{ transform: 'rotate(-10deg) translateZ(-60px)' }}
                    title="Click to spotlight this artwork"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sideWallpaper2.preview_url}
                      alt={sideWallpaper2.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40" />
                  </div>

                  {/* Card 1: Foreground Active Showcase Card */}
                  <div className="relative z-20 w-64 sm:w-72 aspect-[9/16] rounded-3xl overflow-hidden bg-[#111319] border-2 border-white/30 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] animate-float-tilt group">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredWallpaper.preview_url}
                      alt={featuredWallpaper.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Overlay badge with glass blur */}
                    <div className="absolute bottom-4 inset-x-4 p-3.5 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/15 flex items-center justify-between shadow-2xl">
                      <div>
                        <p className="text-xs font-bold text-white truncate max-w-[140px]">
                          {featuredWallpaper.title}
                        </p>
                        <p className="text-[10px] text-white/50">
                          {featuredWallpaper.width}x{featuredWallpaper.height} • 4K
                        </p>
                      </div>
                      <span className="text-xs font-extrabold text-brand-300 bg-brand-500/20 px-2.5 py-1 rounded-lg border border-brand-500/30">
                        {formatPaise(featuredWallpaper.price_paise)}
                      </span>
                    </div>

                    {/* Interactive Switcher Dots */}
                    <div className="absolute top-4 inset-x-4 flex items-center justify-between pointer-events-none">
                      <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-widest bg-black/60 text-white/80 border border-white/10 backdrop-blur-md">
                        Spotlight {featuredIndex + 1}/{featuredPool.length}
                      </span>
                      <div className="pointer-events-auto flex items-center gap-1.5 bg-black/60 p-1.5 rounded-full border border-white/10 backdrop-blur-md">
                        {featuredPool.map((_, idx) => (
                          <button
                            key={idx}
                            onClick={() => setFeaturedIndex(idx)}
                            className={`w-2 h-2 rounded-full transition-all ${
                              idx === featuredIndex % featuredPool.length
                                ? 'w-4 bg-brand-400'
                                : 'bg-white/30 hover:bg-white/60'
                            }`}
                            title={`Switch to artwork ${idx + 1}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Curated Editorial Theme Collections */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold tracking-widest text-brand-400 uppercase">
              Curated Collections
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              Hand-picked artistic themes.
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-white/70 hover:text-white flex items-center gap-1.5 group"
          >
            <span>Browse all categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {visibleCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/explore?category=${cat.slug}`}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-brand-500/40 transition-all duration-300 shadow-lg hover:shadow-2xl hover:-translate-y-1"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image_url}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                <div>
                  <span className="text-[10px] font-mono text-brand-300 uppercase tracking-wider block">
                    Theme Series
                  </span>
                  <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                    {cat.name}
                  </h3>
                </div>
                <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/60 group-hover:text-white group-hover:bg-brand-500 transition-all">
                  <ChevronRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Artwork Showcase with Filter Tabs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-amber-400 uppercase mb-1">
              <Flame className="w-4 h-4 animate-bounce-subtle" />
              Trending Right Now
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Most collected this week.
            </h2>
          </div>

          {/* Dynamic Tab Filter */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.08]">
            {(
              [
                { id: 'all', label: 'All Trending' },
                { id: 'amoled', label: 'AMOLED' },
                { id: 'cyberpunk', label: 'Cyberpunk' },
                { id: 'nature', label: 'Nature' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setTrendingTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  trendingTab === tab.id
                    ? 'bg-brand-500 text-white shadow-md'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <WallpaperGrid
          wallpapers={filteredTrending}
          onQuickUnlock={(wp) => {
            if (!currentUser) {
              openAuth('signin');
            } else {
              setSelectedWallpaperForCheckout(wp);
            }
          }}
        />
      </section>

      {/* 4. Free Discoveries Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-emerald-400 uppercase mb-1">
              <Download className="w-4 h-4" />
              Zero Cost Discovery
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Free original 4K wallpapers.
            </h2>
            <p className="text-xs text-white/50 mt-1">
              Lossless downloads with verified personal usage license.
            </p>
          </div>
          <Link
            href="/explore?pricing=free"
            className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 group"
          >
            <span>Browse All Free Wallpapers</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <WallpaperGrid
          wallpapers={freeWallpapers}
          onQuickUnlock={(wp) => setSelectedWallpaperForCheckout(wp)}
        />
      </section>

      {/* 5. Interactive Creator Calculator Banner (85% Split) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative rounded-3xl overflow-hidden border border-brand-500/30 bg-gradient-to-r from-[#0C0E16] via-[#10131E] to-[#141224] p-8 sm:p-12 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-[11px] font-bold uppercase tracking-wider">
                Creator Commerce Platform
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                Publish your artwork. <br />
                Keep <span className="text-brand-300">85% of every sale</span>.
              </h2>
              <p className="text-sm text-white/70 leading-relaxed font-normal">
                No subscription traps, no gatekept approvals. Pay a one-time ₹30 setup fee, upload 4K originals, set individual prices (₹10 - ₹100), and receive automated payouts to UPI or Bank once you reach ₹200.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => setIsCreatorModalOpen(true)}
                  className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-violet hover:opacity-95 text-white font-bold text-xs shadow-xl shadow-brand-500/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-2 btn-glow"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Become a Creator (₹30 Once)</span>
                </button>
                <Link
                  href="/creator"
                  className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/10 transition-colors"
                >
                  Explore Creator Workspace
                </Link>
              </div>
            </div>

            {/* Live Royalty Calculator Widget */}
            <div className="lg:col-span-5 p-6 rounded-2xl bg-black/60 border border-white/10 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-brand-400" />
                  Royalty Calculator
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  85% Direct Split
                </span>
              </div>

              {/* Slider for Volume */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Estimated Purchases</span>
                  <span className="font-bold text-white">{calcCopies} downloads</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="500"
                  step="10"
                  value={calcCopies}
                  onChange={(e) => setCalcCopies(Number(e.target.value))}
                  className="w-full accent-brand-500 h-1.5 bg-white/10 rounded-lg cursor-pointer"
                />
              </div>

              {/* Price selector */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-white/60">Artwork Price</span>
                  <span className="font-bold text-brand-300">₹{calcPrice} per 4K copy</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[29, 49, 79, 99].map((p) => (
                    <button
                      key={p}
                      onClick={() => setCalcPrice(p)}
                      className={`py-1 rounded-lg text-xs font-semibold transition-all ${
                        calcPrice === p
                          ? 'bg-brand-500 text-white font-bold'
                          : 'bg-white/5 text-white/60 hover:text-white'
                      }`}
                    >
                      ₹{p}
                    </button>
                  ))}
                </div>
              </div>

              {/* Calculation Output */}
              <div className="pt-3 border-t border-white/[0.08] flex items-baseline justify-between">
                <div>
                  <span className="text-[10px] text-white/40 uppercase block font-semibold">
                    You Earn (Net Proceeds)
                  </span>
                  <span className="text-2xl font-black text-emerald-400">
                    {formatPaise(creatorSharePaise)}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-white/40 uppercase block">WALRO 15%</span>
                  <span className="text-xs text-white/60 font-mono">
                    {formatPaise(platformSharePaise)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Featured Creators Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06]">
        <div className="mb-8">
          <span className="text-xs font-bold tracking-widest text-brand-400 uppercase">
            Artist Spotlight
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
            Featured independent creators.
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {creators.map((creator) => (
            <div
              key={creator.id}
              className="p-5 rounded-2xl bg-[#0E1016] border border-white/[0.08] hover:border-brand-500/30 transition-all flex flex-col justify-between group hover:-translate-y-1"
            >
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={creator.avatar_url}
                    alt={creator.display_name}
                    className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/10 group-hover:ring-brand-500/50 transition-all"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors flex items-center gap-1.5">
                      {creator.display_name}
                      {creator.is_verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" />
                      )}
                    </h4>
                    <span className="text-[11px] text-white/40 font-mono">Verified Artist</span>
                  </div>
                </div>
                <p className="text-xs text-white/60 line-clamp-2">{creator.bio}</p>
              </div>

              <div className="pt-4 border-t border-white/[0.06] mt-4 flex items-center justify-between text-xs">
                <span className="text-white/40">{creator.total_wallpapers} artworks</span>
                <Link
                  href="/explore"
                  className="font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                >
                  <span>Explore</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Checkout Modal */}
      {selectedWallpaperForCheckout && (
        <CheckoutModal
          wallpaper={selectedWallpaperForCheckout}
          isOpen={!!selectedWallpaperForCheckout}
          onClose={() => setSelectedWallpaperForCheckout(null)}
          onSuccess={() => {
            loadData();
          }}
        />
      )}

      {/* Creator Fee Modal */}
      <CreatorFeeModal
        isOpen={isCreatorModalOpen}
        onClose={() => setIsCreatorModalOpen(false)}
        onSuccess={() => {
          loadData();
        }}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        initialMode={authModalMode}
        onClose={() => setIsAuthModalOpen(false)}
        onSuccess={() => {
          loadData();
        }}
      />
    </div>
  );
}
