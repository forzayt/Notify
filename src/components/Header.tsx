import React from 'react';
import {
  Bell,
  BellOff,
  BellRing,
  CheckCircle2,
  Eye,
  Film,
  ShieldAlert,
} from 'lucide-react';
import type { PermissionState, RunnerStatus } from '../types/notification';

interface HeaderProps {
  permission: PermissionState;
  status: RunnerStatus;
  simulateOnly: boolean;
  onToggleSimulate: () => void;
  onRequestPermission: () => void;
  onEnterStudio: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  permission,
  status,
  simulateOnly,
  onToggleSimulate,
  onRequestPermission,
  onEnterStudio,
}) => {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#08090d]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25">
            <BellRing className="h-4.5 w-4.5 text-white" />
            {status === 'running' && (
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
              </span>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-semibold tracking-tight text-white">
                NOTIFY
              </h1>
              <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-medium tracking-wider text-zinc-400 uppercase">
                Toolkit
              </span>
            </div>
            <p className="hidden text-xs text-zinc-400 sm:block">
              Browser notification generator &amp; testing dashboard
            </p>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Permission Status / CTA */}
          {permission === 'granted' && (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>OS Push Ready</span>
            </div>
          )}

          {permission === 'default' && (
            <button
              type="button"
              onClick={onRequestPermission}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-400/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
            >
              <Bell className="h-3.5 w-3.5" />
              <span>Enable Browser Push</span>
            </button>
          )}

          {permission === 'denied' && (
            <div
              title="Notifications are blocked in your browser site settings. Click the lock icon in the address bar to allow."
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1.5 text-xs font-medium text-amber-300"
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              <span>Blocked in Browser</span>
            </div>
          )}

          {permission === 'unsupported' && (
            <div
              title="Browser Notification API is not supported in this browser/tab; using in-app simulation."
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-500/30 bg-zinc-500/10 px-2.5 py-1.5 text-xs font-medium text-zinc-300"
            >
              <BellOff className="h-3.5 w-3.5 text-zinc-400" />
              <span>OS Push N/A</span>
            </div>
          )}

          {/* Simulate Only Toggle */}
          <button
            type="button"
            onClick={onToggleSimulate}
            disabled={permission === 'unsupported'}
            title={
              permission === 'unsupported'
                ? 'In-app simulation is active because OS notifications are unsupported in this browser'
                : 'Toggle between real OS push notifications and in-app visual simulation'
            }
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              permission === 'unsupported'
                ? 'cursor-not-allowed border-violet-400/30 bg-violet-500/10 text-violet-200/80'
                : simulateOnly
                  ? 'cursor-pointer border-violet-400/40 bg-violet-500/15 text-violet-200'
                  : 'cursor-pointer border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            <span>
              {permission === 'unsupported' || simulateOnly ? 'Sim Mode' : 'Live OS'}
            </span>
          </button>

          {/* Studio Fullscreen Mode */}
          <button
            type="button"
            onClick={onEnterStudio}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-white shadow-sm transition hover:border-indigo-400/40 hover:bg-indigo-500/20"
          >
            <Film className="h-3.5 w-3.5 text-indigo-300" />
            <span>Studio Mode</span>
          </button>
        </div>
      </div>
    </header>
  );
};
