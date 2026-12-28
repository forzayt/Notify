import React from 'react';
import {
  Clock,
  Hash,
  Layers,
  Pause,
  Play,
  Send,
  Shuffle,
  Sliders,
  Sparkles,
  Square,
  VolumeX,
} from 'lucide-react';
import type {
  GeneratorConfig,
  NotificationMode,
  RunnerStatus,
} from '../types/notification';

interface GeneratorControlsProps {
  config: GeneratorConfig;
  status: RunnerStatus;
  sentCount: number;
  countdownMs: number;
  enabledTemplateCount: number;
  onChange: (patch: Partial<GeneratorConfig>) => void;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSendOnce: () => void;
}

const MODE_OPTIONS: {
  id: NotificationMode;
  label: string;
  desc: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'custom',
    label: 'Custom',
    desc: 'Single custom payload',
    icon: <Sliders className="h-3.5 w-3.5" />,
  },
  {
    id: 'sequential',
    label: 'Sequential',
    desc: 'Ordered template queue',
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  {
    id: 'random',
    label: 'Random',
    desc: 'Shuffled template pool',
    icon: <Shuffle className="h-3.5 w-3.5" />,
  },
];

const DELAY_PRESETS = [0.5, 1, 2, 5, 10];
const COUNT_PRESETS = [1, 5, 10, 25, 50];

