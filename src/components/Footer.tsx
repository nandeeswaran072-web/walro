'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Sparkles, Heart, Zap, Download } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-white/[0.08] bg-[#060709] text-white/70">
      {/* 85/15 Creator Guarantee Banner */}
      <div className="border-b border-white/[0.06] bg-gradient-to-r from-brand-950/40 via-purple-950/30 to-brand-950/40 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                The 85/15 Creator First Pledge
              </h3>
              <p className="text-xs text-white/60 mt-0.5">
                Every sale directly empowers visual artists. Creators receive 85% of net proceeds in audited integer paise.
              </p>
            </div>
          </div>
          <Link
            href="/creator"
            className="px-5 py-2.5 rounded-xl bg-white text-black font-semibold text-xs hover:bg-white/90 transition-all hover:scale-102 shrink-0 shadow-lg"
          >
            Join as a Creator (₹30 Once)
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-accent-violet flex items-center justify-center font-black text-white text-base">
              W
            </div>
            <span className="text-lg font-bold text-white tracking-tight">WALRO</span>
          </div>
          <p className="text-xs text-white/50 leading-relaxed max-w-sm">
            An independent wallpaper discovery and creator-commerce ecosystem. Curating 4K UHD and OLED-optimized artwork from global photographers, 3D artists, and illustrators.
          </p>
          <div className="flex items-center gap-3 pt-2 text-xs text-white/40">
            <span className="flex items-center gap-1">
              <Shield className="w-3.5 h-3.5 text-emerald-400" /> Private 4K Vault
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" /> Integer Paise Ledger
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Download className="w-3.5 h-3.5 text-brand-400" /> Lossless Previews
            </span>
          </div>
        </div>

        {/* Discovery Links */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">Discover</p>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/explore?category=amoled" className="hover:text-white transition-colors">
                AMOLED Noir
              </Link>
            </li>
            <li>
              <Link href="/explore?category=gaming" className="hover:text-white transition-colors">
                Cyberpunk & Gaming
              </Link>
            </li>
            <li>
              <Link href="/explore?category=nature" className="hover:text-white transition-colors">
                Nature & Horizons
              </Link>
            </li>
            <li>
              <Link href="/explore?category=abstract" className="hover:text-white transition-colors">
                3D & Abstract Glass
              </Link>
            </li>
            <li>
              <Link href="/explore?category=tamil-culture" className="hover:text-white transition-colors">
                Tamil Architectural Heritage
              </Link>
            </li>
          </ul>
        </div>

        {/* Platform Links */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">Platform</p>
          <ul className="space-y-2 text-xs">
            <li>
              <Link href="/explore" className="hover:text-white transition-colors">
                Explore All Artworks
              </Link>
            </li>
            <li>
              <Link href="/library" className="hover:text-white transition-colors">
                Customer Library
              </Link>
            </li>
            <li>
              <Link href="/creator" className="hover:text-white transition-colors">
                Creator Studio & Payouts
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-white transition-colors">
                Admin Moderation Portal
              </Link>
            </li>
          </ul>
        </div>

        {/* Legal & Trust */}
        <div className="space-y-3">
          <p className="text-xs font-semibold text-white uppercase tracking-wider">Trust & Legal</p>
          <ul className="space-y-2 text-xs text-white/50">
            <li>Individual Purchases (No Subscriptions)</li>
            <li>48-Hour Refund Guarantee</li>
            <li>DMCA & Copyright Enforcement</li>
            <li>Creator ₹200 Min Payout Policy</li>
            <li>GDPR / DPDP Right to Erasure</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/[0.06] py-6 px-4 sm:px-6 lg:px-8 text-center text-xs text-white/40">
        <p>© 2026 WALRO Technologies. Built for artists and screen enthusiasts. All original 4K assets protected.</p>
      </div>
    </footer>
  );
}
