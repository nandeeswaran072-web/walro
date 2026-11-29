/**
 * WALRO Currency & Integer Arithmetic Engine
 * All calculations are strictly performed in integer paise (₹1 = 100 paise)
 * to prevent floating-point rounding errors and ensure financial auditability.
 */

export const MIN_WITHDRAWAL_PAISE = 20000; // ₹200
export const CREATOR_REGISTRATION_FEE_PAISE = 3000; // ₹30
export const CREATOR_SHARE_PERCENT = 0.85; // 85%
export const PLATFORM_SHARE_PERCENT = 0.15; // 15%

export const SUPPORTED_PRICES_PAISE = [
  { label: 'Free', paise: 0 },
  { label: '₹10', paise: 1000 },
  { label: '₹20', paise: 2000 },
  { label: '₹30', paise: 3000 },
  { label: '₹40', paise: 4000 },
  { label: '₹50', paise: 5000 },
  { label: '₹75', paise: 7500 },
  { label: '₹100', paise: 10000 },
] as const;

/**
 * Format integer paise into human-readable Indian Rupee string
 * 0 paise -> "Free"
 * 3000 paise -> "₹30"
 * 2550 paise -> "₹25.50"
 */
export function formatPaise(paise: number, options?: { showFree?: boolean; forceDecimals?: boolean }): string {
  if (paise === 0 && options?.showFree) {
    return 'Free';
  }
  
  const rupees = paise / 100;
  
  if (options?.forceDecimals || (paise !== 0 && paise % 100 !== 0)) {
    return `₹${rupees.toFixed(2)}`;
  }
  
  return `₹${rupees.toLocaleString('en-IN')}`;
}

/**
 * Calculate the verified 85% creator / 15% platform split in integer paise.
 * Preserves the exact total: creator_share + platform_share === amount_paise.
 */
export function calculateRevenueSplit(amountPaise: number): {
  creatorSharePaise: number;
  platformSharePaise: number;
} {
  if (amountPaise <= 0) {
    return { creatorSharePaise: 0, platformSharePaise: 0 };
  }
  
  const creatorSharePaise = Math.floor((amountPaise * 85) / 100);
  const platformSharePaise = amountPaise - creatorSharePaise;
  
  return {
    creatorSharePaise,
    platformSharePaise,
  };
}
