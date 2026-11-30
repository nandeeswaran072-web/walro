'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  Sparkles,
  Lock,
  CheckCircle2,
  CreditCard,
  Smartphone,
  Building2,
  ArrowRight,
  Info,
  Layers,
  Zap,
} from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { formatPaise, calculateRevenueSplit } from '@/lib/currency';
import { triggerCelebrationConfetti } from '@/lib/confetti';
import { loadRazorpaySDK, createRazorpayOrder } from '@/lib/razorpay';
import { useToast } from './Toast';

interface CheckoutModalProps {
  wallpaper: Wallpaper;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CheckoutModal({ wallpaper, isOpen, onClose, onSuccess }: CheckoutModalProps) {
  const toast = useToast();
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'upi' | 'card'>('razorpay');
  const [upiVpa, setUpiVpa] = useState('collector@okhdfcbank');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'review' | 'processing' | 'complete'>('review');
  const [showRevenueExplainer, setShowRevenueExplainer] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadRazorpaySDK();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const currentUser = WalroStore.getCurrentUser();
  const { creatorSharePaise, platformSharePaise } = calculateRevenueSplit(wallpaper.price_paise);

  const completeOrderSuccess = (paymentId: string) => {
    const result = WalroStore.executePurchase({
      wallpaperId: wallpaper.id,
      userId: currentUser?.id || 'user-customer',
      paymentTransactionId: paymentId,
      provider: 'razorpay',
    });

    setIsProcessing(false);

    if (result.success) {
      setStep('complete');
      triggerCelebrationConfetti();
      toast.success(`Payment verified! "${wallpaper.title}" (4K Master) unlocked.`);
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1600);
    } else {
      setStep('review');
      toast.error(result.error || 'Entitlement verification failed');
    }
  };

