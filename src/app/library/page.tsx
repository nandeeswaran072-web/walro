'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  Heart,
  Download,
  Receipt,
  User,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';
import { Wallpaper, PurchaseRecord, UserProfile, DownloadRecord } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise } from '@/lib/currency';
import { formatDate } from '@/lib/utils';
import { WallpaperGrid } from '@/components/WallpaperGrid';
import { useToast } from '@/components/Toast';

export default function CustomerLibraryPage() {
  const toast = useToast();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'purchased' | 'favorites' | 'receipts' | 'profile'>('purchased');

  const [purchasedWallpapers, setPurchasedWallpapers] = useState<Wallpaper[]>([]);
  const [favoriteWallpapers, setFavoriteWallpapers] = useState<Wallpaper[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);

  // Profile Form state
  const [fullName, setFullName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  const loadData = () => {
    const user = WalroStore.getCurrentUser();
    setCurrentUser(user);

    if (user) {
      setFullName(user.full_name);
      setAvatarUrl(user.avatar_url);

      const allWps = WalroStore.getWallpapers();

      // Purchases
      const userPurchases = WalroStore.getPurchases(user.id);
      setPurchases(userPurchases);

      const purchasedIds = userPurchases.map((p) => p.wallpaper_id);
      const ownedWps = allWps.filter((w) => purchasedIds.includes(w.id));
      setPurchasedWallpapers(ownedWps);

      // Favorites
      const favIds = WalroStore.getFavorites(user.id);
      const favWps = allWps.filter((w) => favIds.includes(w.id));
      setFavoriteWallpapers(favWps);
    }
  };

  useEffect(() => {
    loadData();

    const handleAuth = () => loadData();
    const handleFav = () => loadData();
    const handlePurchases = () => loadData();

    window.addEventListener('walro_auth_changed', handleAuth);
    window.addEventListener('walro_favorites_changed', handleFav);
    window.addEventListener('walro_purchases_changed', handlePurchases);

    return () => {
      window.removeEventListener('walro_auth_changed', handleAuth);
      window.removeEventListener('walro_favorites_changed', handleFav);
      window.removeEventListener('walro_purchases_changed', handlePurchases);
    };
  }, []);

  const handleDownloadPurchased = (wp: Wallpaper) => {
    WalroStore.recordDownload(wp.id, currentUser?.id, false);

    const link = document.createElement('a');
    link.href = wp.preview_url;
    link.download = `${wp.title.toLowerCase().replace(/\s+/g, '-')}-4k-original.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Download started: ${wp.title} (Verified 4K Original)`);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated: UserProfile = {
      ...currentUser,
      full_name: fullName.trim(),
      avatar_url: avatarUrl.trim(),
    };

    WalroStore.setCurrentUser(updated);
    toast.success('Profile settings updated successfully!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="flex items-center gap-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentUser?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80'}
            alt={currentUser?.full_name || 'User'}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-white/10"
          />
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">
              {currentUser?.full_name || 'Your Library'}
            </h1>
            <p className="text-xs text-white/50">{currentUser?.email || 'Manage entitlements and downloads'}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] overflow-x-auto">
          <button
            onClick={() => setActiveTab('purchased')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'purchased'
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Purchased ({purchasedWallpapers.length})
          </button>
          <button
            onClick={() => setActiveTab('favorites')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'favorites'
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Saved Favorites ({favoriteWallpapers.length})
          </button>
          <button
            onClick={() => setActiveTab('receipts')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'receipts'
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <Receipt className="w-3.5 h-3.5" />
            Order Receipts
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              activeTab === 'profile'
                ? 'bg-brand-500 text-white shadow-sm'
                : 'text-white/60 hover:text-white'
            }`}
          >
            <User className="w-3.5 h-3.5" />
            Settings
          </button>
        </div>
      </div>

      {/* Tab 1: Purchased Wallpapers with Verified 4K Downloads */}
      {activeTab === 'purchased' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Verified Purchased Artworks
              </h2>
              <p className="text-xs text-white/50">
                You own permanent download rights for these 4K original files.
              </p>
            </div>
          </div>

          {purchasedWallpapers.length === 0 ? (
            <div className="py-20 text-center rounded-3xl border border-white/[0.06] bg-[#0C0E14] space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/[0.04] text-white/30 flex items-center justify-center mx-auto">
                <Bookmark className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-white">No Purchases Yet</h3>
              <p className="text-xs text-white/50 max-w-sm mx-auto">
                Unlock individual premium 4K artworks from independent creators to build your personal gallery.
              </p>
              <Link
                href="/explore?pricing=premium"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-500 text-white text-xs font-semibold"
              >
                <span>Browse Premium Wallpapers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {purchasedWallpapers.map((wp) => (
                <div
                  key={wp.id}
                  className="p-4 rounded-2xl bg-[#0F1117] border border-white/[0.08] hover:border-white/20 transition-all flex items-center gap-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={wp.thumbnail_url}
                    alt={wp.title}
                    className="w-20 h-28 rounded-xl object-cover ring-1 ring-white/10 shrink-0"
                  />
                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                      Entitlement Active
                    </span>
                    <h4 className="text-sm font-bold text-white truncate">{wp.title}</h4>
                    <p className="text-xs text-white/50 truncate">by {wp.creator?.display_name}</p>
                    <p className="text-[10px] text-white/40 font-mono">
                      {wp.width}x{wp.height} • 4K
                    </p>

                    <button
                      onClick={() => handleDownloadPurchased(wp)}
                      className="mt-2 w-full py-2 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md"
                    >
                      <Download className="w-3.5 h-3.5 text-black" />
                      Download 4K
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Saved Favorites */}
      {activeTab === 'favorites' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Saved Favorites</h2>
            <p className="text-xs text-white/50">Your personally curated collection of wallpapers.</p>
          </div>

          <WallpaperGrid
            wallpapers={favoriteWallpapers}
            emptyMessage="You haven't saved any wallpapers yet. Tap the heart icon on any artwork to add it here."
          />
        </div>
      )}

      {/* Tab 3: Order Receipts */}
      {activeTab === 'receipts' && (
        <div className="space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Purchase History & Receipts</h2>
            <p className="text-xs text-white/50">
              Verified individual transactions recorded with integer paise precision.
            </p>
          </div>

          {purchases.length === 0 ? (
            <p className="text-xs text-white/40 italic">No purchase receipts available.</p>
          ) : (
            <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Receipt / Order ID</th>
                    <th className="py-3 px-4">Artwork Title</th>
                    <th className="py-3 px-4">Amount Paid</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4 text-right">Entitlement Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {purchases.map((p) => {
                    const wp = WalroStore.getWallpaperById(p.wallpaper_id);
                    return (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-mono text-white/60">{p.id}</td>
                        <td className="py-3 px-4 font-bold text-white">
                          {wp ? wp.title : 'Wallpaper Artwork'}
                        </td>
                        <td className="py-3 px-4 font-semibold text-white">
                          {formatPaise(p.price_paid_paise)}
                        </td>
                        <td className="py-3 px-4 text-white/50">{formatDate(p.created_at)}</td>
                        <td className="py-3 px-4 text-right">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Profile Settings */}
      {activeTab === 'profile' && (
        <div className="max-w-xl space-y-6">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Account & Profile Settings</h2>
            <p className="text-xs text-white/50">Update your public name and avatar preference.</p>
          </div>

          <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-4">
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">Display Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={currentUser?.email || ''}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.02] border border-white/[0.05] text-white/40 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">Avatar Image URL</label>
              <input
                type="url"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://images.unsplash.com/..."
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all hover:scale-102"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
