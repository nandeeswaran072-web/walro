export type UserRole = 'user' | 'creator' | 'admin';
export type AccountStatus = 'active' | 'suspended';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export type WallpaperStatus = 'published' | 'draft' | 'hidden' | 'flagged';
export type WithdrawalStatus = 'pending' | 'approved' | 'processing' | 'completed' | 'rejected' | 'failed';
export type TransactionType = 'creator_registration' | 'wallpaper_purchase' | 'refund' | 'creator_payout';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'refunded' | 'refund_requested' | 'disputed' | 'cancelled';
export type ReportStatus = 'pending' | 'investigating' | 'resolved' | 'dismissed';
export type PaymentProvider = 'razorpay' | 'stripe' | 'google_play' | 'sandbox';

export interface UserProfile {
  id: string;
  email: string;
  username?: string;
  full_name: string;
  avatar_url: string;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
  updated_at?: string;
}

export interface Creator {
  id: string;
  display_name: string;
  bio: string;
  portfolio_url: string;
  avatar_url: string;
  is_verified: boolean;
  total_wallpapers: number;
  total_downloads: number;
  total_sales: number;
  created_at: string;
  user_id?: string;
  monthly_fee_paise?: number; // 3000 paise (₹30)
  subscription_status?: 'active' | 'due' | 'unpaid';
  subscription_renews_at?: string;
  subscription_id?: string;
}

export interface CreatorApplication {
  id: string;
  user_id: string;
  display_name: string;
  email: string;
  bio: string;
  portfolio_url: string;
  payment_status: TransactionStatus;
  payment_id?: string;
  registration_fee_paise: number;
  application_status: ApplicationStatus;
  admin_notes?: string;
  created_at: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  display_order: number;
  is_hidden: boolean;
  created_at?: string;
}

export interface Wallpaper {
  id: string;
  creator_id: string;
  category_id: string;
  title: string;
  description: string;
  is_premium: boolean;
  price_paise: number; // 0 for free, or 1000, 2000, 3000, 4000, 5000, 7500, 10000
  preview_url: string;
  thumbnail_url: string;
  original_storage_path: string;
  width: number;
  height: number;
  file_size_bytes: number;
  mime_type: string;
  download_count: number;
  view_count: number;
  favorite_count: number;
  is_featured: boolean;
  is_trending: boolean;
  status: WallpaperStatus;
  created_at: string;
  tags?: string[];
  creator?: Creator;
  category?: Category;
}

export interface PurchaseRecord {
  id: string;
  user_id: string;
  wallpaper_id: string;
  price_paid_paise: number;
  payment_transaction_id: string;
  status: 'active' | 'refunded' | 'revoked';
  refunded_at?: string;
  refund_reason?: string;
  created_at: string;
  wallpaper?: Wallpaper;
}

export interface PaymentTransaction {
  id: string;
  user_id: string;
  transaction_type: TransactionType;
  amount_paise: number;
  currency: string;
  status: TransactionStatus;
  provider: PaymentProvider;
  provider_order_id?: string;
  provider_payment_id?: string;
  provider_signature?: string;
  idempotency_key?: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface CreatorWallet {
  id: string;
  creator_id: string;
  total_earned_paise: number;
  available_balance_paise: number;
  pending_withdrawals_paise: number;
  total_withdrawn_paise: number;
  updated_at: string;
}

export interface WalletLedgerEntry {
  id: string;
  creator_id: string;
  entry_type: 'sale_earning' | 'withdrawal_lock' | 'withdrawal_success' | 'withdrawal_refund' | 'adjustment' | 'platform_fee' | 'refund_debit';
  amount_paise: number; // positive for credit, negative for debit
  balance_after_paise: number;
  reference_id?: string;
  description: string;
  metadata?: Record<string, any>;
  created_at: string;
}

export interface WithdrawalRequest {
  id: string;
  creator_id: string;
  amount_paise: number; // Min 20,000 paise (₹200)
  status: WithdrawalStatus;
  payout_method: 'upi' | 'bank_transfer';
  masked_payout_details: string;
  admin_notes?: string;
  created_at: string;
  reviewed_at?: string;
  creator?: Creator;
}

export interface AbuseReport {
  id: string;
  reporter_id?: string;
  wallpaper_id: string;
  reason: 'copyright' | 'inappropriate' | 'low_quality' | 'spam' | 'other';
  details: string;
  status: ReportStatus;
  admin_notes?: string;
  created_at: string;
  wallpaper?: Wallpaper;
}

export interface DownloadRecord {
  id: string;
  user_id?: string;
  wallpaper_id: string;
  is_free: boolean;
  created_at: string;
  wallpaper?: Wallpaper;
}

export interface AdminDashboardMetrics {
  totalRevenueGrossPaise: number;
  platformNetRevenuePaise: number;
  creatorEarningsPaise: number;
  totalUsers: number;
  totalCreators: number;
  totalWallpapers: number;
  totalDownloads: number;
  totalPurchases: number;
  pendingCreatorApplications: number;
  pendingWithdrawals: number;
  pendingReports: number;
  freeWallpapersCount: number;
  premiumWallpapersCount: number;
}
