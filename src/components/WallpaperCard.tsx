'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Download, Lock, CheckCircle2, Eye, Sparkles } from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise } from '@/lib/currency';
import { useToast } from './Toast';

interface WallpaperCardProps {
  wallpaper: Wallpaper;
  onQuickUnlock?: (wallpaper: Wallpaper) => void;
  priority?: boolean;
}

export function WallpaperCard({ wallpaper, onQuickUnlock, priority = false }: WallpaperCardProps) {
  const toast = useToast();
  const [isFavorited, setIsFavorited] = useState(false);
  const [isBursting, setIsBursting] = useState(false);
  const [isOwned, setIsOwned] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    const user = WalroStore.getCurrentUser();
    const favs = WalroStore.getFavorites(user?.id);
    setIsFavorited(favs.includes(wallpaper.id));

    if (wallpaper.is_premium) {
      setIsOwned(WalroStore.hasPurchased(wallpaper.id, user?.id));
    }

    const handleFavChange = () => {
      const u = WalroStore.getCurrentUser();
      const f = WalroStore.getFavorites(u?.id);
      setIsFavorited(f.includes(wallpaper.id));
    };

    const handlePurchaseChange = () => {
      const u = WalroStore.getCurrentUser();
      if (wallpaper.is_premium) {
        setIsOwned(WalroStore.hasPurchased(wallpaper.id, u?.id));
      }
    };

    window.addEventListener('walro_favorites_changed', handleFavChange);
    window.addEventListener('walro_purchases_changed', handlePurchaseChange);

    return () => {
      window.removeEventListener('walro_favorites_changed', handleFavChange);
      window.removeEventListener('walro_purchases_changed', handlePurchaseChange);
    };
  }, [wallpaper.id, wallpaper.is_premium]);

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    setIsBursting(true);
    setTimeout(() => setIsBursting(false), 500);

    const added = WalroStore.toggleFavorite(wallpaper.id);
    setIsFavorited(added);
    if (added) {
      toast.success(`Saved "${wallpaper.title}" to favorites`);
    }
  };

  const isFree = !wallpaper.is_premium;

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-[#12141C] border border-white/[0.08] hover:border-brand-500/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(108,123,255,0.25)] flex flex-col">
      {/* Visual Canvas Container */}
      <Link
        href={`/wallpaper/${wallpaper.id}`}
        className="relative aspect-[9/16] w-full overflow-hidden bg-[#0A0B0F] block"
      >
        {/* Skeleton image placeholder */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-white/[0.06] animate-pulse" />
        )}

        {/* Wallpaper Image with smooth zoom and DRM anti-extraction */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wallpaper.thumbnail_url || wallpaper.preview_url}
          alt={wallpaper.title}
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => setImageLoaded(true)}
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 drm-protected-img select-none ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Dynamic Metallic Shimmer Overlay on hover */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none transform -translate-x-full group-hover:translate-x-full" />

        {/* Top Badges Bar */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none z-10">
          {/* Price / Entitlement Badge */}
          <div className="pointer-events-auto">
            {isFree ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-emerald-500/25 text-emerald-300 border border-emerald-500/40 backdrop-blur-md shadow-lg shadow-emerald-500/10">
                Free
              </span>
            ) : isOwned ? (
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase bg-emerald-400 text-black flex items-center gap-1 backdrop-blur-md shadow-md">
                <CheckCircle2 className="w-3 h-3 text-black" /> Owned
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-accent-violet text-white backdrop-blur-md shadow-lg shadow-brand-500/30 border border-white/20">
                {formatPaise(wallpaper.price_paise)}
              </span>
            )}
          </div>

          {/* Animated Favorite Button with Heart Burst */}
          <button
            onClick={handleFavoriteClick}
            className={`pointer-events-auto relative p-2 rounded-full backdrop-blur-md transition-all duration-300 ${
              isBursting ? 'animate-heart-pop' : ''
            } ${
              isFavorited
                ? 'bg-rose-500 text-white scale-110 shadow-lg shadow-rose-500/40'
                : 'bg-black/50 text-white/70 hover:text-white hover:bg-black/75 hover:scale-110 border border-white/15'
            }`}
            title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
            {isBursting && (
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-400 animate-ping pointer-events-none" />
            )}
          </button>
        </div>

        {/* Bottom Specs Pill */}
        <div className="absolute bottom-3 left-3 pointer-events-none z-10 transition-opacity duration-300 group-hover:opacity-0">
          <span className="px-2 py-0.5 rounded-md text-[9px] font-bold tracking-widest uppercase bg-black/60 text-white/70 backdrop-blur-md border border-white/10">
            4K UHD • {wallpaper.category?.name || 'Art'}
          </span>
        </div>

        {/* Subtle Bottom Ambient Gradient */}
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#08090B] via-[#08090B]/70 to-transparent pointer-events-none" />

        {/* Hover Quick Action Layer */}
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-3.5 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <Link
              href={`/wallpaper/${wallpaper.id}`}
              className="flex-1 py-2 px-3 rounded-xl bg-white text-black font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-white/90 shadow-xl transition-all hover:scale-102"
            >
              <Eye className="w-3.5 h-3.5" />
              View Studio
            </Link>

            {wallpaper.is_premium && !isOwned && onQuickUnlock && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onQuickUnlock(wallpaper);
                }}
                className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-violet hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xl transition-all hover:scale-102"
                title="Quick Purchase"
              >
                <Lock className="w-3.5 h-3.5" />
                Unlock
              </button>
            )}
          </div>
        </div>
      </Link>

      {/* Card Metadata Footer */}
      <div className="p-3.5 flex flex-col gap-1.5 bg-[#0F1117] border-t border-white/[0.04]">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/wallpaper/${wallpaper.id}`}
            className="text-xs font-bold text-white hover:text-brand-300 transition-colors truncate"
          >
            {wallpaper.title}
          </Link>
          <span className="text-[10px] text-brand-300/80 uppercase font-mono tracking-wider shrink-0 bg-white/[0.04] px-1.5 py-0.5 rounded border border-white/[0.06]">
            {wallpaper.width}x{wallpaper.height}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-white/50">
          <span className="truncate hover:text-white/80 transition-colors">
            by {wallpaper.creator?.display_name || 'Creator'}
          </span>
          <span className="flex items-center gap-1 shrink-0 text-white/40">
            <Download className="w-3 h-3 text-brand-400" />
            {wallpaper.download_count}
          </span>
        </div>
      </div>
    </div>
  );
}
