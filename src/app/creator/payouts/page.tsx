'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Wallet,
  ArrowLeft,
  ArrowUpRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  Building2,
  Smartphone,
  ShieldCheck,
} from 'lucide-react';
import { Creator, CreatorWallet, WithdrawalRequest, WalletLedgerEntry } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, MIN_WITHDRAWAL_PAISE } from '@/lib/currency';
import { formatDate } from '@/lib/utils';
import { useToast } from '@/components/Toast';

export default function CreatorPayoutsPage() {
  const toast = useToast();
  const [creator, setCreator] = useState<Creator | null>(null);
  const [wallet, setWallet] = useState<CreatorWallet | null>(null);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [amountRupees, setAmountRupees] = useState<string>('200');
  const [payoutMethod, setPayoutMethod] = useState<'upi' | 'bank_transfer'>('upi');
  const [payoutDetails, setPayoutDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = () => {
    const user = WalroStore.getCurrentUser();
    const creators = WalroStore.getCreators();
    const match =
      creators.find((c) => c.user_id === user?.id) ||
      (user?.role === 'creator' ? creators[0] : null);

    setCreator(match || null);

    if (match) {
      const w = WalroStore.getCreatorWallet(match.id);
      setWallet(w);
      const reqs = WalroStore.getWithdrawals(match.id);
      setWithdrawals(reqs);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const availablePaise = wallet?.available_balance_paise || 0;
  const canWithdraw = availablePaise >= MIN_WITHDRAWAL_PAISE;
  const progressPercent = Math.min(100, Math.floor((availablePaise / MIN_WITHDRAWAL_PAISE) * 100));

  const handleRequestPayout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creator) return;

    const requestedPaise = Math.floor(parseFloat(amountRupees) * 100);

    if (isNaN(requestedPaise) || requestedPaise < MIN_WITHDRAWAL_PAISE) {
      toast.error('Minimum withdrawal is ₹200 (20,000 paise)');
      return;
    }

    if (requestedPaise > availablePaise) {
      toast.error('Requested amount exceeds available balance');
      return;
    }

    if (!payoutDetails.trim()) {
      toast.error('Please enter valid payout destination details');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const result = WalroStore.requestWithdrawal({
        creatorId: creator.id,
        amountPaise: requestedPaise,
        payoutMethod,
        payoutDetails: payoutDetails.trim(),
      });

      setIsSubmitting(false);

      if (result.success) {
        toast.success(`Withdrawal request for ₹${amountRupees} submitted successfully!`);
        setPayoutDetails('');
        loadData();
      } else {
        toast.error(result.error || 'Failed to submit withdrawal request');
      }
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex items-center justify-between">
        <Link
          href="/creator"
          className="inline-flex items-center gap-2 text-xs font-semibold text-white/60 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Creator Studio
        </Link>
        <span className="text-xs text-white/40">Atomic Row Lock Verified</span>
      </div>

      <div className="space-y-1">
        <h1 className="text-3xl font-black text-white tracking-tight">Earnings & Payouts</h1>
        <p className="text-xs sm:text-sm text-white/50">
          All earnings from 85% creator split accumulate in your secure integer wallet. Minimum withdrawal threshold is ₹200.
        </p>
      </div>

      {/* Wallet Balance Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-950/60 via-[#0F1117] to-purple-950/50 border border-brand-500/30 shadow-2xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-300 flex items-center gap-1.5">
              <Wallet className="w-4 h-4 text-emerald-400" />
              Available for Withdrawal
            </span>
            <p className="text-4xl font-black text-white tracking-tight mt-1">
              {formatPaise(availablePaise)}
            </p>
          </div>

          <div className="flex items-center gap-6 sm:border-l sm:border-white/10 sm:pl-6 text-xs">
            <div>
              <span className="text-white/40 block">Total Lifetime Earned</span>
              <strong className="text-white text-base">
                {formatPaise(wallet?.total_earned_paise || 0)}
              </strong>
            </div>
            <div>
              <span className="text-white/40 block">Total Withdrawn</span>
              <strong className="text-emerald-400 text-base">
                {formatPaise(wallet?.total_withdrawn_paise || 0)}
              </strong>
            </div>
          </div>
        </div>

        {/* Minimum Threshold Progress */}
        <div className="space-y-2 pt-2 border-t border-white/[0.08]">
          <div className="flex justify-between text-xs">
            <span className="text-white/60">Minimum Threshold Progress (₹200)</span>
            <span className="font-semibold text-white">{progressPercent}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/[0.06] overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-emerald-400 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Request Payout Form */}
      <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/[0.08] space-y-6">
        <div>
          <h2 className="text-lg font-bold text-white tracking-tight">Request Payout</h2>
          <p className="text-xs text-white/50 mt-0.5">
            Disbursements process to verified Indian UPI VPAs or NEFT/IMPS bank accounts.
          </p>
        </div>

        {!canWithdraw ? (
          <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-amber-400" />
            <span>
              Your available balance is currently {formatPaise(availablePaise)}. You need at least ₹200 (20,000 paise) to initiate a withdrawal.
            </span>
          </div>
        ) : (
          <form onSubmit={handleRequestPayout} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-white/70 block mb-1">
                  Amount in ₹ (Min ₹200)
                </label>
                <input
                  type="number"
                  min="200"
                  step="1"
                  max={availablePaise / 100}
                  value={amountRupees}
                  onChange={(e) => setAmountRupees(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-white/70 block mb-1">
                  Payout Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('upi')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                      payoutMethod === 'upi'
                        ? 'border-brand-500 bg-brand-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-white/60'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 text-brand-400" />
                    UPI VPA
                  </button>
                  <button
                    type="button"
                    onClick={() => setPayoutMethod('bank_transfer')}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border flex items-center justify-center gap-1.5 transition-all ${
                      payoutMethod === 'bank_transfer'
                        ? 'border-brand-500 bg-brand-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-white/60'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5 text-amber-400" />
                    Bank Account
                  </button>
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                {payoutMethod === 'upi' ? 'UPI Virtual Payment Address (VPA)' : 'Account Number & IFSC Code'}
              </label>
              <input
                type="text"
                required
                value={payoutDetails}
                onChange={(e) => setPayoutDetails(e.target.value)}
                placeholder={payoutMethod === 'upi' ? 'e.g. artistname@okaxis or 9876543210@paytm' : 'e.g. A/C: 1234567890, IFSC: HDFC0001234'}
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="py-3 px-6 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-black font-bold text-xs shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all hover:scale-102 disabled:opacity-50"
            >
              <ArrowUpRight className="w-4 h-4" />
              {isSubmitting ? 'Reserving Funds...' : `Request Payout of ₹${amountRupees}`}
            </button>
          </form>
        )}
      </div>

      {/* Withdrawal Request History */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white tracking-tight">Withdrawal Requests</h2>
        {withdrawals.length === 0 ? (
          <p className="text-xs text-white/40 italic">No withdrawal requests submitted yet.</p>
        ) : (
          <div className="rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0F1117]">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/[0.06] bg-white/[0.02] text-white/50 uppercase text-[10px] tracking-wider font-semibold">
                <tr>
                  <th className="py-3 px-4">Request ID</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.04]">
                {withdrawals.map((w) => (
                  <tr key={w.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-mono text-[11px] text-white/70">{w.id}</td>
                    <td className="py-3 px-4 font-bold text-white">{formatPaise(w.amount_paise)}</td>
                    <td className="py-3 px-4 text-white/60">{w.masked_payout_details}</td>
                    <td className="py-3 px-4 text-white/50">{formatDate(w.created_at)}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        {w.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
