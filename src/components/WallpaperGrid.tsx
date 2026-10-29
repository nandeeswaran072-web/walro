'use client';

import React from 'react';
import { Wallpaper } from '@/lib/types';
import { WallpaperCard } from './WallpaperCard';
import { ImageOff, RefreshCw } from 'lucide-react';

interface WallpaperGridProps {
  wallpapers: Wallpaper[];
  onQuickUnlock?: (wallpaper: Wallpaper) => void;
  emptyMessage?: string;
  onResetFilters?: () => void;
}

export function WallpaperGrid({
  wallpapers,
  onQuickUnlock,
  emptyMessage = 'No wallpapers found matching your filters.',
  onResetFilters,
}: WallpaperGridProps) {
  if (wallpapers.length === 0) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center px-4 rounded-3xl border border-white/[0.06] bg-[#0C0E14] max-w-xl mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-white/40 mb-4">
          <ImageOff className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-white tracking-tight">No Artworks Found</h3>
        <p className="text-xs text-white/50 mt-1 max-w-sm">{emptyMessage}</p>
        {onResetFilters && (
          <button
            onClick={onResetFilters}
            className="mt-5 px-4 py-2 rounded-xl text-xs font-semibold bg-brand-500/20 text-brand-300 border border-brand-500/30 hover:bg-brand-500/30 flex items-center gap-2 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reset All Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
      {wallpapers.map((wallpaper, index) => (
        <WallpaperCard
          key={wallpaper.id}
          wallpaper={wallpaper}
          onQuickUnlock={onQuickUnlock}
          priority={index < 4}
        />
      ))}
    </div>
  );
}
