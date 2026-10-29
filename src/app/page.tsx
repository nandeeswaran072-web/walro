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
} from 'lucide-react';
import { Wallpaper, Category, Creator } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise } from '@/lib/currency';
import { WallpaperGrid } from '@/components/WallpaperGrid';
import { CheckoutModal } from '@/components/CheckoutModal';
import { CreatorFeeModal } from '@/components/CreatorFeeModal';

export default function DiscoverPage() {
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [featuredWallpaper, setFeaturedWallpaper] = useState<Wallpaper | null>(null);
  const [selectedWallpaperForCheckout, setSelectedWallpaperForCheckout] = useState<Wallpaper | null>(null);
  const [isCreatorModalOpen, setIsCreatorModalOpen] = useState(false);

  const loadData = () => {
    const allWps = WalroStore.getWallpapers();
    const allCats = WalroStore.getCategories();
    const allCreators = WalroStore.getCreators();

    setWallpapers(allWps);
    setCategories(allCats);
    setCreators(allCreators);

    const featured = allWps.find((w) => w.is_featured) || allWps[0];
    setFeaturedWallpaper(featured);
  };

  useEffect(() => {
    loadData();

    const handleCatalogChange = () => loadData();
    window.addEventListener('walro_catalog_changed', handleCatalogChange);
    return () => window.removeEventListener('walro_catalog_changed', handleCatalogChange);
  }, []);

  const trendingWallpapers = wallpapers.filter((w) => w.is_trending).slice(0, 8);
  const freeWallpapers = wallpapers.filter((w) => !w.is_premium).slice(0, 6);
  const premiumWallpapers = wallpapers.filter((w) => w.is_premium).slice(0, 8);
  const visibleCategories = categories.slice(0, 12);

  return (
    <div className="min-h-screen pb-20">
      {/* 1. Immersive Editorial Hero Spotlight */}
      {featuredWallpaper && (
        <section className="relative w-full border-b border-white/[0.08] overflow-hidden bg-[#0A0C10]">
          {/* Ambient blurred backdrop lighting from wallpaper colors */}
          <div
            className="absolute inset-0 opacity-20 filter blur-3xl pointer-events-none scale-125 transition-all duration-1000"
            style={{
              backgroundImage: `url(${featuredWallpaper.preview_url})`,
              backgroundPosition: 'center',
              backgroundSize: 'cover',
            }}
          />

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
              {/* Hero Copy */}
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-500/15 border border-brand-500/30 text-brand-300 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-brand-400" />
                  <span>Curated Spotlight • 4K UHD Original</span>
                </div>

                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white tracking-tight leading-[1.08]">
                  Digital art for <br />
                  <span className="bg-gradient-to-r from-white via-white/90 to-brand-400 bg-clip-text text-transparent">
                    exceptional screens.
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-white/60 leading-relaxed max-w-xl font-normal">
                  Discover, collect, and purchase high-resolution 4K & AMOLED wallpapers from an independent community of creators. Individual ownership with zero recurring subscriptions.
                </p>

                {/* Creator Attribution Pill */}
                <div className="flex items-center gap-3 pt-2">
                  {featuredWallpaper.creator?.avatar_url && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={featuredWallpaper.creator.avatar_url}
                      alt={featuredWallpaper.creator.display_name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-brand-500/40"
                    />
                  )}
                  <div>
                    <p className="text-xs text-white/40 uppercase tracking-wider font-semibold">
                      Featured Artwork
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
                <div className="flex flex-wrap items-center gap-4 pt-4">
                  <Link
                    href={`/wallpaper/${featuredWallpaper.id}`}
                    className="px-6 py-3.5 rounded-2xl bg-white text-black font-bold text-sm hover:bg-white/90 shadow-2xl transition-all hover:scale-102 flex items-center gap-2"
                  >
                    <span>View Wallpaper Studio</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  {featuredWallpaper.is_premium ? (
                    <button
                      onClick={() => setSelectedWallpaperForCheckout(featuredWallpaper)}
                      className="px-6 py-3.5 rounded-2xl bg-brand-500/20 border border-brand-500/40 text-brand-300 font-bold text-sm hover:bg-brand-500/30 shadow-lg shadow-brand-500/10 transition-all flex items-center gap-2"
                    >
                      <Lock className="w-4 h-4 text-brand-400" />
                      <span>Unlock for {formatPaise(featuredWallpaper.price_paise)}</span>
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
                  <div>
                    <span className="text-2xl font-black text-white">85%</span>
                    <p className="text-xs text-white/50 mt-0.5">Creator Payout</p>
                  </div>
                  <div>
                    <span className="text-2xl font-black text-white">4K UHD</span>
                    <p className="text-xs text-white/50 mt-0.5">Native Resolution</p>
                  </div>
                  <div>
                    <span className="text-2xl font-black text-white">0%</span>
                    <p className="text-xs text-white/50 mt-0.5">Mandatory Sub</p>
                  </div>
                </div>
              </div>

              {/* Hero Image Showcase Card */}
              <div className="lg:col-span-5 flex justify-center lg:justify-end">
                <div className="relative group max-w-xs sm:max-w-sm w-full">
                  <div className="absolute -inset-1.5 bg-gradient-to-r from-brand-500 to-accent-violet rounded-3xl blur-xl opacity-30 group-hover:opacity-60 transition duration-1000 group-hover:duration-200" />
                  <div className="relative aspect-[9/16] rounded-2xl overflow-hidden bg-[#111319] border border-white/20 shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={featuredWallpaper.preview_url}
                      alt={featuredWallpaper.title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />

                    {/* Overlay badge */}
                    <div className="absolute bottom-4 inset-x-4 p-4 rounded-xl bg-black/60 backdrop-blur-xl border border-white/10 flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">{featuredWallpaper.title}</p>
                        <p className="text-[10px] text-white/50">
                          {featuredWallpaper.width}x{featuredWallpaper.height} •{' '}
                          {featuredWallpaper.category?.name}
                        </p>
                      </div>
                      <span className="text-xs font-bold text-brand-300">
                        {formatPaise(featuredWallpaper.price_paise)}
                      </span>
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
          {visibleCategories.slice(0, 4).map((cat) => (
            <Link
              key={cat.id}
              href={`/explore?category=${cat.slug}`}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden border border-white/[0.08] hover:border-white/30 transition-all shadow-lg hover:shadow-2xl"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image_url}
                alt={cat.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <span className="text-[10px] font-mono text-brand-300 uppercase tracking-wider block">
                  Theme Series
                </span>
                <h3 className="text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                  {cat.name}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Trending Artwork Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold tracking-widest text-amber-400 uppercase mb-1">
              <Flame className="w-4 h-4" />
              Trending Right Now
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Most collected this week.
            </h2>
          </div>
          <Link
            href="/explore?sort=trending"
            className="text-xs font-semibold text-white/70 hover:text-white flex items-center gap-1.5 group"
          >
            <span>View Trending Gallery</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <WallpaperGrid
          wallpapers={trendingWallpapers}
          onQuickUnlock={(wp) => setSelectedWallpaperForCheckout(wp)}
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

      {/* 5. Creator Invitation Banner (Keep 85% with ₹30 Fee) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="relative rounded-3xl overflow-hidden border border-brand-500/30 bg-gradient-to-r from-brand-950 via-[#0E1017] to-purple-950 p-8 sm:p-12 shadow-2xl">
          <div className="max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-[11px] font-bold uppercase tracking-wider">
              Creator Commerce Platform
            </span>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              Publish your artwork. <br />
              Keep 85% of every single sale.
            </h2>
            <p className="text-sm text-white/70 leading-relaxed font-normal">
              No subscription traps, no gatekept approvals. Pay a one-time ₹30 setup fee, upload 4K originals, set individual prices (₹10 - ₹100), and request payouts to UPI or Bank Transfer once you reach ₹200.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <button
                onClick={() => setIsCreatorModalOpen(true)}
                className="px-6 py-3 rounded-xl bg-white text-black font-bold text-xs hover:bg-white/90 shadow-xl transition-all hover:scale-102 flex items-center gap-2"
              >
                <span>Become a Creator (₹30 Once)</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                href="/creator"
                className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs border border-white/10 transition-colors"
              >
                Learn About Creator Studio
              </Link>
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
              className="p-5 rounded-2xl bg-[#0E1016] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={creator.avatar_url}
                    alt={creator.display_name}
                    className="w-12 h-12 rounded-xl object-cover ring-1 ring-brand-500/30"
                  />
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      {creator.display_name}
                      {creator.is_verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-brand-400 fill-brand-400/20" />
                      )}
                    </h4>
                    <p className="text-[11px] text-white/50">{creator.total_wallpapers} Artworks</p>
                  </div>
                </div>
                <p className="text-xs text-white/60 mt-3 line-clamp-2 leading-relaxed">
                  {creator.bio}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
                <span className="text-white/40">Total Downloads</span>
                <span className="font-semibold text-white">
                  {creator.total_downloads.toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Category Discovery Carousel / Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-white/[0.06]">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold tracking-widest text-brand-400 uppercase">
              16 Curated Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              Explore by visual aesthetic.
            </h2>
          </div>
          <Link
            href="/explore"
            className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center gap-1.5"
          >
            <span>View All 16 Categories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/explore?category=${cat.slug}`}
              className="group p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-brand-500/30 transition-all text-center flex flex-col items-center gap-2"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image_url}
                alt={cat.name}
                className="w-12 h-12 rounded-lg object-cover ring-1 ring-white/10 group-hover:scale-105 transition-transform"
              />
              <span className="text-xs font-semibold text-white/80 group-hover:text-white truncate max-w-full">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Modals */}
      {selectedWallpaperForCheckout && (
        <CheckoutModal
          wallpaper={selectedWallpaperForCheckout}
          isOpen={Boolean(selectedWallpaperForCheckout)}
          onClose={() => setSelectedWallpaperForCheckout(null)}
          onSuccess={() => {
            setSelectedWallpaperForCheckout(null);
            loadData();
          }}
        />
      )}

      {isCreatorModalOpen && (
        <CreatorFeeModal
          isOpen={isCreatorModalOpen}
          onClose={() => setIsCreatorModalOpen(false)}
          onSuccess={() => {
            setIsCreatorModalOpen(false);
            loadData();
          }}
        />
      )}
    </div>
  );
}
