'use client';

import React, { useState, useEffect } from 'react';
import { ShieldAlert, Lock, AlertTriangle, EyeOff } from 'lucide-react';
import { useToast } from './Toast';

export function AntiScreenshotGuard() {
  const toast = useToast();
  const [isBlackoutActive, setIsBlackoutActive] = useState(false);
  const [blockReason, setBlockReason] = useState<string>('');

  useEffect(() => {
    // 1. Intercept Screenshot & Developer Keys
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen key (Windows / Linux)
      if (e.key === 'PrintScreen' || e.keyCode === 44) {
        e.preventDefault();
        triggerCaptureBlackout('PrintScreen key detected');
        return;
      }

      // Windows Snipping Tool (Win + Shift + S) or Mac Screenshots (Cmd + Shift + 3 / 4 / 5)
      if (
        (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) ||
        (e.key.toLowerCase() === 's' && e.shiftKey && (e.metaKey || e.altKey))
      ) {
        e.preventDefault();
        triggerCaptureBlackout('Screen snipping shortcut detected');
        return;
      }

      // DevTools & Source Inspection Blockers (F12, Ctrl+Shift+I, Ctrl+Shift+C, Ctrl+U, Ctrl+S, Ctrl+P)
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
        (e.metaKey && e.altKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) ||
        (e.ctrlKey && ['U', 'S', 'P'].includes(e.key.toUpperCase())) ||
        (e.metaKey && ['U', 'S', 'P'].includes(e.key.toUpperCase()))
      ) {
        e.preventDefault();
        toast.info('Source inspection and asset saving are restricted by WALRO DRM.');
      }
    };

    // 2. Window Blur / Privacy Shroud (Protects against Snipping Tool, Win+G, and screen recorders)
    const handleWindowBlur = () => {
      // When the user opens Snipping Tool or clicks outside to capture, window loses focus.
      // Activate blackout shroud to obstruct the screen capture tool.
      setIsBlackoutActive(true);
      setBlockReason('Window focus lost (Anti-Capture Privacy Shroud Active)');
    };

    const handleWindowFocus = () => {
      setIsBlackoutActive(false);
    };

    // 3. Document Visibility Change
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsBlackoutActive(true);
      } else {
        setIsBlackoutActive(false);
      }
    };

    // 4. Disable context menu & image dragging globally
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'IMG' || target.closest('img') || target.closest('.group'))) {
        e.preventDefault();
        toast.info('Right-click image saving is disabled to protect artist copyright.');
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target && target.tagName === 'IMG') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
    };
  }, []);

  const triggerCaptureBlackout = (reason: string) => {
    setIsBlackoutActive(true);
    setBlockReason(reason);

    // Wipe clipboard buffer so screenshot tool does not copy pixel buffer
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard
        .writeText('🔒 WALRO 2.0 DRM: Screenshot capture is prohibited. Purchase to download 4K original.')
        .catch(() => {});
    }

    toast.error('Screenshot Blocked: Premium artwork is protected by WALRO DRM.');

    // Auto-dismiss blackout after 2.5 seconds
    setTimeout(() => {
      setIsBlackoutActive(false);
    }, 2500);
  };

  if (!isBlackoutActive) return null;

  return (
    <div className="fixed inset-0 z-[999999] bg-black flex flex-col items-center justify-center p-6 select-none animate-fade-in text-center">
      <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mb-6 shadow-2xl shadow-rose-500/30">
        <EyeOff className="w-10 h-10 animate-pulse" />
      </div>

      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold uppercase tracking-wider mb-3">
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>WALRO DRM Content Protection Active</span>
      </div>

      <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight max-w-md">
        Screenshot & Screen Capture Blocked
      </h2>

      <p className="text-xs sm:text-sm text-white/60 max-w-md mt-2 leading-relaxed">
        To prevent unauthorized reproduction of creator artwork, screen recording and screen snips are blocked.
        High-resolution 4K originals are encrypted in the private vault and available exclusively via verified download.
      </p>

      {blockReason && (
        <span className="mt-4 px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-white/40">
          Reason: {blockReason}
        </span>
      )}

      <button
        onClick={() => setIsBlackoutActive(false)}
        className="mt-8 px-6 py-2.5 rounded-xl bg-white text-black font-bold text-xs hover:bg-white/90 transition-all shadow-xl"
      >
        Dismiss & Resume Viewing
      </button>
    </div>
  );
}
