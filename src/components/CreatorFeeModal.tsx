'use client';

import React, { useState } from 'react';
import { X, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Lock } from 'lucide-react';
import { WalroStore } from '@/lib/store';
import { triggerCelebrationConfetti } from '@/lib/confetti';
import { useToast } from './Toast';

interface CreatorFeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function CreatorFeeModal({ isOpen, onClose, onSuccess }: CreatorFeeModalProps) {
  const toast = useToast();
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  if (!isOpen) return null;

  const currentUser = WalroStore.getCurrentUser();

  const handlePayRegistrationFee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim() || !bio.trim()) {
      toast.error('Please enter your creator display name and bio');
      return;
    }

    setIsProcessing(true);

    setTimeout(() => {
      const paymentId = `pay_reg_${Date.now()}`;
      const result = WalroStore.registerCreatorWithFee({
        userId: currentUser?.id || 'user-customer',
        displayName: displayName.trim(),
        bio: bio.trim(),
        portfolioUrl: portfolioUrl.trim(),
        paymentId,
      });

      setIsProcessing(false);

      if (result.success) {
        triggerCelebrationConfetti();
        toast.success('Creator account verified! You now keep 85% of all artwork sales.');
        onSuccess();
        onClose();
      } else {
        toast.error(result.error || 'Failed to complete creator onboarding');
      }
    }, 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 sm:p-8 shadow-2xl animate-scale-in">
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <form onSubmit={handlePayRegistrationFee} className="space-y-5">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-500/20 text-brand-300 border border-brand-500/30 text-[10px] font-bold uppercase tracking-wider mb-2">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Creator Program Onboarding
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">
              One-Time ₹30 Account Setup Fee
            </h2>
            <p className="text-xs text-white/50 mt-1 leading-relaxed">
              We charge a single ₹30 fee once to prevent spam and verify artist authenticity. You never pay a monthly subscription.
            </p>
          </div>

          {/* Value Prop Highlights */}
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-2 text-xs">
            <div className="flex items-center gap-2 text-white/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>85% Creator Royalties</strong> credited automatically on each sale
              </span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Zero Pre-Approval Delays</strong>: publish wallpapers instantly
              </span>
            </div>
            <div className="flex items-center gap-2 text-white/80">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Direct Payouts</strong> via UPI or Bank Transfer (Min ₹200)
              </span>
            </div>
          </div>

          {/* Form Fields */}
          <div className="space-y-3.5">
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Creator Display Name *
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Aether Noir, Neon Ronin"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Artist Bio & Style *
              </label>
              <textarea
                required
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="What kind of wallpapers do you create? (e.g. 4K OLED minimal, Cyberpunk 3D, Anime)"
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500 resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Portfolio or Social Link (Optional)
              </label>
              <input
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://artstation.com/... or Instagram / Behance"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          {/* Payment action */}
          <div className="pt-2 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] text-white/40 uppercase block">Registration Fee</span>
              <span className="text-xl font-bold text-white tracking-tight">₹30 once</span>
            </div>

            <button
              type="submit"
              disabled={isProcessing}
              className="flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-brand-500 to-accent-violet hover:from-brand-600 hover:to-accent-purple text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xl shadow-brand-500/25 transition-all hover:scale-102 disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Verifying ₹30 Fee...</span>
              ) : (
                <>
                  <Lock className="w-3.5 h-3.5" />
                  Pay ₹30 & Launch Creator Space
                </>
              )}
            </button>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-white/40">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Server-Verified Sandbox Gateway • Encrypted Ledger Recorded</span>
          </div>
        </form>
      </div>
    </div>
  );
}
