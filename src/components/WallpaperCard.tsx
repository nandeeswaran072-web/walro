'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, Download, Lock, CheckCircle2, Eye } from 'lucide-react';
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
    const added = WalroStore.toggleFavorite(wallpaper.id);
    setIsFavorited(added);
    if (added) {
      toast.success(`Saved "${wallpaper.title}" to favorites`);
    }
  };

  const isFree = !wallpaper.is_premium;

  return (
    <div className="group relative rounded-2xl overflow-hidden bg-[#12141C] border border-white/[0.08] hover:border-white/20 transition-all duration-300 hover:shadow-2xl hover:shadow-brand-500/10 flex flex-col">
      {/* Visual Canvas Container */}
      <Link
        href={`/wallpaper/${wallpaper.id}`}
        className="relative aspect-[9/16] w-full overflow-hidden bg-[#0A0B0F] block"
      >
        {/* Skeleton image placeholder */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gradient-to-tr from-white/[0.02] to-white/[0.06] animate-pulse" />
        )}

        {/* Wallpaper Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wallpaper.thumbnail_url || wallpaper.preview_url}
          alt={wallpaper.title}
          loading={priority ? 'eager' : 'lazy'}
          onLoad={() => setImageLoaded(true)}
          className={`w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 ${
            imageLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
          {/* Price / Entitlement Badge */}
          <div className="pointer-events-auto">
            {isFree ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 backdrop-blur-md">
                Free
              </span>
            ) : isOwned ? (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-emerald-500 text-black flex items-center gap-1 backdrop-blur-md shadow-md">
                <CheckCircle2 className="w-3 h-3 text-black" /> Owned
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide bg-brand-500/90 text-white backdrop-blur-md shadow-lg shadow-brand-500/30">
                {formatPaise(wallpaper.price_paise)}
              </span>
            )}
          </div>

          {/* Favorite Button */}
          <button
            onClick={handleFavoriteClick}
            className={`pointer-events-auto p-2 rounded-full backdrop-blur-md transition-all duration-200 ${
              isFavorited
                ? 'bg-rose-500 text-white scale-110 shadow-lg shadow-rose-500/30'
                : 'bg-black/40 text-white/70 hover:text-white hover:bg-black/60 border border-white/10'
            }`}
            title={isFavorited ? 'Remove from favorites' : 'Save to favorites'}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Subtle Bottom Ambient Gradient */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#08090B] via-[#08090B]/60 to-transparent pointer-events-none" />

        {/* Hover Quick Action Layer */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex flex-col justify-end p-4 pointer-events-none">
          <div className="pointer-events-auto flex items-center gap-2">
            <Link
              href={`/wallpaper/${wallpaper.id}`}
              className="flex-1 py-2 px-3 rounded-xl bg-white text-black font-semibold text-xs flex items-center justify-center gap-1.5 hover:bg-white/90 shadow-xl transition-all"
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
                className="py-2 px-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs flex items-center justify-center gap-1 shadow-xl transition-all"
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
          <span className="text-[10px] text-white/40 uppercase font-mono tracking-wider shrink-0">
            {wallpaper.width}x{wallpaper.height}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-white/50">
          <span className="truncate hover:text-white/80 transition-colors">
            by {wallpaper.creator?.display_name || 'Creator'}
          </span>
          <span className="flex items-center gap-1 shrink-0 text-white/40">
            <Download className="w-3 h-3" />
            {wallpaper.download_count}
          </span>
        </div>
      </div>
    </div>
  );
}
