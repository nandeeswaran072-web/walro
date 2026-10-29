'use client';

import React, { useState } from 'react';
import { X, ShieldCheck, Sparkles, Lock, CheckCircle2, CreditCard, Smartphone, Building2 } from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, calculateRevenueSplit } from '@/lib/currency';
import { triggerCelebrationConfetti } from '@/lib/confetti';
import { useToast } from './Toast';

interface CheckoutModalProps {
  wallpaper: Wallpaper;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ wallpaper, isOpen, onClose, onSuccess }: CheckoutModalProps) {
  const toast = useToast();
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'netbanking'>('upi');
  const [upiId, setUpiId] = useState('user@okaxis');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'review' | 'processing' | 'complete'>('review');

  if (!isOpen) return null;

  const currentUser = WalroStore.getCurrentUser();
  const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(wallpaper.price_paise);

  const handleConfirmPurchase = async () => {
    setIsProcessing(true);
    setStep('processing');

    // Simulate verified server-side gateway transaction verification
    setTimeout(() => {
      const txId = `tx_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const result = WalroStore.executePurchase({
        wallpaperId: wallpaper.id,
        userId: currentUser?.id || 'user-customer',
        paymentTransactionId: txId,
        provider: 'sandbox',
      });

      setIsProcessing(false);

      if (result.success) {
        setStep('complete');
        triggerCelebrationConfetti();
        toast.success(`Successfully unlocked "${wallpaper.title}"! Original 4K is ready.`);
        setTimeout(() => {
          onSuccess();
          onClose();
        }, 1800);
      } else {
        setStep('review');
        toast.error(result.error || 'Payment failed');
      }
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 sm:p-8 shadow-2xl animate-scale-in overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'complete' ? (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">Payment Verified!</h3>
            <p className="text-xs text-white/60 max-w-sm">
              Your 4K original download entitlement has been activated. Added to your personal library permanently.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Header */}
            <div>
              <span className="text-[10px] font-bold tracking-widest text-brand-400 uppercase">
                Secure Individual Checkout
              </span>
              <h2 className="text-xl font-bold text-white tracking-tight mt-0.5">
                Unlock 4K Original Artwork
              </h2>
            </div>

            {/* Item Card */}
            <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={wallpaper.thumbnail_url}
                alt={wallpaper.title}
                className="w-16 h-20 rounded-xl object-cover ring-1 ring-white/10"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-white truncate">{wallpaper.title}</h4>
                <p className="text-xs text-white/50 truncate">by {wallpaper.creator?.display_name}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/[0.06] text-white/60">
                    {wallpaper.width}x{wallpaper.height} 4K
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                    Personal License
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-white">
                  {formatPaise(wallpaper.price_paise)}
                </span>
              </div>
            </div>

            {/* 85/15 Revenue Split Breakdown Box */}
            <div className="p-3.5 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-xs space-y-2">
              <div className="flex items-center justify-between text-white/70">
                <span className="flex items-center gap-1.5 text-white/90 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Creator Royalty (85%)
                </span>
                <span className="font-bold text-emerald-400">
                  {formatPaise(creatorSharePaise)}
                </span>
              </div>
              <div className="flex items-center justify-between text-white/50 text-[11px]">
                <span>Platform & Infrastructure Fee (15%)</span>
                <span>{formatPaise(platformSharePaise)}</span>
              </div>
              <p className="text-[10px] text-white/40 pt-1 border-t border-white/[0.06]">
                WALRO operates with integer paise ledger arithmetic. Funds transfer directly to creator upon verified delivery.
              </p>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-3">
              <label className="text-xs font-semibold text-white/70">Select Payment Method</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-brand-500 bg-brand-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-brand-400" />
                  <span>UPI / QR</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-brand-500 bg-brand-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-purple-400" />
                  <span>Cards</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('netbanking')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'netbanking'
                      ? 'border-brand-500 bg-brand-500/15 text-white'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <Building2 className="w-4 h-4 text-amber-400" />
                  <span>NetBanking</span>
                </button>
              </div>

              {paymentMethod === 'upi' && (
                <div className="pt-1">
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="Enter VPA / UPI ID (e.g. name@upi)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              )}
            </div>

            {/* Total & Action Button */}
            <div className="pt-2 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-white/40 uppercase block">Total Due</span>
                <span className="text-xl font-bold text-white tracking-tight">
                  {formatPaise(wallpaper.price_paise)}
                </span>
              </div>

              <button
                onClick={handleConfirmPurchase}
                disabled={isProcessing}
                className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-violet hover:from-brand-600 hover:to-accent-purple text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-brand-500/25 transition-all hover:scale-102 disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Verifying Transaction...</span>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    Pay {formatPaise(wallpaper.price_paise)} & Unlock 4K
                  </>
                )}
              </button>
            </div>

            {/* Security Guarantee Note */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/40">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>48-Hour Refund Protection • Encrypted Server Verification</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
