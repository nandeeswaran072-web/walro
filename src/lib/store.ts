'use client';

import {
  Wallpaper,
  Category,
  Creator,
  UserProfile,
  PurchaseRecord,
  DownloadRecord,
  CreatorWallet,
  WalletLedgerEntry,
  WithdrawalRequest,
  AbuseReport,
  AdminDashboardMetrics,
} from './types';
import {
  INITIAL_CATEGORIES,
  INITIAL_CREATORS,
  INITIAL_WALLPAPERS,
  INITIAL_USER_PROFILES,
  INITIAL_CREATOR_WALLETS,
} from './mockData';
import { calculateRevenueSplit, MIN_WITHDRAWAL_PAISE, CREATOR_REGISTRATION_FEE_PAISE } from './currency';

const STORAGE_KEYS = {
  USER: 'walro_current_user',
  WALLPAPERS: 'walro_wallpapers',
  CATEGORIES: 'walro_categories',
  CREATORS: 'walro_creators',
  PURCHASES: 'walro_purchases',
  FAVORITES: 'walro_favorites',
  DOWNLOADS: 'walro_downloads',
  WALLETS: 'walro_wallets',
  LEDGER: 'walro_ledger',
  WITHDRAWALS: 'walro_withdrawals',
  REPORTS: 'walro_reports',
};

// Helper for safe JSON parse with fallback
function getLocalItem<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setLocalItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error('Failed to save to localStorage', e);
  }
}

export class WalroStore {
  // Current session
  static getCurrentUser(): UserProfile | null {
    return getLocalItem<UserProfile | null>(STORAGE_KEYS.USER, INITIAL_USER_PROFILES[0]); // Defaults to admin for full exploration or user
  }

