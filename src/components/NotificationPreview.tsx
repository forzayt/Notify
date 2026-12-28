import React, { useState } from 'react';
import { BellRing, Monitor, Smartphone, X } from 'lucide-react';
import { CATEGORY_META } from '../data/defaultTemplates';
import type {
  GeneratorConfig,
  LiveToast,
  NotificationTemplate,
} from '../types/notification';

interface NotificationPreviewProps {
  config: GeneratorConfig;
  templates: NotificationTemplate[];
  liveToasts: LiveToast[];
  onDismissToast: (id: string) => void;
}

type PreviewPlatform = 'macos' | 'windows';

export const NotificationPreview: React.FC<NotificationPreviewProps> = ({
  config,
  templates,
  liveToasts,
  onDismissToast,
}) => {
  const [platform, setPlatform] = useState<PreviewPlatform>('macos');

  const enabledTemplates = templates.filter((t) => t.enabled);
  const sampleTemplate = enabledTemplates[0];

  const rawTitle =
    config.mode === 'custom'
      ? config.customTitle.trim() || 'NOTIFY Alert'
      : sampleTemplate?.title || config.customTitle.trim() || 'NOTIFY Alert';

  const rawBody =
    config.mode === 'custom'
      ? config.customBody.trim() || 'Test notification payload delivered.'
      : sampleTemplate?.body ||
        config.customBody.trim() ||
        'Test notification payload delivered.';

  const previewTitle = rawTitle
    .replace(/\{n\}/gi, '1')
    .replace(/\{total\}/gi, String(config.count))
    .replace(/\{time\}/gi, '14:00:00');

  const previewBody = rawBody
    .replace(/\{n\}/gi, '1')
    .replace(/\{total\}/gi, String(config.count))
    .replace(/\{time\}/gi, '14:00:00');

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0f1118] p-5 shadow-xl shadow-black/30">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white">Live Preview</h2>
          <p className="text-xs text-zinc-400">
            Simulated OS toast &amp; real-time dispatch echo
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-[#08090d] p-0.5">
          <button
            type="button"
            onClick={() => setPlatform('macos')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
              platform === 'macos'
                ? 'bg-white/10 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Smartphone className="h-3 w-3" />
            <span>macOS</span>
          </button>
          <button
            type="button"
            onClick={() => setPlatform('windows')}
            className={`inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition ${
              platform === 'windows'
                ? 'bg-white/10 text-white'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Monitor className="h-3 w-3" />
            <span>Windows</span>
          </button>
        </div>
      </div>

      {/* Static Live Preview Card */}
      <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-[#141722] via-[#0d0f17] to-[#0a0b10] p-4">
        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-indigo-500/15 blur-2xl" />

        {platform === 'macos' ? (
          <div className="relative flex items-start gap-3 rounded-2xl border border-white/15 bg-zinc-900/90 p-3.5 shadow-2xl backdrop-blur-md">
            {config.useCustomIcon ? (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/20">
                <BellRing className="h-5 w-5 text-white" />
              </div>
            ) : (
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xs font-semibold text-zinc-400">
                OS
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-xs font-semibold text-white">
                  {previewTitle}
                </span>
                <span className="shrink-0 text-[10px] text-zinc-400">now</span>
              </div>
              <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                {previewBody}
              </p>
              <div className="mt-1.5 flex items-center gap-2 text-[10px] text-zinc-500">
                <span>NOTIFY · localhost</span>
                {config.silent && <span>· Silent</span>}
                {config.requireInteraction && <span>· Sticky</span>}
              </div>
            </div>
          </div>
        ) : (
          <div className="relative rounded-lg border border-white/15 bg-[#1b1e28] p-3.5 shadow-2xl">
            <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-400">
              <div className="flex items-center gap-1.5">
                <BellRing className="h-3.5 w-3.5 text-indigo-400" />
                <span className="font-medium text-zinc-300">
                  Google Chrome · NOTIFY
                </span>
              </div>
              <span>Just now</span>
            </div>
            <div className="flex items-start gap-3">
              {config.useCustomIcon && (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
                  <BellRing className="h-5 w-5 text-white" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white">
                  {previewTitle}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                  {previewBody}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* In-App Live Toast Echo Stack */}
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            Live Dispatch Echo
          </span>
          <span className="text-[11px] text-zinc-500 tabular-nums">
            {liveToasts.length} active
          </span>
        </div>

        {liveToasts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 bg-[#08090d]/60 px-4 py-5 text-center text-xs text-zinc-500">
            Dispatched notifications will animate here in real time.
          </div>
        ) : (
          <div className="space-y-2">
            {liveToasts.map((toast) => {
              const catMeta = toast.category
                ? CATEGORY_META[toast.category]
                : null;
              return (
                <div
                  key={toast.id}
                  className="animate-toast-enter flex items-start gap-3 rounded-xl border border-indigo-500/25 bg-[#131622] p-3 shadow-lg"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                    <BellRing className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-xs font-semibold text-white">
                        {toast.title}
                      </p>
                      {catMeta && (
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${catMeta.badgeClass}`}
                        >
                          {catMeta.label}
                        </span>
                      )}
                      {toast.simulated && (
                        <span className="rounded border border-violet-500/30 bg-violet-500/10 px-1.5 py-0.5 text-[10px] text-violet-300">
                          Sim
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 line-clamp-2 text-xs text-zinc-300">
                      {toast.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDismissToast(toast.id)}
                    className="cursor-pointer rounded p-1 text-zinc-500 transition hover:bg-white/10 hover:text-zinc-200"
                    aria-label="Dismiss toast"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
