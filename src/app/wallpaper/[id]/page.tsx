'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  Heart,
  Download,
  Lock,
  CheckCircle2,
  Maximize2,
  ShieldAlert,
  Share2,
  ArrowLeft,
  Sparkles,
  Info,
  Calendar,
  Layers,
  FileImage,
  Smartphone,
  Monitor,
  Tablet,
  Loader2,
  Clock,
  Copy,
  Palette,
  Camera,
  Flashlight,
  Wifi,
  Battery,
} from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, calculateRevenueSplit } from '@/lib/currency';
import { formatBytes, formatDate } from '@/lib/utils';
import { useToast } from '@/components/Toast';
import { CheckoutModal } from '@/components/CheckoutModal';
import { ReportModal } from '@/components/ReportModal';
import { FullscreenViewer } from '@/components/FullscreenViewer';
import { WallpaperGrid } from '@/components/WallpaperGrid';

export default function WallpaperDetailPage() {
  const params = useParams();
  const router = useRouter();
  const toast = useToast();
  const wallpaperId = params.id as string;

  const [wallpaper, setWallpaper] = useState<Wallpaper | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [relatedWallpapers, setRelatedWallpapers] = useState<Wallpaper[]>([]);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isOwned, setIsOwned] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStep, setDownloadStep] = useState('');
  const [previewDevice, setPreviewDevice] = useState<'phone' | 'desktop' | 'tablet'>('phone');
  const [showLockScreen, setShowLockScreen] = useState(false);
  const [userScreenRes, setUserScreenRes] = useState('1920 × 1080');
  const [currentTime, setCurrentTime] = useState('09:41');
  const [currentDate, setCurrentDate] = useState('Sunday, November 29');

  const getArtworkPalette = (wp: Wallpaper) => {
    if (wp.category_id === 'cat-amoled') return ['#000000', '#0D0E15', '#6C7BFF', '#8B5CF6', '#FFFFFF'];
    if (wp.category_id === 'cat-cyberpunk') return ['#0A0612', '#FF0055', '#00F0FF', '#FFE600', '#7928CA'];
    if (wp.category_id === 'cat-nature') return ['#0B130E', '#10B981', '#059669', '#34D399', '#A7F3D0'];
    if (wp.category_id === 'cat-space') return ['#050814', '#1E1B4B', '#6366F1', '#A855F7', '#E0E7FF'];
    if (wp.category_id === 'cat-anime') return ['#1A0B2E', '#F43F5E', '#FB7185', '#FBBF24', '#FDF2F8'];
    return ['#08090B', '#1E2330', '#6C7BFF', '#10B981', '#E5E7EB'];
  };

  const handleCopyColor = (hex: string) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(hex);
      toast.success(`Copied color ${hex} to clipboard! 🎨`);
    }
  };

  const loadData = () => {
    const wp = WalroStore.getWallpaperById(wallpaperId);
    if (!wp) {
      setIsLoading(false);
      return;
    }
    setWallpaper(wp);
    setIsLoading(false);

    const currentUser = WalroStore.getCurrentUser();
    setIsFavorited(WalroStore.getFavorites(currentUser?.id).includes(wp.id));

    if (wp.is_premium) {
      setIsOwned(WalroStore.hasPurchased(wp.id, currentUser?.id));
    }

    // Related wallpapers in same category excluding current
    const all = WalroStore.getWallpapers();
    const related = all
      .filter((w) => w.id !== wp.id && (w.category_id === wp.category_id || !wp.is_premium))
      .slice(0, 4);
    setRelatedWallpapers(related);
  };

  useEffect(() => {
    loadData();

    if (typeof window !== 'undefined') {
      setUserScreenRes(`${window.screen.width} × ${window.screen.height}`);
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }));
      setCurrentDate(now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }));
    }

    const handleFavChange = () => {
      const u = WalroStore.getCurrentUser();
      if (wallpaperId) {
        setIsFavorited(WalroStore.getFavorites(u?.id).includes(wallpaperId));
      }
    };

    const handlePurchaseChange = () => {
      const u = WalroStore.getCurrentUser();
      if (wallpaperId) {
        setIsOwned(WalroStore.hasPurchased(wallpaperId, u?.id));
      }
    };

    window.addEventListener('walro_favorites_changed', handleFavChange);
    window.addEventListener('walro_purchases_changed', handlePurchaseChange);

    return () => {
      window.removeEventListener('walro_favorites_changed', handleFavChange);
      window.removeEventListener('walro_purchases_changed', handlePurchaseChange);
    };
  }, [wallpaperId]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!wallpaper) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-2xl font-bold text-white">Artwork Not Found</h2>
        <p className="text-sm text-white/50">This wallpaper might have been removed or relocated.</p>
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Gallery
        </Link>
      </div>
    );
  }

  const isFree = !wallpaper.is_premium;
  const showWatermark = wallpaper.is_premium && !isOwned;
  const currentUser = WalroStore.getCurrentUser();

  const handleFavoriteToggle = () => {
    const added = WalroStore.toggleFavorite(wallpaper.id, currentUser?.id);
    setIsFavorited(added);
    toast.success(added ? 'Saved to your favorites' : 'Removed from favorites');
  };

  const handleDownload = () => {
    setIsDownloading(true);
    setDownloadStep('Authenticating 4K Vault Stream...');

    setTimeout(() => {
      setDownloadStep('Generating Lossless Signed Asset...');
      setTimeout(() => {
        // Record download event in store
        WalroStore.recordDownload(wallpaper.id, currentUser?.id, isFree);

        // Trigger browser file download using simulated 4K object url
        const link = document.createElement('a');
        link.href = wallpaper.preview_url;
        link.download = `${wallpaper.title.toLowerCase().replace(/\s+/g, '-')}-4k-walro.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        setDownloadStep('4K Original Streamed! 🚀');
        setTimeout(() => {
          setIsDownloading(false);
          setDownloadStep('');
          toast.success(`Download started: ${wallpaper.title} (4K Master)`);
          loadData();
        }, 500);
      }, 500);
    }, 400);
  };

  const handleShare = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.info('Direct link copied to clipboard!');
    }
  };

  const { creatorSharePaise } = calculateRevenueSplit(wallpaper.price_paise);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12">
      {/* Back navigation & Category breadcrumb */}
      <div className="flex items-center justify-between">
        <Link
          href="/explore"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore
        </Link>
        <div className="flex items-center gap-2">
          {wallpaper.category && (
            <Link
              href={`/explore?category=${wallpaper.category.slug}`}
              className="text-xs font-semibold px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-brand-300 hover:bg-white/[0.08] transition-all"
            >
              {wallpaper.category.name}
            </Link>
          )}
          <button
            onClick={handleShare}
            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white transition-colors"
            title="Share artwork"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Studio Presentation Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Artwork Canvas Container with Interactive Device Switcher */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Interactive Device Selector Bar */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/[0.08] mb-5">
            <button
              onClick={() => setPreviewDevice('phone')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                previewDevice === 'phone'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Phone (9:16)</span>
            </button>
            <button
              onClick={() => setPreviewDevice('desktop')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                previewDevice === 'desktop'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              <span>Desktop (16:10)</span>
            </button>
            <button
              onClick={() => setPreviewDevice('tablet')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                previewDevice === 'tablet'
                  ? 'bg-brand-500 text-white shadow-md'
                  : 'text-white/60 hover:text-white'
              }`}
            >
              <Tablet className="w-3.5 h-3.5" />
              <span>Tablet (4:3)</span>
            </button>

            <button
              onClick={() => setShowLockScreen(!showLockScreen)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                showLockScreen
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                  : 'bg-white/[0.04] text-white/60 hover:text-white border-white/[0.06]'
              }`}
              title="Toggle simulated lock screen clock"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Lock Screen Clock</span>
            </button>

            {/* DRM Anti-Screenshot Shield Trigger */}
            <button
              onClick={() => {
                if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
                  navigator.clipboard.writeText(
                    '🔒 WALRO 2.0 DRM: Screen capture is prohibited. Purchase to download 4K original.'
                  ).catch(() => {});
                }
                const evt = new KeyboardEvent('keyup', { key: 'PrintScreen', code: 'PrintScreen', bubbles: true });
                window.dispatchEvent(evt);
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
              title="Test DRM Screenshot Protection"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>DRM Anti-Capture Active</span>
            </button>
          </div>

          <div
            className={`relative w-full transition-all duration-500 overflow-hidden bg-[#0A0C10] shadow-2xl group ${
              previewDevice === 'phone'
                ? 'max-w-xs aspect-[9/16] rounded-[36px] border-[6px] border-[#181B24] ring-1 ring-white/10'
                : previewDevice === 'desktop'
                ? 'max-w-2xl aspect-[16/10] rounded-2xl border-[6px] border-[#181B24] ring-1 ring-white/10'
                : 'max-w-md aspect-[4/3] rounded-3xl border-[6px] border-[#181B24] ring-1 ring-white/10'
            }`}
          >
            {/* Phone Notch Mockup */}
            {previewDevice === 'phone' && (
              <div className="absolute top-2.5 inset-x-0 mx-auto w-24 h-4 bg-black rounded-full z-30 pointer-events-none" />
            )}

            {/* Realistic Lock Screen UI Overlay */}
            {showLockScreen && previewDevice === 'phone' && (
              <div className="absolute inset-0 z-20 flex flex-col justify-between p-5 pointer-events-none select-none text-white drop-shadow-lg animate-fade-in">
                {/* Status Bar */}
                <div className="flex justify-between items-center text-[11px] font-semibold tracking-tight pt-1 px-2">
                  <span>{currentTime}</span>
                  <div className="flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5" />
                    <Battery className="w-4 h-4" />
                  </div>
                </div>

                {/* Main Lock Screen Clock */}
                <div className="text-center pt-8 space-y-0.5">
                  <p className="text-[11px] font-medium text-white/90 uppercase tracking-widest">
                    {currentDate}
                  </p>
                  <h2 className="text-6xl font-light tracking-tighter text-white font-sans drop-shadow-md">
                    {currentTime}
                  </h2>
                </div>

                {/* Bottom Quick Action Icons */}
                <div className="flex justify-between items-center pb-3 px-3">
                  <div className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20">
                    <Flashlight className="w-4 h-4 text-white" />
                  </div>
                  <div className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center border border-white/20">
                    <Camera className="w-4 h-4 text-white" />
                  </div>
                </div>
              </div>
            )}

            {/* Main Preview Image with DRM Anti-Extraction Protection */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={wallpaper.preview_url}
              alt={wallpaper.title}
              onContextMenu={(e) => e.preventDefault()}
              draggable={false}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.02] drm-protected-img select-none pointer-events-none"
            />

            {/* Protective Watermark & DRM Overlay if Premium & Unowned */}
            {showWatermark && (
              <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 overflow-hidden select-none drm-watermark-overlay">
                {/* Full-canvas repeating diagonal watermark pattern to invalidate external captures */}
                <div 
                  className="absolute inset-0 opacity-[0.16] pointer-events-none rotate-[-25deg] scale-150 flex flex-col justify-center items-center gap-12 font-black tracking-widest text-white text-base sm:text-lg uppercase select-none"
                  style={{
                    backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,0.06) 35px, rgba(255,255,255,0.06) 70px)`,
                  }}
                >
                  <div className="flex gap-12 whitespace-nowrap">
                    <span>WALRO 4K PROTECTED</span>
                    <span>•</span>
                    <span>PREVIEW ONLY</span>
                    <span>•</span>
                    <span>WALRO 4K PROTECTED</span>
                  </div>
                  <div className="flex gap-12 whitespace-nowrap">
                    <span>UNLOCK ORIGINAL 4K</span>
                    <span>•</span>
                    <span>CREATOR ROYALTIES PROTECTED</span>
                    <span>•</span>
                    <span>WALRO</span>
                  </div>
                  <div className="flex gap-12 whitespace-nowrap">
                    <span>WALRO 4K PROTECTED</span>
                    <span>•</span>
                    <span>PREVIEW ONLY</span>
                    <span>•</span>
                    <span>WALRO 4K PROTECTED</span>
                  </div>
                </div>

                <div className="relative transform -rotate-6 opacity-40 text-center pt-20">
                  <span className="text-xl sm:text-2xl font-black text-white tracking-widest uppercase border-2 border-white/60 px-5 py-2 rounded-2xl backdrop-blur-md shadow-2xl">
                    🔒 WALRO 4K PREVIEW
                  </span>
                </div>
                <div className="relative p-3 rounded-xl bg-black/85 backdrop-blur-md border border-white/10 text-center shadow-2xl">
                  <p className="text-[11px] font-semibold text-white/90">
                    🔒 Lossless 4K Master Encrypted • Watermark Removed Immediately Upon Purchase
                  </p>
                </div>
              </div>
            )}

            {/* Floating Zoom & Favorite Action Pills */}
            <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
              <button
                onClick={() => setIsFullscreenOpen(true)}
                className="p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 shadow-lg transition-transform hover:scale-105"
                title="Fullscreen Lightbox"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleFavoriteToggle}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-transform hover:scale-105 shadow-lg ${
                  isFavorited
                    ? 'bg-rose-500 border-rose-400 text-white animate-heart-pop'
                    : 'bg-black/60 hover:bg-black/80 border-white/20 text-white'
                }`}
                title={isFavorited ? 'Remove Favorite' : 'Add to Favorites'}
              >
                <Heart className={`w-4 h-4 ${isFavorited ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
          <p className="text-[11px] text-white/40 mt-3 text-center">
            Tap device buttons above to preview framing across Phone, Laptop, and Tablet screens
          </p>
        </div>

        {/* Right Column: Studio Metadata, Pricing & Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Title & Creator */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              {isFree ? (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Free Artwork
                </span>
              ) : isOwned ? (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500 text-black flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Entitlement Active
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-brand-500/20 text-brand-300 border border-brand-500/30">
                  Premium Selection
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {wallpaper.title}
            </h1>

            <p className="text-xs sm:text-sm text-white/60 leading-relaxed">
              {wallpaper.description}
            </p>
          </div>

          {/* Pricing & Purchase / Download Block */}
          <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-4">
            <div className="flex items-baseline justify-between">
              <div>
                <span className="text-[10px] text-white/40 uppercase font-semibold block">
                  Artwork License
                </span>
                <span className="text-2xl font-black text-white">
                  {formatPaise(wallpaper.price_paise)}
                </span>
              </div>
              <span className="text-xs text-white/40">Personal Display License</span>
            </div>

            {wallpaper.is_premium && !isOwned && (
              <div className="p-3 rounded-xl bg-brand-500/10 border border-brand-500/20 text-xs text-brand-200 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  85% Direct Artist Royalty:
                </span>
                <strong className="text-emerald-400">{formatPaise(creatorSharePaise)}</strong>
              </div>
            )}

            {/* Action Buttons */}
            {isFree || isOwned ? (
              <button
                onClick={handleDownload}
                disabled={isDownloading}
                className="w-full py-4 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-sm shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-102 disabled:opacity-50"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-black" />
                    <span>{downloadStep || 'Preparing 4K Vault Stream...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download Original 4K Master</span>
                  </>
                )}
              </button>
            ) : (
              <button
                onClick={() => {
                  if (!currentUser) {
                    if (typeof window !== 'undefined') {
                      window.dispatchEvent(
                        new CustomEvent('walro_open_auth', { detail: { mode: 'signin' } })
                      );
                    }
                  } else {
                    setIsCheckoutOpen(true);
                  }
                }}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-brand-500 via-accent-violet to-accent-purple hover:opacity-95 text-white font-bold text-sm shadow-xl shadow-brand-500/25 flex items-center justify-center gap-2 transition-all hover:scale-102 btn-glow"
              >
                <Lock className="w-4 h-4" />
                <span>Unlock 4K Original for {formatPaise(wallpaper.price_paise)}</span>
              </button>
            )}

            <div className="flex items-center justify-center gap-2 text-[11px] text-white/40">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Full resolution original • 48-Hour Guarantee</span>
            </div>
          </div>

          {/* Technical Specifications Matrix */}
          <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">
              Technical Specifications
            </h4>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">Native Resolution</span>
                <strong className="text-white">
                  {wallpaper.width} × {wallpaper.height} (4K)
                </strong>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">File Size</span>
                <strong className="text-white">{formatBytes(wallpaper.file_size_bytes)}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">Aspect Ratio</span>
                <strong className="text-white">9:16 (OLED Mobile)</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <span className="text-white/40 block text-[10px]">Release Date</span>
                <strong className="text-white">{formatDate(wallpaper.created_at)}</strong>
              </div>
              <div className="col-span-2 p-2.5 rounded-xl bg-brand-500/[0.06] border border-brand-500/20 flex items-center justify-between">
                <div>
                  <span className="text-brand-300/70 block text-[10px] font-semibold uppercase">
                    Your Active Screen
                  </span>
                  <strong className="text-white text-xs">{userScreenRes}</strong>
                </div>
                <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  4K Native Fit
                </span>
              </div>
            </div>
          </div>

          {/* Dominant Color Palette Extraction */}
          <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-accent-purple" />
                Color Harmony Palette
              </h4>
              <span className="text-[10px] text-white/40">Tap swatch to copy HEX</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {getArtworkPalette(wallpaper).map((hex, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCopyColor(hex)}
                  className="group flex flex-col items-center gap-1.5 p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/[0.06] hover:border-brand-500/40 transition-all hover:scale-105 active:scale-95"
                  title={`Copy ${hex} to clipboard`}
                >
                  <div
                    className="w-full h-8 rounded-lg shadow-inner ring-1 ring-white/10 group-hover:ring-brand-400 transition-all"
                    style={{ backgroundColor: hex }}
                  />
                  <span className="text-[10px] font-mono text-white/70 group-hover:text-white uppercase font-bold">
                    {hex}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Creator Profile Card */}
          {wallpaper.creator && (
            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={wallpaper.creator.avatar_url}
                  alt={wallpaper.creator.display_name}
                  className="w-12 h-12 rounded-xl object-cover ring-1 ring-brand-500/30"
                />
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                    {wallpaper.creator.display_name}
                    {wallpaper.creator.is_verified && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-brand-400" />
                    )}
                  </h4>
                  <p className="text-xs text-white/50">{wallpaper.creator.total_wallpapers} Artworks</p>
                </div>
              </div>
              {wallpaper.creator.portfolio_url && (
                <a
                  href={wallpaper.creator.portfolio_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-white transition-colors"
                >
                  Portfolio
                </a>
              )}
            </div>
          )}

          {/* Tags */}
          {wallpaper.tags && wallpaper.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {wallpaper.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/explore?q=${encodeURIComponent(tag)}`}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-mono bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] text-white/60 hover:text-white transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Content Reporting Trigger */}
          <div className="pt-2 text-right">
            <button
              onClick={() => setIsReportOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] text-white/40 hover:text-rose-400 transition-colors"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Report copyright or policy violation
            </button>
          </div>
        </div>
      </div>

      {/* Related Artworks */}
      {relatedWallpapers.length > 0 && (
        <section className="pt-12 border-t border-white/[0.06] space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold text-white tracking-tight">More from this collection</h3>
            <Link
              href={`/explore?category=${wallpaper.category?.slug}`}
              className="text-xs font-semibold text-brand-400 hover:text-brand-300"
            >
              View category
            </Link>
          </div>
          <WallpaperGrid wallpapers={relatedWallpapers} />
        </section>
      )}

      {/* Modals */}
      {isCheckoutOpen && (
        <CheckoutModal
          wallpaper={wallpaper}
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          onSuccess={() => {
            setIsCheckoutOpen(false);
            loadData();
          }}
        />
      )}

      {isReportOpen && (
        <ReportModal
          wallpaper={wallpaper}
          isOpen={isReportOpen}
          onClose={() => setIsReportOpen(false)}
        />
      )}

      {isFullscreenOpen && (
        <FullscreenViewer
          wallpaper={wallpaper}
          isOpen={isFullscreenOpen}
          isOwned={isOwned}
          onClose={() => setIsFullscreenOpen(false)}
          onUnlock={() => {
            setIsFullscreenOpen(false);
            setIsCheckoutOpen(true);
          }}
          onDownload={handleDownload}
        />
      )}
    </div>
  );
}
