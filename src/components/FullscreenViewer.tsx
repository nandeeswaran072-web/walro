'use client';

import React from 'react';
import { X, ShieldAlert, Sparkles, Download, Lock } from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { formatPaise } from '@/lib/currency';

interface FullscreenViewerProps {
  wallpaper: Wallpaper;
  isOpen: boolean;
  isOwned: boolean;
  onClose: () => void;
  onUnlock?: () => void;
  onDownload?: () => void;
}

export function FullscreenViewer({
  wallpaper,
  isOpen,
  isOwned,
  onClose,
  onUnlock,
  onDownload,
}: FullscreenViewerProps) {
  if (!isOpen) return null;

  const isFree = !wallpaper.is_premium;
  const showWatermark = wallpaper.is_premium && !isOwned;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 backdrop-blur-2xl animate-fade-in p-4 sm:p-6 select-none">
      {/* Top Bar Controls */}
      <div className="absolute top-4 inset-x-4 sm:inset-x-8 flex items-center justify-between z-20 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="flex flex-col">
            <h3 className="text-sm font-bold text-white drop-shadow-md">{wallpaper.title}</h3>
            <span className="text-xs text-white/60 drop-shadow-sm">
              by {wallpaper.creator?.display_name} • {wallpaper.width}x{wallpaper.height} 4K
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          {showWatermark && onUnlock && (
            <button
              onClick={onUnlock}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-brand-500 hover:bg-brand-600 text-white shadow-lg shadow-brand-500/30 flex items-center gap-1.5 transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              Unlock Original for {formatPaise(wallpaper.price_paise)}
            </button>
          )}

          {(isFree || isOwned) && onDownload && (
            <button
              onClick={onDownload}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-600 text-black shadow-lg shadow-emerald-500/30 flex items-center gap-1.5 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-black" />
              Download 4K
            </button>
          )}

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Image Viewport */}
      <div className="relative max-w-full max-h-[88vh] aspect-[9/16] rounded-2xl overflow-hidden shadow-2xl ring-1 ring-white/10">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wallpaper.preview_url}
          alt={wallpaper.title}
          className="w-full h-full object-contain pointer-events-none"
        />

        {/* Protection Watermark Overlay for Unpurchased Premium Wallpapers */}
        {showWatermark && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
            <div className="grid grid-cols-2 gap-24 transform -rotate-25 opacity-25">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-white font-black tracking-widest text-xl uppercase border-2 border-white/40 px-4 py-1.5 rounded-xl whitespace-nowrap"
                >
                  <Sparkles className="w-5 h-5" />
                  WALRO 4K PREVIEW
                </div>
              ))}
            </div>
            <div className="absolute bottom-6 inset-x-6 text-center">
              <span className="px-4 py-2 rounded-full bg-black/75 border border-white/20 text-[11px] font-semibold text-white/90 backdrop-blur-md">
                🔒 Full Lossless 4K original file unlocks instantly upon individual purchase
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
