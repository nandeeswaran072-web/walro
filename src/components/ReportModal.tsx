'use client';

import React, { useState } from 'react';
import { X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { Wallpaper } from '@/lib/types';
import { WalroStore } from '@/lib/store';
import { useToast } from './Toast';

interface ReportModalProps {
  wallpaper: Wallpaper;
  isOpen: boolean;
  onClose: () => void;
}

export function ReportModal({ wallpaper, isOpen, onClose }: ReportModalProps) {
  const toast = useToast();
  const [reason, setReason] = useState<'copyright' | 'inappropriate' | 'low_quality' | 'spam' | 'other'>('copyright');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentUser = WalroStore.getCurrentUser();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.trim()) {
      toast.error('Please provide brief details or proof for your report');
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      WalroStore.submitReport({
        wallpaperId: wallpaper.id,
        reporterId: currentUser?.id,
        reason,
        details: details.trim(),
      });

      setIsSubmitting(false);
      toast.success('Report submitted to WALRO moderation team for immediate review.');
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 shadow-2xl animate-scale-in">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Report Content</h3>
              <p className="text-xs text-white/50 truncate max-w-[260px]">
                Wallpaper: {wallpaper.title}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Reason for Report
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as any)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500"
              >
                <option value="copyright" className="bg-[#0F1117]">Copyright Infringement (DMCA)</option>
                <option value="inappropriate" className="bg-[#0F1117]">Inappropriate / Prohibited Content</option>
                <option value="low_quality" className="bg-[#0F1117]">Low Resolution / Fake 4K Asset</option>
                <option value="spam" className="bg-[#0F1117]">Spam or Deceptive Information</option>
                <option value="other" className="bg-[#0F1117]">Other Policy Violation</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/70 block mb-1">
                Details & Verification Link *
              </label>
              <textarea
                required
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Explain the infringement or issue (e.g., link to your original artwork, proof of ownership, or policy concern)..."
                className="w-full px-3 py-2 text-xs rounded-xl bg-white/[0.04] border border-white/[0.08] text-white focus:outline-none focus:border-brand-500 resize-none"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/25 transition-all disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