export const GeneratorControls: React.FC<GeneratorControlsProps> = ({
  config,
  status,
  sentCount,
  countdownMs,
  enabledTemplateCount,
  onChange,
  onStart,
  onPause,
  onResume,
  onStop,
  onSendOnce,
}) => {
  const isRunning = status === 'running';
  const isPaused = status === 'paused';
  const isActive = isRunning || isPaused;

  const progressPct =
    config.count > 0 ? Math.min(100, Math.round((sentCount / config.count) * 100)) : 0;

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0f1118] p-5 shadow-xl shadow-black/30">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-white">
            Notification Generator
          </h2>
          <p className="text-xs text-zinc-400">
            Configure payload, cadence, and dispatch mode
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
            isRunning
              ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
              : isPaused
                ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                : status === 'completed'
                  ? 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300'
                  : 'border-white/10 bg-white/5 text-zinc-400'
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isRunning
                ? 'animate-pulse bg-emerald-400'
                : isPaused
                  ? 'bg-amber-400'
                  : status === 'completed'
                    ? 'bg-indigo-400'
                    : 'bg-zinc-500'
            }`}
          />
          {status === 'idle' && 'Ready'}
          {status === 'running' && 'Running'}
          {status === 'paused' && 'Paused'}
          {status === 'completed' && 'Completed'}
        </span>
      </div>

      {/* Mode Switcher */}
      <div className="mb-5">
        <label className="mb-2 block text-xs font-medium text-zinc-300">
          Dispatch Mode
        </label>
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/10 bg-[#08090d] p-1">
          {MODE_OPTIONS.map((opt) => {
            const active = config.mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChange({ mode: opt.id })}
                className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg px-2 py-2 text-center transition ${
                  active
                    ? 'bg-indigo-500/20 text-white shadow-sm ring-1 ring-indigo-400/40'
                    : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-200'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-medium">
                  {opt.icon}
                  <span>{opt.label}</span>
                </div>
                <span className="hidden text-[10px] text-zinc-400 sm:block">
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Payload Inputs or Template Pool Notice */}
      {config.mode === 'custom' ? (
        <div className="mb-5 space-y-3.5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="custom-title"
                className="text-xs font-medium text-zinc-300"
              >
                Notification Title
              </label>
              <span className="text-[11px] text-zinc-500">
                Tokens: <code className="text-zinc-300">{'{n}'}</code>{' '}
                <code className="text-zinc-300">{'{total}'}</code>{' '}
                <code className="text-zinc-300">{'{time}'}</code>
              </span>
            </div>
            <input
              id="custom-title"
              type="text"
              value={config.customTitle}
              onChange={(e) => onChange({ customTitle: e.target.value })}
              placeholder="e.g. Deployment Complete · #{n}"
              className="w-full rounded-xl border border-white/10 bg-[#08090d] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="custom-body"
              className="mb-1.5 block text-xs font-medium text-zinc-300"
            >
              Message Body
            </label>
            <textarea
              id="custom-body"
              rows={3}
              value={config.customBody}
              onChange={(e) => onChange({ customBody: e.target.value })}
              placeholder="Enter the notification message..."
              className="w-full resize-none rounded-xl border border-white/10 bg-[#08090d] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 transition outline-none focus:border-indigo-500/60 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-indigo-500/20 bg-indigo-500/5 p-3.5">
          <div className="flex items-start gap-2.5">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
            <div className="text-xs leading-relaxed text-zinc-300">
              <span className="font-medium text-white">
                {config.mode === 'sequential' ? 'Sequential Mode' : 'Random Mode'}
              </span>{' '}
              will pull from{' '}
              <span className="font-semibold text-indigo-300">
                {enabledTemplateCount} enabled template
                {enabledTemplateCount === 1 ? '' : 's'}
              </span>{' '}
              in the Template Library. Toggle checkboxes below to curate the pool.
            </div>
          </div>
        </div>
      )}

      {/* Delay & Count */}
      <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Delay */}
        <div className="rounded-xl border border-white/10 bg-[#08090d] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="delay-input"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
            >
              <Clock className="h-3.5 w-3.5 text-indigo-400" />
              <span>Delay (seconds)</span>
            </label>
            <input
              id="delay-input"
              type="number"
              min={0.3}
              max={300}
              step={0.1}
              value={config.delaySeconds}
              onChange={(e) => {
                const val = parseFloat(e.target.value);
                onChange({
                  delaySeconds: Number.isFinite(val) ? Math.max(0.3, val) : 1,
                });
              }}
              className="w-20 rounded-lg border border-white/10 bg-[#12141c] px-2 py-1 text-right text-xs font-semibold text-white tabular-nums outline-none focus:border-indigo-500/60"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {DELAY_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange({ delaySeconds: preset })}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition ${
                  config.delaySeconds === preset
                    ? 'bg-indigo-500/25 text-indigo-200 ring-1 ring-indigo-400/40'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
                }`}
              >
                {preset}s
              </button>
            ))}
          </div>
        </div>

        {/* Count */}
        <div className="rounded-xl border border-white/10 bg-[#08090d] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="count-input"
              className="flex items-center gap-1.5 text-xs font-medium text-zinc-300"
            >
              <Hash className="h-3.5 w-3.5 text-violet-400" />
              <span>Total Count</span>
            </label>
            <input
              id="count-input"
              type="number"
              min={1}
              max={500}
              step={1}
              value={config.count}
              onChange={(e) => {
                const val = parseInt(e.target.value, 10);
                onChange({
                  count: Number.isFinite(val) ? Math.min(500, Math.max(1, val)) : 1,
                });
              }}
              className="w-20 rounded-lg border border-white/10 bg-[#12141c] px-2 py-1 text-right text-xs font-semibold text-white tabular-nums outline-none focus:border-indigo-500/60"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {COUNT_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange({ count: preset })}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-medium tabular-nums transition ${
                  config.count === preset
                    ? 'bg-violet-500/25 text-violet-200 ring-1 ring-violet-400/40'
                    : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-zinc-200'
                }`}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Behavior Flags */}
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onChange({ useCustomIcon: !config.useCustomIcon })}
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            config.useCustomIcon
              ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-200'
              : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          NOTIFY Icon
        </button>

        <button
          type="button"
          onClick={() =>
            onChange({ requireInteraction: !config.requireInteraction })
          }
          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            config.requireInteraction
              ? 'border-indigo-500/40 bg-indigo-500/15 text-indigo-200'
              : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          Sticky (Require Interaction)
        </button>

        <button
          type="button"
          onClick={() => onChange({ silent: !config.silent })}
          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            config.silent
              ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
              : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          <VolumeX className="h-3.5 w-3.5" />
          <span>Silent</span>
        </button>
      </div>

      {/* Live Progress Bar */}
      {(isActive || status === 'completed') && (
        <div className="mb-5 rounded-xl border border-white/10 bg-[#08090d] p-3.5">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-zinc-300 tabular-nums">
              Progress: {sentCount} / {config.count} sent
            </span>
            <span className="text-zinc-400 tabular-nums">
              {isRunning && countdownMs > 0
                ? `Next in ${(countdownMs / 1000).toFixed(1)}s`
                : isPaused
                  ? `Paused (${(countdownMs / 1000).toFixed(1)}s left)`
                  : 'Done'}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Transport Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!isActive && (
          <button
            type="button"
            onClick={onStart}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110 active:scale-[0.99]"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Start Sequence</span>
          </button>
        )}

        {isRunning && (
          <button
            type="button"
            onClick={onPause}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/20 px-4 py-2.5 text-sm font-semibold text-amber-200 transition hover:bg-amber-500/30"
          >
            <Pause className="h-4 w-4 fill-current" />
            <span>Pause</span>
          </button>
        )}

        {isPaused && (
          <button
            type="button"
            onClick={onResume}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/20 transition hover:brightness-110"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Resume</span>
          </button>
        )}

        {isActive && (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/15 px-4 py-2.5 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            <span>Stop</span>
          </button>
        )}

        <button
          type="button"
          onClick={onSendOnce}
          className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
        >
          <Send className="h-3.5 w-3.5 text-indigo-400" />
          <span>Send One</span>
        </button>
      </div>
    </section>
  );
};
