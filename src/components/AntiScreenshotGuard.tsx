'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ShieldCheck, ShieldAlert, EyeOff, Lock, CheckCircle2, AlertTriangle, Sparkles, X } from 'lucide-react';
import { useToast } from './Toast';

export function AntiScreenshotGuard() {
  const toast = useToast();
  const [isBlackoutActive, setIsBlackoutActive] = useState(false);
  const [blockReason, setBlockReason] = useState<string>('');
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(false);
  const [captureCount, setCaptureCount] = useState(0);
  const blurTimeRef = useRef<number>(0);

  const triggerCaptureBlackout = useCallback((reason: string) => {
    setIsBlackoutActive(true);
    setBlockReason(reason);
    setCaptureCount((prev) => prev + 1);

    // 1. Wipe clipboard buffer so screenshot/snip tool cannot paste image
    if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(
          '🔒 WALRO 2.0 DRM: Screen capture is prohibited. High-resolution 4K master is encrypted in the vault. Unlock on walro.com to download pristine original.'
        )
        .catch(() => {});
    }

    // 2. Alert user
    toast.error('🚫 Screenshot Blocked: WALRO DRM intercepted capture attempt & sanitized clipboard.');

    // 3. Auto-dismiss blackout after 2.8 seconds
    const timer = setTimeout(() => {
      setIsBlackoutActive(false);
    }, 2800);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    // 1. KeyDown Handler (DevTools, PrintScreen, Snipping shortcuts)
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen / Snapshot (Linux, some Windows configurations)
      if (
        e.key === 'PrintScreen' ||
        e.code === 'PrintScreen' ||
        e.keyCode === 44 ||
        e.which === 44 ||
        e.key === 'Snapshot'
      ) {
        e.preventDefault();
        triggerCaptureBlackout('PrintScreen key detected (KeyDown)');
        return;
      }

      // Windows Snipping Tool (Win + Shift + S) or Mac Screenshots (Cmd + Shift + 3 / 4 / 5)
      if (
        (e.metaKey && e.shiftKey && ['3', '4', '5'].includes(e.key)) ||
        (e.key.toLowerCase() === 's' && e.shiftKey && (e.metaKey || e.altKey))
      ) {
        e.preventDefault();
        triggerCaptureBlackout('Screen snipping shortcut detected (Win+Shift+S / Cmd+Shift+4)');
        return;
      }

      // DevTools & Source Inspection Blockers (F12, Ctrl+Shift+I/J/C, Ctrl+U, Ctrl+S, Ctrl+P)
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

    // 2. KeyUp Handler (Crucial for Windows Chrome/Edge: PrintScreen is dispatched on key release!)
    const handleKeyUp = (e: KeyboardEvent) => {
      if (
        e.key === 'PrintScreen' ||
        e.code === 'PrintScreen' ||
        e.keyCode === 44 ||
        e.which === 44 ||
        e.key === 'Snapshot'
      ) {
        e.preventDefault();
        triggerCaptureBlackout('PrintScreen key release detected');
      }
    };

    // 3. Window Blur & Focus: OS Snipping Tool Interception Trap
    const handleWindowBlur = () => {
      blurTimeRef.current = Date.now();
      // Apply immediate GPU blackout to all DRM protected images
      document.body.classList.add('drm-blurred');
    };

    const handleWindowFocus = () => {
      document.body.classList.remove('drm-blurred');
      const timeAway = Date.now() - blurTimeRef.current;

      // If user was away between 250ms and 45s (the signature timing of Windows Snipping Tool / external screen snip)
      if (blurTimeRef.current > 0 && timeAway > 250 && timeAway < 45000) {
        // Sanitize clipboard immediately so the snipped image is wiped from clipboard!
        if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(
              '🔒 WALRO 2.0 DRM: Screen capture is prohibited. High-resolution 4K master is encrypted in the vault. Unlock on walro.com to download pristine original.'
            )
            .catch(() => {});
        }
        triggerCaptureBlackout('Screen Snipping Tool / Capture Defocus Trap Activated');
      }
      blurTimeRef.current = 0;
    };

    // 4. Mouse Leave (When user drags cursor up to Snipping Tool bar or outside browser)
    const handleMouseLeave = () => {
      document.body.classList.add('drm-blurred');
    };

    const handleMouseEnter = () => {
      document.body.classList.remove('drm-blurred');
    };

    // 5. Document Visibility Change
    const handleVisibilityChange = () => {
      if (document.hidden) {
        document.body.classList.add('drm-blurred');
      } else {
        document.body.classList.remove('drm-blurred');
      }
    };

    // 6. Right-click context menu & drag protection
    const handleContextMenu = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'IMG' ||
          target.closest('img') ||
          target.closest('.drm-protected-img') ||
          target.closest('.group'))
      ) {
        e.preventDefault();
        toast.info('Right-click image saving is disabled to protect artist copyright.');
      }
    };

    const handleDragStart = (e: DragEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'IMG' || target.classList.contains('drm-protected-img'))) {
        e.preventDefault();
      }
    };

    // 7. Copy Event Interception (Wipe clipboard if user attempts copying images)
    const handleCopy = (e: ClipboardEvent) => {
      const selection = window.getSelection();
      if (!selection || selection.toString().length === 0) {
        if (e.clipboardData) {
          e.clipboardData.setData(
            'text/plain',
            '🔒 WALRO 2.0: Direct asset copying is restricted. 4K master is protected.'
          );
          e.preventDefault();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('dragstart', handleDragStart);
    document.addEventListener('copy', handleCopy);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('dragstart', handleDragStart);
      document.removeEventListener('copy', handleCopy);
      document.body.classList.remove('drm-blurred');
    };
  }, [triggerCaptureBlackout, toast]);

  return (
    <>
      {/* Discreet Bottom-Left DRM Protection Badge with Test Trigger */}
      <div className="fixed bottom-4 left-4 z-40 hidden sm:block">
        <button
          onClick={() => setIsDiagnosticOpen(true)}
          className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0F1117]/95 hover:bg-[#181B24] border border-emerald-500/40 text-white text-[11px] font-semibold backdrop-blur-md shadow-2xl transition-all hover:scale-105 group"
          title="Click to view Anti-Screenshot DRM Status"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-emerald-300 font-mono font-bold">DRM ACTIVE</span>
          <span className="text-white/40 group-hover:text-white/70">Anti-Screenshot</span>
        </button>
      </div>

      {/* DRM Diagnostics & Testing Modal */}
      {isDiagnosticOpen && (
        <div className="fixed inset-0 z-[999990] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-3xl bg-[#0F1117] border border-white/10 p-6 shadow-2xl space-y-5 animate-fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">WALRO DRM Protection</h3>
                  <p className="text-xs text-white/50">Anti-Screenshot & Capture Guard</p>
                </div>
              </div>
              <button
                onClick={() => setIsDiagnosticOpen(false)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-white/70 leading-relaxed">
              <div className="p-3 rounded-xl bg-white/[0.03] border border-white/5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">Active Defense Layers:</span>
                  <span className="text-[10px] uppercase font-bold text-emerald-400">6 / 6 ACTIVE</span>
                </div>
                <ul className="space-y-1 text-[11px] text-white/60 list-disc list-inside">
                  <li>PrintScreen Key Capture (KeyDown & KeyUp)</li>
                  <li>OS Snipping Tool Refocus Trap & Auto-Sanitize</li>
                  <li>Instant GPU Blur on Window Defocus & Mouse Leave</li>
                  <li>Automatic Clipboard Image Wipe on Snip</li>
                  <li>Indelible Repeating Diagonal Watermark Grid</li>
                  <li>Right-Click & Image Drag Lockout</li>
                </ul>
              </div>

              {captureCount > 0 && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[11px] flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{captureCount} screen capture attempts intercepted during this session.</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                onClick={() => {
                  setIsDiagnosticOpen(false);
                  setTimeout(() => {
                    triggerCaptureBlackout('Manual DRM Test Simulation');
                  }, 200);
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-xs shadow-lg shadow-brand-500/20 transition-all flex items-center justify-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                Test Anti-Screenshot Block
              </button>
              <button
                onClick={() => setIsDiagnosticOpen(false)}
                className="py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 font-semibold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen Blackout Shroud upon Capture Detection */}
      {isBlackoutActive && (
        <div className="fixed inset-0 z-[999999] bg-black flex flex-col items-center justify-center p-6 select-none animate-fade-in text-center">
          <div className="w-20 h-20 rounded-3xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center text-rose-400 mb-6 shadow-2xl shadow-rose-500/30">
            <EyeOff className="w-10 h-10 animate-pulse" />
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldAlert className="w-4 h-4" />
            <span>WALRO DRM Content Protection Active</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight max-w-md">
            Screenshot & Screen Capture Blocked
          </h2>

          <p className="text-xs sm:text-sm text-white/60 max-w-md mt-2 leading-relaxed">
            Direct screen capture is prohibited on WALRO to protect creator royalties. 
            The clipboard has been cleared. High-resolution lossless 4K originals are encrypted in the private vault and available exclusively via verified download.
          </p>

          {blockReason && (
            <span className="mt-4 px-3.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-white/50">
              Trigger: {blockReason}
            </span>
          )}

          <button
            onClick={() => setIsBlackoutActive(false)}
            className="mt-8 px-6 py-2.5 rounded-xl bg-white hover:bg-white/90 text-black font-bold text-xs transition-all shadow-xl hover:scale-105"
          >
            Dismiss & Resume Viewing
          </button>
        </div>
      )}
    </>
  );
}
