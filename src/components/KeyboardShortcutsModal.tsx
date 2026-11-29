'use client';

import React, { useState, useEffect } from 'react';
import { Command, X, Search, Smartphone, Monitor, Clock, Heart, ShieldCheck, Sparkles } from 'lucide-react';

export function KeyboardShortcutsModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const shortcuts = [
    { key: '/', desc: 'Focus global search bar', icon: <Search className="w-3.5 h-3.5" /> },
    { key: 'Esc', desc: 'Dismiss active modal / lightbox', icon: <X className="w-3.5 h-3.5" /> },
    { key: 'L', desc: 'Toggle simulated lock screen clock', icon: <Clock className="w-3.5 h-3.5" /> },
    { key: 'P / D', desc: 'Toggle Phone vs. Desktop preview', icon: <Smartphone className="w-3.5 h-3.5" /> },
    { key: 'F', desc: 'Add / remove artwork from favorites', icon: <Heart className="w-3.5 h-3.5" /> },
    { key: '?', desc: 'Show this keyboard shortcuts guide', icon: <Command className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-md rounded-3xl bg-[#0F1117] border border-white/[0.12] p-6 shadow-2xl animate-scale-in">
        <button
          onClick={() => setIsOpen(false)}
          className="absolute top-4 right-4 p-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
          <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/40 flex items-center justify-center text-brand-400">
            <Command className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Keyboard Shortcuts</h3>
            <p className="text-[11px] text-white/40">Power navigation across WALRO 2.0</p>
          </div>
        </div>

        <div className="space-y-2.5">
          {shortcuts.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] border border-white/[0.04]"
            >
              <span className="text-xs text-white/70 flex items-center gap-2">
                {item.icon}
                {item.desc}
              </span>
              <kbd className="px-2.5 py-1 rounded-lg bg-white/10 text-white font-mono text-[11px] font-bold border border-white/10 shadow-sm">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        <p className="text-[10px] text-white/40 text-center mt-5">
          Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 font-mono">?</kbd> anywhere to toggle this cheat sheet
        </p>
      </div>
    </div>
  );
}
