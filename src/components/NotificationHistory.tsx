import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  History,
  MousePointerClick,
  RotateCw,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { DeliveryStatus, HistoryItem } from '../types/notification';

interface NotificationHistoryProps {
  history: HistoryItem[];
  onClear: () => void;
  onResend: (item: HistoryItem) => void;
}

const STATUS_META: Record<
  DeliveryStatus,
  { label: string; className: string; icon: React.ReactNode }
> = {
  delivered: {
    label: 'Delivered',
    className: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    icon: <CheckCircle2 className="h-3 w-3" />,
  },
  clicked: {
    label: 'Clicked',
    className: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
    icon: <MousePointerClick className="h-3 w-3" />,
  },
  closed: {
    label: 'Dismissed',
    className: 'border-zinc-500/30 bg-zinc-500/10 text-zinc-300',
    icon: <XCircle className="h-3 w-3" />,
  },
  simulated: {
    label: 'Simulated',
    className: 'border-violet-500/30 bg-violet-500/10 text-violet-300',
    icon: <Eye className="h-3 w-3" />,
  },
  error: {
    label: 'Failed',
    className: 'border-rose-500/30 bg-rose-500/10 text-rose-300',
    icon: <AlertTriangle className="h-3 w-3" />,
  },
};

export const NotificationHistory: React.FC<NotificationHistoryProps> = ({
  history,
  onClear,
  onResend,
}) => {
  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-[#0f1118] p-5 shadow-xl shadow-black/30">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">
            Dispatch History
          </h2>
          <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400 tabular-nums">
            {history.length}
          </span>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-rose-500/15 hover:text-rose-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-[#08090d]/50 px-4 py-10 text-center">
          <History className="mb-2 h-6 w-6 text-zinc-600" />
          <p className="text-xs font-medium text-zinc-400">
            No notifications dispatched yet
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Start a sequence or click Send One to log delivery events.
          </p>
        </div>
      ) : (
        <div className="max-h-[420px] space-y-2 overflow-y-auto pr-1">
          {history.map((item) => {
            const meta = STATUS_META[item.status];
            const timeStr = new Date(item.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });

            return (
              <div
                key={item.id}
                className="group flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#08090d] p-3 transition hover:border-white/20"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-xs font-semibold text-white">
                      {item.title}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${meta.className}`}
                    >
                      {meta.icon}
                      {meta.label}
                    </span>
                    <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-400 capitalize">
                      {item.mode}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">
                    {item.body}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-zinc-500 tabular-nums">
                    <span>{timeStr}</span>
                    <span>•</span>
                    <span>
                      #{item.index}/{item.total}
                    </span>
                    {item.tag && (
                      <>
                        <span>•</span>
                        <span className="font-mono text-zinc-400">
                          {item.tag}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onResend(item)}
                  title="Resend this notification"
                  className="shrink-0 cursor-pointer rounded-lg border border-white/10 bg-white/5 p-1.5 text-zinc-400 opacity-75 transition group-hover:opacity-100 hover:bg-indigo-500/20 hover:text-indigo-200"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
