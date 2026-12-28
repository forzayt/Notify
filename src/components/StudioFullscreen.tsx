import React, { useEffect } from 'react';
import {
  BellRing,
  Minimize2,
  Pause,
  Play,
  Send,
  Square,
  X,
} from 'lucide-react';
import { CATEGORY_META } from '../data/defaultTemplates';
import type {
  GeneratorConfig,
  LiveToast,
  RunnerStatus,
} from '../types/notification';

interface StudioFullscreenProps {
  isOpen: boolean;
  config: GeneratorConfig;
  status: RunnerStatus;
  sentCount: number;
  countdownMs: number;
  liveToasts: LiveToast[];
  onClose: () => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSendOnce: () => void;
  onDismissToast: (id: string) => void;
}

export const StudioFullscreen: React.FC<StudioFullscreenProps> = ({
  isOpen,
  config,
  status,
  sentCount,
  countdownMs,
  liveToasts,
  onClose,
  onStart,
  onPause,
  onResume,
  onStop,
  onSendOnce,
  onDismissToast,
}) => {
  // Handle native Fullscreen API & Escape key
  useEffect(() => {
    if (!isOpen) return;

    const enterNativeFullscreen = async () => {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        // Graceful fallback: overlay still fills 100vw x 100vh
      }
    };

    enterNativeFullscreen();

    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) {
        onClose();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      window.removeEventListener('keydown', handleKeyDown);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isActive = isRunning || isPaused;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#06070a] p-6 sm:p-10">
      {/* Ambient Background Glow for Promo Video Recording */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-pulse-glow absolute top-1/4 left-1/2 h-[480px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/15 blur-[130px]" />
        <div className="absolute right-1/4 bottom-0 h-[360px] w-[520px] rounded-full bg-violet-600/10 blur-[120px]" />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/30">
            <BellRing className="h-4.5 w-4.5 text-white" />
          </div>
          <div>
            <span className="text-sm font-semibold tracking-tight text-white">
              NOTIFY
            </span>
            <span className="ml-2 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
              Studio Stage
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur-md transition hover:bg-white/10 hover:text-white"
        >
          <Minimize2 className="h-3.5 w-3.5" />
          <span>Exit Studio</span>
        </button>
      </div>

      {/* Center Stage: Animated Notification Showcase */}
      <div className="relative z-10 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center">
        {liveToasts.length === 0 ? (
          <div className="text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/30 bg-indigo-500/10 shadow-xl shadow-indigo-500/10">
              <BellRing className="h-7 w-7 text-indigo-300" />
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Ready for Recording
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Press <span className="text-zinc-200">Start</span> or{' '}
              <span className="text-zinc-200">Send One</span> below to trigger
              notifications on stage.
            </p>
          </div>
        ) : (
          <div className="w-full space-y-3">
            {liveToasts.map((toast) => {
              const catMeta = toast.category
                ? CATEGORY_META[toast.category]
                : null;
              return (
                <div
                  key={toast.id}
                  className="animate-toast-enter flex items-start gap-4 rounded-2xl border border-white/15 bg-zinc-900/90 p-4 shadow-2xl shadow-black/60 backdrop-blur-xl"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
                    <BellRing className="h-5 w-5 text-white" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <h3 className="truncate text-sm font-semibold text-white">
                          {toast.title}
                        </h3>
                        {catMeta && (
                          <span
                            className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium ${catMeta.badgeClass}`}
                          >
                            {catMeta.label}
                          </span>
                        )}
                      </div>
                      <span className="shrink-0 text-[11px] text-zinc-400">
                        now
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-300">
                      {toast.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissToast(toast.id)}
                    className="cursor-pointer rounded-lg p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
                    aria-label="Dismiss"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Bottom Floating Transport Dock */}
      <div className="relative z-10 mx-auto flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#0f1118]/90 px-4 py-3 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-2 border-r border-white/10 pr-3 text-xs text-zinc-300 tabular-nums">
          <span className="capitalize text-indigo-300">{config.mode}</span>
          <span className="text-zinc-600">•</span>
          <span>
            {sentCount}/{config.count}
          </span>
          {isRunning && countdownMs > 0 && (
            <>
              <span className="text-zinc-600">•</span>
              <span className="text-zinc-400">
                {(countdownMs / 1000).toFixed(1)}s
              </span>
            </>
          )}
        </div>

        {!isActive && (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Start</span>
          </button>
        )}

        {isRunning && (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/30"
          >
            <Pause className="h-3.5 w-3.5 fill-current" />
            <span>Pause</span>
          </button>
        )}

        {isPaused && (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-400"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Resume</span>
          </button>
        )}

        {isActive && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/15 px-3.5 py-2 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25"
          >
            <Square className="h-3 w-3 fill-current" />
            <span>Stop</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSendOnce}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
        >
          <Send className="h-3.5 w-3.5 text-indigo-400" />
          <span>Send One</span>
        </button>
      </div>
    </div>
  );
};