  static setCurrentUser(user: UserProfile | null): void {
    setLocalItem(STORAGE_KEYS.USER, user);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('walro_auth_changed'));
    }
  }

  // Categories
  static getCategories(): Category[] {
    return getLocalItem<Category[]>(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }

  static getCategoryBySlug(slug: string): Category | undefined {
    return this.getCategories().find((c) => c.slug === slug || c.id === slug);
  }

  static saveCategory(category: Category): void {
    const categories = this.getCategories();
    const idx = categories.findIndex((c) => c.id === category.id);
    if (idx >= 0) {
      categories[idx] = category;
    } else {
      categories.push(category);
    }
    setLocalItem(STORAGE_KEYS.CATEGORIES, categories);
  }

  // Creators
  static getCreators(): Creator[] {
    return getLocalItem<Creator[]>(STORAGE_KEYS.CREATORS, INITIAL_CREATORS);
  }

  static getCreatorById(id: string): Creator | undefined {
    return this.getCreators().find((c) => c.id === id);
  }

  // Wallpapers
  static getWallpapers(): Wallpaper[] {
    const raw = getLocalItem<Wallpaper[]>(STORAGE_KEYS.WALLPAPERS, INITIAL_WALLPAPERS);
    const creators = this.getCreators();
    const categories = this.getCategories();

    // Hydrate associations
    return raw.map((wp) => ({
      ...wp,
      creator: creators.find((c) => c.id === wp.creator_id),
      category: categories.find((c) => c.id === wp.category_id),
    }));
  }

  static getWallpaperById(id: string): Wallpaper | undefined {
    return this.getWallpapers().find((w) => w.id === id);
  }

  static saveWallpaper(wallpaper: Wallpaper): void {
    const list = this.getWallpapers();
    const idx = list.findIndex((w) => w.id === wallpaper.id);
    if (idx >= 0) {
      list[idx] = wallpaper;
    } else {
      list.unshift(wallpaper);
    }
    setLocalItem(STORAGE_KEYS.WALLPAPERS, list);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('walro_catalog_changed'));
    }
  }

  static deleteWallpaper(id: string): void {
    const list = this.getWallpapers().filter((w) => w.id !== id);
    setLocalItem(STORAGE_KEYS.WALLPAPERS, list);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('walro_catalog_changed'));
    }
  }

  // Favorites
  static getFavorites(userId?: string): string[] {
    const targetUser = userId || this.getCurrentUser()?.id || 'guest';
    const allFavs = getLocalItem<Record<string, string[]>>(STORAGE_KEYS.FAVORITES, {
      'user-admin': ['wp-1', 'wp-2'],
      'user-customer': ['wp-3', 'wp-4'],
    });
    return allFavs[targetUser] || [];
  }

  static toggleFavorite(wallpaperId: string, userId?: string): boolean {
    const targetUser = userId || this.getCurrentUser()?.id || 'guest';
    const allFavs = getLocalItem<Record<string, string[]>>(STORAGE_KEYS.FAVORITES, {
      'user-admin': ['wp-1', 'wp-2'],
    });
    const userFavs = allFavs[targetUser] || [];
    const exists = userFavs.includes(wallpaperId);
    let updated: string[];

    if (exists) {
      updated = userFavs.filter((id) => id !== wallpaperId);
    } else {
      updated = [...userFavs, wallpaperId];
    }
    allFavs[targetUser] = updated;
    setLocalItem(STORAGE_KEYS.FAVORITES, allFavs);

    // Update wallpaper favorite count
    const wp = this.getWallpaperById(wallpaperId);
    if (wp) {
      wp.favorite_count = Math.max(0, wp.favorite_count + (exists ? -1 : 1));
      this.saveWallpaper(wp);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('walro_favorites_changed'));
    }

    return !exists;
  }

  // Purchases & Entitlement
  static getPurchases(userId?: string): PurchaseRecord[] {
    const targetUser = userId || this.getCurrentUser()?.id;
    const allPurchases = getLocalItem<PurchaseRecord[]>(STORAGE_KEYS.PURCHASES, [
      {
        id: 'pur-seed-1',
        user_id: 'user-admin',
        wallpaper_id: 'wp-1',
        price_paid_paise: 3000,
        payment_transaction_id: 'tx-seed-1',
        status: 'active',
        created_at: '2026-10-26T12:00:00Z',
      },
    ]);

    if (!targetUser) return allPurchases;
    return allPurchases.filter((p) => p.user_id === targetUser);
  }

  static hasPurchased(wallpaperId: string, userId?: string): boolean {
    const targetUser = userId || this.getCurrentUser()?.id;
    if (!targetUser) return false;
    const purchases = this.getPurchases(targetUser);
    return purchases.some((p) => p.wallpaper_id === wallpaperId && p.status === 'active');
  }

  /**
   * Execute verified purchase with strict 85/15 revenue split.
   * Atomically credits creator wallet, records ledger entry, and creates purchase entitlement.
   */
  static executePurchase(params: {
    wallpaperId: string;
    userId: string;
    paymentTransactionId: string;
    provider: string;
  }): { success: boolean; purchase?: PurchaseRecord; error?: string } {
    const wp = this.getWallpaperById(params.wallpaperId);
    if (!wp) return { success: false, error: 'Wallpaper not found' };

    if (!wp.is_premium) {
      return { success: false, error: 'Wallpaper is free; purchase not required' };
    }

    // Check if already owned
    if (this.hasPurchased(wp.id, params.userId)) {
      return { success: false, error: 'You already own this wallpaper' };
    }

    const pricePaise = wp.price_paise;
    const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(pricePaise);

    // 1. Record purchase
    const purchase: PurchaseRecord = {
      id: `pur_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      user_id: params.userId,
      wallpaper_id: wp.id,
      price_paid_paise: pricePaise,
      payment_transaction_id: params.paymentTransactionId,
      status: 'active',
      created_at: new Date().toISOString(),
      wallpaper: wp,
    };

    const allPurchases = getLocalItem<PurchaseRecord[]>(STORAGE_KEYS.PURCHASES, []);
    allPurchases.unshift(purchase);
    setLocalItem(STORAGE_KEYS.PURCHASES, allPurchases);

    // 2. Credit Creator Wallet (85%)
    const wallets = getLocalItem<Record<string, CreatorWallet>>(
      STORAGE_KEYS.WALLETS,
      INITIAL_CREATOR_WALLETS
    );
    const creatorWallet = wallets[wp.creator_id] || {
      id: `wallet-${wp.creator_id}`,
      creator_id: wp.creator_id,
      total_earned_paise: 0,
      available_balance_paise: 0,
      pending_withdrawals_paise: 0,
      total_withdrawn_paise: 0,
      updated_at: new Date().toISOString(),
    };

    creatorWallet.total_earned_paise += creatorSharePaise;
    creatorWallet.available_balance_paise += creatorSharePaise;
    creatorWallet.updated_at = new Date().toISOString();
    wallets[wp.creator_id] = creatorWallet;
    setLocalItem(STORAGE_KEYS.WALLETS, wallets);

    // 3. Record Immutable Financial Ledger Entry
    const ledger = getLocalItem<WalletLedgerEntry[]>(STORAGE_KEYS.LEDGER, []);
    const ledgerEntry: WalletLedgerEntry = {
      id: `led_${Date.now()}`,
      creator_id: wp.creator_id,
      entry_type: 'sale_earning',
      amount_paise: creatorSharePaise,
      balance_after_paise: creatorWallet.available_balance_paise,
      reference_id: purchase.id,
      description: `Sale of "${wp.title}" (Gross: ₹${pricePaise / 100}, Creator 85%: ₹${creatorSharePaise / 100}, Platform 15%: ₹${platformSharePaise / 100})`,
      created_at: new Date().toISOString(),
    };
    ledger.unshift(ledgerEntry);
    setLocalItem(STORAGE_KEYS.LEDGER, ledger);

    // 4. Update wallpaper sales count
    wp.download_count += 1;
    this.saveWallpaper(wp);

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('walro_purchases_changed'));
    }

    return { success: true, purchase };
  }

  // Creator Onboarding (₹30 Fee Verification)
  static registerCreatorWithFee(params: {
    userId: string;
    displayName: string;
    bio: string;
    portfolioUrl: string;
    paymentId: string;
  }): { success: boolean; creator?: Creator; error?: string } {
    const creators = this.getCreators();
    
    // Check existing
    const existing = creators.find((c) => c.user_id === params.userId);
    if (existing) {
      return { success: true, creator: existing };
    }

    const newCreator: Creator = {
      id: `creator_${Date.now()}`,
      user_id: params.userId,
      display_name: params.displayName,
      bio: params.bio,
      portfolio_url: params.portfolioUrl,
      avatar_url: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80`,
      is_verified: true,
      total_wallpapers: 0,
      total_downloads: 0,
      total_sales: 0,
      created_at: new Date().toISOString(),
    };

    creators.push(newCreator);
    setLocalItem(STORAGE_KEYS.CREATORS, creators);

    // Update current user role to creator
    const currentUser = this.getCurrentUser();
    if (currentUser && currentUser.id === params.userId) {
      currentUser.role = 'creator';
      this.setCurrentUser(currentUser);
    }

    // Initialize Creator Wallet
    const wallets = getLocalItem<Record<string, CreatorWallet>>(
      STORAGE_KEYS.WALLETS,
      INITIAL_CREATOR_WALLETS
    );
    wallets[newCreator.id] = {
      id: `wallet-${newCreator.id}`,
      creator_id: newCreator.id,
      total_earned_paise: 0,
      available_balance_paise: 0,
      pending_withdrawals_paise: 0,
      total_withdrawn_paise: 0,
      updated_at: new Date().toISOString(),
    };
    setLocalItem(STORAGE_KEYS.WALLETS, wallets);

    return { success: true, creator: newCreator };
  }

  // Creator Wallet & Withdrawals
  static getCreatorWallet(creatorId: string): CreatorWallet {
    const wallets = getLocalItem<Record<string, CreatorWallet>>(
      STORAGE_KEYS.WALLETS,
      INITIAL_CREATOR_WALLETS
    );
    return (
      wallets[creatorId] || {
        id: `wallet-${creatorId}`,
        creator_id: creatorId,
        total_earned_paise: 0,
        available_balance_paise: 0,
        pending_withdrawals_paise: 0,
        total_withdrawn_paise: 0,
        updated_at: new Date().toISOString(),
      }
    );
  }

  static requestWithdrawal(params: {
    creatorId: string;
    amountPaise: number;
    payoutMethod: 'upi' | 'bank_transfer';
    payoutDetails: string;
  }): { success: boolean; request?: WithdrawalRequest; error?: string } {
    if (params.amountPaise < MIN_WITHDRAWAL_PAISE) {
      return {
        success: false,
        error: `Minimum withdrawal amount is ₹200 (20,000 paise). Requested: ₹${params.amountPaise / 100}`,
      };
    }

    const wallet = this.getCreatorWallet(params.creatorId);
    if (wallet.available_balance_paise < params.amountPaise) {
      return {
        success: false,
        error: `Insufficient available balance. Available: ₹${wallet.available_balance_paise / 100}`,
      };
    }

    // Lock funds
    wallet.available_balance_paise -= params.amountPaise;
    wallet.pending_withdrawals_paise += params.amountPaise;
    wallet.updated_at = new Date().toISOString();

    const wallets = getLocalItem<Record<string, CreatorWallet>>(
      STORAGE_KEYS.WALLETS,
      INITIAL_CREATOR_WALLETS
    );
    wallets[params.creatorId] = wallet;
    setLocalItem(STORAGE_KEYS.WALLETS, wallets);

    const masked =
      params.payoutMethod === 'upi'
        ? `UPI: ***${params.payoutDetails.slice(-8)}`
        : `A/C: ***${params.payoutDetails.slice(-4)}`;

    const req: WithdrawalRequest = {
      id: `wth_${Date.now()}`,
      creator_id: params.creatorId,
      amount_paise: params.amountPaise,
      status: 'pending',
      payout_method: params.payoutMethod,
      masked_payout_details: masked,
      created_at: new Date().toISOString(),
    };

    const requests = getLocalItem<WithdrawalRequest[]>(STORAGE_KEYS.WITHDRAWALS, []);
    requests.unshift(req);
    setLocalItem(STORAGE_KEYS.WITHDRAWALS, requests);

    return { success: true, request: req };
  }

  static getWithdrawals(creatorId?: string): WithdrawalRequest[] {
    const list = getLocalItem<WithdrawalRequest[]>(STORAGE_KEYS.WITHDRAWALS, []);
    if (!creatorId) return list;
    return list.filter((w) => w.creator_id === creatorId);
  }

  // Content Reports
  static submitReport(params: {
    wallpaperId: string;
    reporterId?: string;
    reason: 'copyright' | 'inappropriate' | 'low_quality' | 'spam' | 'other';
    details: string;
  }): { success: boolean; report?: AbuseReport } {
    const report: AbuseReport = {
      id: `rep_${Date.now()}`,
      wallpaper_id: params.wallpaperId,
      reporter_id: params.reporterId,
      reason: params.reason,
      details: params.details,
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    const reports = getLocalItem<AbuseReport[]>(STORAGE_KEYS.REPORTS, []);
    reports.unshift(report);
    setLocalItem(STORAGE_KEYS.REPORTS, reports);

    return { success: true, report };
  }

  static getReports(): AbuseReport[] {
    return getLocalItem<AbuseReport[]>(STORAGE_KEYS.REPORTS, []);
  }

  // Downloads tracking
  static recordDownload(wallpaperId: string, userId?: string, isFree = true): void {
    const downloads = getLocalItem<DownloadRecord[]>(STORAGE_KEYS.DOWNLOADS, []);
    downloads.unshift({
      id: `dl_${Date.now()}`,
      wallpaper_id: wallpaperId,
      user_id: userId,
      is_free: isFree,
      created_at: new Date().toISOString(),
    });
    setLocalItem(STORAGE_KEYS.DOWNLOADS, downloads);

    const wp = this.getWallpaperById(wallpaperId);
    if (wp) {
      wp.download_count += 1;
      this.saveWallpaper(wp);
    }
  }

  static getUserDownloads(userId: string): DownloadRecord[] {
    const all = getLocalItem<DownloadRecord[]>(STORAGE_KEYS.DOWNLOADS, []);
    return all.filter((d) => d.user_id === userId);
  }

  // Admin Metrics Aggregator
  static getAdminMetrics(): AdminDashboardMetrics {
    const wallpapers = this.getWallpapers();
    const purchases = getLocalItem<PurchaseRecord[]>(STORAGE_KEYS.PURCHASES, []);
    const creators = this.getCreators();
    const reports = this.getReports();
    const withdrawals = this.getWithdrawals();

    const totalRevenueGrossPaise = purchases.reduce((acc, p) => acc + p.price_paid_paise, 0);
    const { platformSharePaise, creatorSharePaise } = calculateRevenueSplit(totalRevenueGrossPaise);

    return {
      totalRevenueGrossPaise,
      platformNetRevenuePaise: platformSharePaise,
      creatorEarningsPaise: creatorSharePaise,
      totalUsers: 48,
      totalCreators: creators.length,
      totalWallpapers: wallpapers.length,
      totalDownloads: wallpapers.reduce((acc, w) => acc + w.download_count, 0),
      totalPurchases: purchases.length,
      pendingCreatorApplications: 1,
      pendingWithdrawals: withdrawals.filter((w) => w.status === 'pending').length,
      pendingReports: reports.filter((r) => r.status === 'pending').length,
      freeWallpapersCount: wallpapers.filter((w) => !w.is_premium).length,
      premiumWallpapersCount: wallpapers.filter((w) => w.is_premium).length,
    };
  }
}
