'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Upload,
  ArrowRight,
  TrendingUp,
  Download,
  Wallet,
  CheckCircle2,
  Lock,
  Eye,
  Trash2,
  Edit3,
  AlertCircle,
} from 'lucide-react';
import { Wallpaper, Creator, CreatorWallet, UserProfile } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise } from '@/lib/currency';
import { useToast } from '@/components/Toast';
import { CreatorFeeModal } from '@/components/CreatorFeeModal';

export default function CreatorSpacePage() {
  const toast = useToast();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [creator, setCreator] = useState<Creator | null>(null);
  const [wallet, setWallet] = useState<CreatorWallet | null>(null);
  const [myWallpapers, setMyWallpapers] = useState<Wallpaper[]>([]);
  const [isFeeModalOpen, setIsFeeModalOpen] = useState(false);

  const loadData = () => {
    const user = WalroStore.getCurrentUser();
    setCurrentUser(user);

    if (user) {
      // Find matching creator record
      const creators = WalroStore.getCreators();
      const match =
        creators.find((c) => c.user_id === user.id) ||
        (user.role === 'creator' ? creators[0] : null);

      setCreator(match || null);

      if (match) {
        const creatorWallet = WalroStore.getCreatorWallet(match.id);
        setWallet(creatorWallet);

        const allWps = WalroStore.getWallpapers();
        const mine = allWps.filter((w) => w.creator_id === match.id);
        setMyWallpapers(mine);
      }
    }
  };

  useEffect(() => {
    loadData();

    const handleAuthChange = () => loadData();
    const handleCatalogChange = () => loadData();

    window.addEventListener('walro_auth_changed', handleAuthChange);
    window.addEventListener('walro_catalog_changed', handleCatalogChange);

    return () => {
      window.removeEventListener('walro_auth_changed', handleAuthChange);
      window.removeEventListener('walro_catalog_changed', handleCatalogChange);
    };
  }, []);

  const handleDeleteWallpaper = (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete "${title}"?`)) {
      WalroStore.deleteWallpaper(id);
      toast.success(`Deleted "${title}"`);
      loadData();
    }
  };

  // If not logged in or not a creator, show Onboarding Pitch
  if (!creator || currentUser?.role !== 'creator') {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        {/* Hero Banner */}
        <div className="text-center space-y-5 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>WALRO Creator Monetization Platform</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight leading-[1.1]">
            Turn your digital artwork into <br />
            <span className="bg-gradient-to-r from-brand-400 via-accent-violet to-emerald-400 bg-clip-text text-transparent">
              sustainable creator income.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-white/60 leading-relaxed font-normal">
            Publish 4K & OLED wallpapers directly to collectors worldwide. We take 15%, you receive 85% of every transaction in audited integer paise. No recurring platform cuts.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setIsFeeModalOpen(true)}
              className="px-6 py-3.5 rounded-2xl bg-white text-black font-bold text-sm hover:bg-white/90 shadow-2xl transition-all hover:scale-102 flex items-center gap-2"
            >
              <Lock className="w-4 h-4 text-brand-600" />
              <span>Subscribe to Creator Pass (₹30 / Month)</span>
            </button>
          </div>
        </div>

        {/* 3 Pillars of WALRO Creator Economy */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
            <div className="w-12 h-12 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">85% Transparent Split</h3>
            <p className="text-xs text-white/50 leading-relaxed">
              When a user unlocks your ₹30 wallpaper, ₹25.50 (2,550 paise) is credited straight to your balance immediately with zero floating-point loss.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
            <div className="w-12 h-12 rounded-xl bg-accent-violet/20 text-accent-violet flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Direct Publishing</h3>
            <p className="text-xs text-white/50 leading-relaxed">
              Once verified via the ₹30 setup fee, you do not need admin approval for every single artwork upload. Publish instantly to the explore gallery.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Wallet className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Low ₹200 Payout Gate</h3>
            <p className="text-xs text-white/50 leading-relaxed">
              Withdraw straight to your UPI ID (Google Pay, PhonePe, Paytm) or Indian bank account with NEFT/IMPS once your balance hits ₹200 (20,000 paise).
            </p>
          </div>
        </div>

        {/* Modal */}
        <CreatorFeeModal
          isOpen={isFeeModalOpen}
          onClose={() => setIsFeeModalOpen(false)}
          onSuccess={() => {
            setIsFeeModalOpen(false);
            loadData();
          }}
        />
      </div>
    );
  }

  // Active Creator Studio Dashboard
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Studio Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={creator.avatar_url}
            alt={creator.display_name}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-brand-500/40"
          />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-white tracking-tight">
                {creator.display_name}
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Verified Creator
              </span>
            </div>
            <p className="text-xs text-white/50 mt-0.5">{creator.bio}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/creator/payouts"
            className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] text-white text-xs font-semibold flex items-center gap-2 transition-colors"
          >
            <Wallet className="w-4 h-4 text-emerald-400" />
            Wallet & Payouts
          </Link>

          <Link
            href="/creator/upload"
            className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-bold shadow-lg shadow-brand-500/20 flex items-center gap-2 transition-all hover:scale-102"
          >
            <Upload className="w-4 h-4" />
            Upload 4K Artwork
          </Link>
        </div>
      </div>

      {/* 4 Performance Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
          <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
            Available Balance
          </span>
          <p className="text-2xl sm:text-3xl font-black text-emerald-400">
            {formatPaise(wallet?.available_balance_paise || 0)}
          </p>
          <span className="text-[10px] text-white/40 block">Eligible for instant withdrawal</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
          <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
            Total 85% Earnings
          </span>
          <p className="text-2xl sm:text-3xl font-black text-white">
            {formatPaise(wallet?.total_earned_paise || 0)}
          </p>
          <span className="text-[10px] text-white/40 block">Lifetime net creator royalties</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
          <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
            Total Artworks
          </span>
          <p className="text-2xl sm:text-3xl font-black text-brand-400">{myWallpapers.length}</p>
          <span className="text-[10px] text-white/40 block">Published in global gallery</span>
        </div>

        <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
          <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
            Total Downloads
          </span>
          <p className="text-2xl sm:text-3xl font-black text-accent-violet">
            {creator.total_downloads.toLocaleString()}
          </p>
          <span className="text-[10px] text-white/40 block">Community interactions</span>
        </div>
      </div>

      {/* Monthly ₹30 Creator Pass Plan Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-950/40 via-brand-950/30 to-purple-950/40 border border-blue-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-white">Monthly Creator Subscription Pass</h4>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Active (₹30/month)
              </span>
            </div>
            <p className="text-xs text-white/50">
              Your 85% royalty rate is active and secure. Billed ₹30 monthly safely via Razorpay.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20 font-bold">
            ₹30 / Month • Renews Safely
          </span>
        </div>
      </div>

      {/* Creator's Published Content Studio Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white tracking-tight">Your Published Wallpapers</h2>
          <span className="text-xs text-white/40">{myWallpapers.length} items</span>
        </div>

        {myWallpapers.length === 0 ? (
          <div className="py-16 text-center rounded-2xl border border-white/[0.06] bg-[#0C0E14] space-y-3">
            <Upload className="w-8 h-8 text-white/30 mx-auto" />
            <p className="text-sm font-semibold text-white">No wallpapers uploaded yet</p>
            <p className="text-xs text-white/50 max-w-sm mx-auto">
              Start publishing your 4K creations to reach global phone screen enthusiasts.
            </p>
            <Link
              href="/creator/upload"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold"
            >
              <Upload className="w-3.5 h-3.5" />
              Upload First Artwork
            </Link>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Artwork</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Pricing</th>
                    <th className="py-3 px-4">Downloads</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {myWallpapers.map((wp) => (
                    <tr key={wp.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3 px-4 flex items-center gap-3">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={wp.thumbnail_url}
                          alt={wp.title}
                          className="w-10 h-14 rounded-lg object-cover ring-1 ring-white/10 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-white truncate max-w-[180px]">{wp.title}</p>
                          <span className="text-[10px] text-white/40 font-mono">
                            {wp.width}x{wp.height}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-white/70">{wp.category?.name || 'General'}</td>
                      <td className="py-3 px-4 font-semibold text-white">
                        {formatPaise(wp.price_paise)}
                      </td>
                      <td className="py-3 px-4 text-white/60">{wp.download_count}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 capitalize">
                          {wp.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/wallpaper/${wp.id}`}
                            className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white transition-colors"
                            title="View Artwork"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDeleteWallpaper(wp.id, wp.title)}
                            className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors"
                            title="Delete Wallpaper"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