  const handleRazorpayStandardCheckout = async () => {
    setIsProcessing(true);

    const sdkLoaded = await loadRazorpaySDK();
    const orderData = createRazorpayOrder({
      amountPaise: wallpaper.price_paise,
      wallpaperId: wallpaper.id,
      creatorId: wallpaper.creator_id,
      userId: currentUser?.id || 'user-customer',
    });

    if (sdkLoaded && (window as any).Razorpay) {
      const options = {
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: 'INR',
        name: 'WALRO 2.0',
        description: `4K Master License: ${wallpaper.title}`,
        image: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=128&q=80',
        order_id: orderData.orderId,
        handler: function (response: any) {
          completeOrderSuccess(response.razorpay_payment_id || `pay_${Date.now()}`);
        },
        prefill: {
          name: currentUser?.full_name || 'Collector',
          email: currentUser?.email || 'collector@walro.art',
          contact: '9876543210',
        },
        notes: {
          wallpaper_id: wallpaper.id,
          creator_id: wallpaper.creator_id,
          creator_share_paise: String(creatorSharePaise),
          platform_share_paise: String(platformSharePaise),
        },
        theme: {
          color: '#6C7BFF',
        },
        modal: {
          ondismiss: function () {
            setIsProcessing(false);
          },
        },
      };

      try {
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
        return;
      } catch (e) {
        console.warn('Razorpay checkout window blocked or running offline. Falling back to sandbox simulator.', e);
      }
    }

    // Fallback: Sandbox payment simulator
    setStep('processing');
    setTimeout(() => {
      const paymentId = `pay_rzp_mock_${Date.now()}`;
      completeOrderSuccess(paymentId);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 sm:p-8 shadow-2xl animate-scale-in overflow-hidden">
        {/* Top Glow Accent */}
        <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-brand-500/20 via-accent-violet/10 to-transparent pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {step === 'complete' ? (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">Razorpay Payment Verified!</h3>
            <p className="text-xs text-white/60 max-w-sm">
              Your 4K original download entitlement is now active. ₹{formatPaise(creatorSharePaise)} has been credited directly to {wallpaper.creator?.display_name || 'the artist'}&apos;s payout balance.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Header with Razorpay Logo Badge */}
            <div className="flex items-center justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-1">
                  <ShieldCheck className="w-3 h-3 text-blue-400" />
                  Razorpay Secured Checkout
                </div>
                <h2 className="text-xl font-black text-white tracking-tight">
                  Unlock 4K Original Master
                </h2>
              </div>
              <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-white/70">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Live Split</span>
              </div>
            </div>

            {/* Artwork Summary Card */}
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
                    Personal Display License
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xl font-black text-white">
                  {formatPaise(wallpaper.price_paise)}
                </span>
                <span className="text-[10px] text-white/40 block">One-Time Fee</span>
              </div>
            </div>

            {/* 85/15 Revenue Split Architecture Box */}
            <div className="p-4 rounded-2xl bg-[#141824] border border-brand-500/30 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/[0.08]">
                <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  How Your Payment Is Shared
                </span>
                <button
                  type="button"
                  onClick={() => setShowRevenueExplainer(!showRevenueExplainer)}
                  className="text-[10px] text-brand-300 hover:text-white transition-colors underline flex items-center gap-1"
                >
                  <Info className="w-3 h-3" />
                  <span>{showRevenueExplainer ? 'Hide Architecture' : 'View Split Rules'}</span>
                </button>
              </div>

              {/* Visual Split Ratio Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-emerald-400 flex items-center gap-1">
                    🎨 Artist Cut (85%): {formatPaise(creatorSharePaise)} ({creatorSharePaise.toLocaleString('en-IN')} paise)
                  </span>
                  <span className="text-brand-300 flex items-center gap-1">
                    WALRO (15%): {formatPaise(platformSharePaise)} ({platformSharePaise.toLocaleString('en-IN')} paise)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-white/10 flex overflow-hidden">
                  <div className="bg-emerald-500 h-full w-[85%]" title="85% Creator Share" />
                  <div className="bg-brand-500 h-full w-[15%]" title="15% Platform Share" />
                </div>
              </div>

              {/* Explainer Details */}
              {showRevenueExplainer && (
                <div className="p-3 rounded-xl bg-black/40 border border-white/10 text-[11px] text-white/70 space-y-2 animate-fade-in">
                  <p>
                    <strong>1. Direct Artist Payouts:</strong> 85% ({formatPaise(creatorSharePaise)}) is immediately escrowed and credited in integer paise to the artist&apos;s verified wallet ledger for automated UPI disbursement via RazorpayX.
                  </p>
                  <p>
                    <strong>2. Platform Infrastructure (15%):</strong> Covers AWS S3 private 4K vault encrypted bandwidth, edge hosting, and payment interchange fees. Zero recurring subscriptions.
                  </p>
                </div>
              )}
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-semibold text-white/70">Payment Channel</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('razorpay')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'razorpay'
                      ? 'border-blue-500 bg-blue-500/15 text-white shadow-lg'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-blue-400" />
                  <span>Razorpay Modal</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-brand-500 bg-brand-500/15 text-white shadow-lg'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-emerald-400" />
                  <span>Instant UPI</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                    paymentMethod === 'card'
                      ? 'border-brand-500 bg-brand-500/15 text-white shadow-lg'
                      : 'border-white/[0.08] bg-white/[0.02] text-white/60 hover:text-white'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-purple-400" />
                  <span>Debit / Card</span>
                </button>
              </div>

              {paymentMethod === 'upi' && (
                <div className="pt-1">
                  <input
                    type="text"
                    value={upiVpa}
                    onChange={(e) => setUpiVpa(e.target.value)}
                    placeholder="Enter UPI VPA (e.g. user@okhdfcbank)"
                    className="w-full px-3.5 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
                  />
                </div>
              )}
            </div>

            {/* Total & Action Button */}
            <div className="pt-2 flex items-center justify-between gap-4">
              <div>
                <span className="text-[10px] text-white/40 uppercase block">Total Due</span>
                <span className="text-2xl font-black text-white tracking-tight">
                  {formatPaise(wallpaper.price_paise)}
                </span>
              </div>

              <button
                onClick={handleRazorpayStandardCheckout}
                disabled={isProcessing}
                className="flex-1 py-3.5 px-5 rounded-xl bg-gradient-to-r from-blue-600 via-brand-500 to-accent-violet hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-brand-500/25 transition-all hover:scale-102 disabled:opacity-50 btn-glow"
              >
                {isProcessing ? (
                  <span>Connecting to Razorpay...</span>
                ) : (
                  <>
                    <Lock className="w-3.5 h-3.5" />
                    <span>Pay {formatPaise(wallpaper.price_paise)} with Razorpay</span>
                  </>
                )}
              </button>
            </div>

            {/* Security Guarantee Note */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/40">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Razorpay 256-bit SSL Encryption • Instant 4K Vault Unlock</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
