'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  TrendingUp,
  Users,
  Image as ImageIcon,
  DollarSign,
  AlertTriangle,
  Sparkles,
  Layers,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Eye,
  Trash2,
  RefreshCw,
  Plus,
  Edit2,
  Search,
  ExternalLink,
} from 'lucide-react';
import {
  Wallpaper,
  Category,
  Creator,
  PurchaseRecord,
  WithdrawalRequest,
  AbuseReport,
  UserProfile,
  AdminDashboardMetrics,
} from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, calculateRevenueSplit } from '@/lib/currency';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/components/Toast';

export default function AdminPortalPage() {
  const toast = useToast();
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'wallpapers' | 'creators' | 'categories' | 'transactions' | 'withdrawals' | 'reports'
  >('overview');

  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [wallpapers, setWallpapers] = useState<Wallpaper[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [reports, setReports] = useState<AbuseReport[]>([]);
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);

  // Category modal state
  const [newCatName, setNewCatName] = useState('');
  const [newCatSlug, setNewCatSlug] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImage, setNewCatImage] = useState('');
  const [isAddCatOpen, setIsAddCatOpen] = useState(false);

  const loadData = () => {
    const user = WalroStore.getCurrentUser();
    setCurrentUser(user);

    setMetrics(WalroStore.getAdminMetrics());
    setWallpapers(WalroStore.getWallpapers());
    setCreators(WalroStore.getCreators());
    setCategories(WalroStore.getCategories());
    setWithdrawals(WalroStore.getWithdrawals());
    setReports(WalroStore.getReports());
    setPurchases(WalroStore.getPurchases());
  };

  useEffect(() => {
    loadData();

    const handleAuth = () => loadData();
    const handleCatalog = () => loadData();

    window.addEventListener('walro_auth_changed', handleAuth);
    window.addEventListener('walro_catalog_changed', handleCatalog);

    return () => {
      window.removeEventListener('walro_auth_changed', handleAuth);
      window.removeEventListener('walro_catalog_changed', handleCatalog);
    };
  }, []);

  const handleToggleFeatured = (wp: Wallpaper) => {
    wp.is_featured = !wp.is_featured;
    WalroStore.saveWallpaper(wp);
    toast.success(`Updated "${wp.title}": Featured = ${wp.is_featured}`);
    loadData();
  };

  const handleToggleTrending = (wp: Wallpaper) => {
    wp.is_trending = !wp.is_trending;
    WalroStore.saveWallpaper(wp);
    toast.success(`Updated "${wp.title}": Trending = ${wp.is_trending}`);
    loadData();
  };

  const handleChangeStatus = (wp: Wallpaper, status: any) => {
    wp.status = status;
    WalroStore.saveWallpaper(wp);
    toast.success(`Changed "${wp.title}" status to ${status}`);
    loadData();
  };

  const handleDeleteWallpaper = (id: string, title: string) => {
    if (confirm(`Remove prohibited content: "${title}"?`)) {
      WalroStore.deleteWallpaper(id);
      toast.success(`Prohibited wallpaper "${title}" permanently removed`);
      loadData();
    }
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: newCatName.trim(),
      slug: newCatSlug.trim() || newCatName.toLowerCase().replace(/\s+/g, '-'),
      description: newCatDesc.trim(),
      image_url: newCatImage.trim() || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
      display_order: categories.length + 1,
      is_hidden: false,
    };

    WalroStore.saveCategory(newCat);
    setIsAddCatOpen(false);
    setNewCatName('');
    setNewCatSlug('');
    setNewCatDesc('');
    setNewCatImage('');
    toast.success(`Created category "${newCat.name}"`);
    loadData();
  };

  const handleProcessWithdrawal = (req: WithdrawalRequest) => {
    req.status = 'completed';
    toast.success(`Payout of ${formatPaise(req.amount_paise)} processed to ${req.masked_payout_details}`);
    loadData();
  };

  const handleDismissReport = (rep: AbuseReport) => {
    rep.status = 'dismissed';
    toast.info('Report dismissed after review.');
    loadData();
  };

  const handleResolveReport = (rep: AbuseReport) => {
    rep.status = 'resolved';
    WalroStore.deleteWallpaper(rep.wallpaper_id);
    toast.success('Report resolved and offending artwork removed from catalog.');
    loadData();
  };

  const handleAssumeAdmin = () => {
    const adminUser = {
      id: 'user-admin',
      email: 'admin@walro.com',
      username: 'admin',
      full_name: 'WALRO System Administrator',
      avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      role: 'admin' as const,
      status: 'active' as const,
      created_at: '2026-01-01T00:00:00Z',
    };
    WalroStore.setCurrentUser(adminUser);
    toast.success('Admin authorization active');
    loadData();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Admin Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
              WALRO Operational Administration
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Staff Only
              </span>
            </h1>
            <p className="text-xs text-white/50">
              Live marketplace telemetry, creator payout dispatch, content moderation & RLS auditing.
            </p>
          </div>
        </div>

        {currentUser?.role !== 'admin' && (
          <button
            onClick={handleAssumeAdmin}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-600 text-black shadow-lg shadow-amber-500/20 transition-all"
          >
            Authenticate as Administrator
          </button>
        )}
      </div>

      {/* Admin Tab Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-white/[0.06]">
        {[
          { key: 'overview', label: '12-Metric Telemetry', icon: TrendingUp },
          { key: 'wallpapers', label: `Wallpapers (${wallpapers.length})`, icon: ImageIcon },
          { key: 'creators', label: `Creators (${creators.length})`, icon: Users },
          { key: 'categories', label: `Categories (${categories.length})`, icon: Layers },
          { key: 'transactions', label: `Purchases (${purchases.length})`, icon: DollarSign },
          { key: 'withdrawals', label: `Payouts (${withdrawals.length})`, icon: Sparkles },
          { key: 'reports', label: `Reports (${reports.length})`, icon: AlertTriangle },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 ${
                activeTab === tab.key
                  ? 'bg-amber-500/20 border border-amber-500/30 text-amber-300 shadow-sm'
                  : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: 12-METRIC TELEMETRY OVERVIEW */}
      {activeTab === 'overview' && metrics && (
        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-bold text-white tracking-tight">Marketplace Telemetry</h2>
            <p className="text-xs text-white/50">Real-time aggregate data across all platform subsystems.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Gross Merch. Value (GMV)
              </span>
              <p className="text-2xl font-black text-white">
                {formatPaise(metrics.totalRevenueGrossPaise)}
              </p>
              <span className="text-[10px] text-emerald-400 block">Total customer spend</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Platform 15% Take
              </span>
              <p className="text-2xl font-black text-brand-400">
                {formatPaise(metrics.platformNetRevenuePaise)}
              </p>
              <span className="text-[10px] text-white/40 block">Net infrastructure revenue</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Creator 85% Royalties
              </span>
              <p className="text-2xl font-black text-emerald-400">
                {formatPaise(metrics.creatorEarningsPaise)}
              </p>
              <span className="text-[10px] text-white/40 block">Disbursed or in wallets</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Total Downloads
              </span>
              <p className="text-2xl font-black text-accent-violet">
                {metrics.totalDownloads.toLocaleString()}
              </p>
              <span className="text-[10px] text-white/40 block">Free + premium delivery</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Verified Purchases
              </span>
              <p className="text-2xl font-black text-white">{metrics.totalPurchases}</p>
              <span className="text-[10px] text-white/40 block">Paid original unlocks</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Catalog Wallpapers
              </span>
              <p className="text-2xl font-black text-white">{metrics.totalWallpapers}</p>
              <span className="text-[10px] text-white/40 block">
                {metrics.premiumWallpapersCount} Premium • {metrics.freeWallpapersCount} Free
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Active Artists
              </span>
              <p className="text-2xl font-black text-white">{metrics.totalCreators}</p>
              <span className="text-[10px] text-white/40 block">Verified creator accounts</span>
            </div>

            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-1">
              <span className="text-[10px] uppercase font-bold text-white/40 tracking-wider">
                Pending Reports
              </span>
              <p className={`text-2xl font-black ${metrics.pendingReports > 0 ? 'text-rose-400' : 'text-white'}`}>
                {metrics.pendingReports}
              </p>
              <span className="text-[10px] text-white/40 block">Awaiting admin moderation</span>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WALLPAPERS MANAGEMENT */}
      {activeTab === 'wallpapers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white tracking-tight">Artwork Curation & Moderation</h2>
            <span className="text-xs text-white/40">{wallpapers.length} wallpapers</span>
          </div>

          <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Artwork</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Price</th>
                  <th className="py-3 px-4">Flags</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Moderation Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {wallpapers.map((wp) => (
                  <tr key={wp.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={wp.thumbnail_url}
                        alt={wp.title}
                        className="w-10 h-14 rounded-lg object-cover ring-1 ring-white/10 shrink-0"
                      />
                      <div>
                        <p className="font-bold text-white truncate max-w-[180px]">{wp.title}</p>
                        <span className="text-[10px] text-white/40">by {wp.creator?.display_name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/70">{wp.category?.name}</td>
                    <td className="py-3 px-4 font-semibold text-white">
                      {formatPaise(wp.price_paise)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleFeatured(wp)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            wp.is_featured
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-white/[0.04] text-white/40'
                          }`}
                        >
                          Featured
                        </button>
                        <button
                          onClick={() => handleToggleTrending(wp)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            wp.is_trending
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-white/[0.04] text-white/40'
                          }`}
                        >
                          Trending
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={wp.status}
                        onChange={(e) => handleChangeStatus(wp, e.target.value)}
                        className="px-2 py-1 rounded bg-white/[0.04] border border-white/[0.08] text-[11px] text-white"
                      >
                        <option value="published" className="bg-[#0F1117]">Published</option>
                        <option value="draft" className="bg-[#0F1117]">Draft</option>
                        <option value="hidden" className="bg-[#0F1117]">Hidden</option>
                        <option value="flagged" className="bg-[#0F1117]">Flagged</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/wallpaper/${wp.id}`}
                          className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white"
                          title="View Studio"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDeleteWallpaper(wp.id, wp.title)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Remove Prohibited Content"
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

      {/* TAB 3: CATEGORIES MANAGER */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Category Manager</h2>
              <p className="text-xs text-white/50">Manage the 16 primary aesthetic categories.</p>
            </div>
            <button
              onClick={() => setIsAddCatOpen(true)}
              className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-brand-500/20"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Category
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-[#0F1117] border border-white/[0.08] flex items-center gap-3"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.image_url}
                  alt={c.name}
                  className="w-14 h-14 rounded-xl object-cover ring-1 ring-white/10 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold text-white truncate">{c.name}</h4>
                  <p className="text-[10px] text-white/50 line-clamp-2">{c.description}</p>
                  <span className="text-[10px] font-mono text-brand-400">slug: {c.slug}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Add Category Dialog */}
          {isAddCatOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
              <div className="relative w-full max-w-md rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 shadow-2xl space-y-4">
                <h3 className="text-base font-bold text-white">Create New Category</h3>
                <form onSubmit={handleCreateCategory} className="space-y-3">
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Name</label>
                    <input
                      type="text"
                      required
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Cyber Flora"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Slug</label>
                    <input
                      type="text"
                      value={newCatSlug}
                      onChange={(e) => setNewCatSlug(e.target.value)}
                      placeholder="e.g. cyber-flora"
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Description</label>
                    <input
                      type="text"
                      value={newCatDesc}
                      onChange={(e) => setNewCatDesc(e.target.value)}
                      placeholder="Category description..."
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-white/70 block mb-1">Cover Image URL</label>
                    <input
                      type="url"
                      value={newCatImage}
                      onChange={(e) => setNewCatImage(e.target.value)}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white"
                    />
                  </div>
                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddCatOpen(false)}
                      className="px-4 py-2 text-xs text-white/60 hover:text-white"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 rounded-xl bg-brand-500 text-white font-bold text-xs"
                    >
                      Save Category
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: WITHDRAWALS & PAYOUTS DISPATCH */}
      {activeTab === 'withdrawals' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Creator Withdrawal Review</h2>
          {withdrawals.length === 0 ? (
            <p className="text-xs text-white/40 italic">No withdrawal requests.</p>
          ) : (
            <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                  <tr>
                    <th className="py-3 px-4">Request ID</th>
                    <th className="py-3 px-4">Creator ID</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Destination</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-4 font-mono text-white/70">{w.id}</td>
                      <td className="py-3 px-4 font-mono text-white/50">{w.creator_id}</td>
                      <td className="py-3 px-4 font-bold text-emerald-400">
                        {formatPaise(w.amount_paise)}
                      </td>
                      <td className="py-3 px-4 text-white/70">{w.masked_payout_details}</td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          {w.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {w.status === 'pending' && (
                          <button
                            onClick={() => handleProcessWithdrawal(w)}
                            className="px-3 py-1 rounded-lg text-xs font-bold bg-emerald-500 text-black hover:bg-emerald-400"
                          >
                            Mark Disbursed
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: ABUSE & CONTENT REPORTS */}
      {activeTab === 'reports' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Content Abuse & DMCA Queue</h2>
          {reports.length === 0 ? (
            <p className="text-xs text-white/40 italic">No reports filed.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div
                  key={r.id}
                  className="p-5 rounded-2xl bg-[#0F1117] border border-white/[0.08] flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        {r.reason}
                      </span>
                      <span className="text-xs font-mono text-white/40">Report {r.id}</span>
                      <span className="text-xs text-white/40">• Wallpaper: {r.wallpaper_id}</span>
                    </div>
                    <p className="text-xs text-white/70 mt-1">{r.details}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleDismissReport(r)}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-white/60 hover:text-white"
                    >
                      Dismiss
                    </button>
                    <button
                      onClick={() => handleResolveReport(r)}
                      className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20"
                    >
                      Remove Artwork
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: TRANSACTIONS & REFUNDS */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Financial Purchases & Orders</h2>
          <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Purchase ID</th>
                  <th className="py-3 px-4">User ID</th>
                  <th className="py-3 px-4">Wallpaper ID</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {purchases.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono text-white/70">{p.id}</td>
                    <td className="py-3 px-4 font-mono text-white/50">{p.user_id}</td>
                    <td className="py-3 px-4 font-mono text-white/50">{p.wallpaper_id}</td>
                    <td className="py-3 px-4 font-bold text-white">{formatPaise(p.price_paid_paise)}</td>
                    <td className="py-3 px-4 text-white/50">{formatDate(p.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 7: CREATORS */}
      {activeTab === 'creators' && (
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white tracking-tight">Registered Creators</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {creators.map((c) => (
              <div key={c.id} className="p-4 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={c.avatar_url}
                    alt={c.display_name}
                    className="w-10 h-10 rounded-xl object-cover"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{c.display_name}</h4>
                    <span className="text-[10px] text-white/40">{c.total_wallpapers} Artworks</span>
                  </div>
                </div>
                <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between text-xs">
                  <span className="text-white/40">Total Downloads</span>
                  <strong className="text-white">{c.total_downloads.toLocaleString()}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
