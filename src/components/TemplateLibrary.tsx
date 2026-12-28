import React, { useState } from 'react';
import {
  Check,
  Copy,
  Plus,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { CATEGORY_META } from '../data/defaultTemplates';
import type {
  NotificationTemplate,
  TemplateCategory,
} from '../types/notification';

interface TemplateLibraryProps {
  templates: NotificationTemplate[];
  onToggleTemplate: (id: string) => void;
  onAddTemplate: (tpl: Omit<NotificationTemplate, 'id' | 'enabled' | 'isCustom'>) => void;
  onDeleteTemplate: (id: string) => void;
  onResetTemplates: () => void;
  onLoadToCustom: (tpl: NotificationTemplate) => void;
  onSendTemplate: (tpl: NotificationTemplate) => void;
}

const CATEGORIES: TemplateCategory[] = [
  'payments',
  'devops',
  'security',
  'social',
  'ecommerce',
];

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  templates,
  onToggleTemplate,
  onAddTemplate,
  onDeleteTemplate,
  onResetTemplates,
  onLoadToCustom,
  onSendTemplate,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState<TemplateCategory>('devops');

  const enabledCount = templates.filter((t) => t.enabled).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    onAddTemplate({
      title: title.trim(),
      body: body.trim(),
      category,
      tag: category,
    });
    setTitle('');
    setBody('');
    setIsAdding(false);
  };

  return (
    <section className="rounded-2xl border border-white/10 bg-[#0f1118] p-5 shadow-xl shadow-black/30">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-sm font-semibold text-white">
              Message Templates
            </h2>
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-medium text-zinc-400 tabular-nums">
              {enabledCount}/{templates.length} active
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Select templates for Sequential / Random modes or load into Custom
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onResetTemplates}
            title="Restore default templates"
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={() => setIsAdding((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-indigo-200 transition hover:bg-indigo-500/25"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Template</span>
          </button>
        </div>
      </div>

      {/* Add Template Inline Form */}
      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 space-y-3 rounded-xl border border-indigo-500/30 bg-[#08090d] p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-white">
              Create Custom Template
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const meta = CATEGORY_META[cat];
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`cursor-pointer rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                      selected
                        ? meta.badgeClass
                        : 'border-white/10 bg-white/5 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Template title (supports {n}, {total}, {time})"
            className="w-full rounded-lg border border-white/10 bg-[#12141c] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-indigo-500/60"
            required
          />

          <textarea
            rows={2}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Template message body..."
            className="w-full resize-none rounded-lg border border-white/10 bg-[#12141c] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-indigo-500/60"
            required
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="cursor-pointer rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-zinc-400 transition hover:bg-white/5 hover:text-zinc-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="cursor-pointer rounded-lg bg-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-400"
            >
              Save Template
            </button>
          </div>
        </form>
      )}

      {/* Template Grid */}
      <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
        {templates.map((tpl) => {
          const meta = CATEGORY_META[tpl.category];
          return (
            <div
              key={tpl.id}
              className={`group flex flex-col justify-between rounded-xl border p-3.5 transition ${
                tpl.enabled
                  ? 'border-white/10 bg-[#08090d] hover:border-white/20'
                  : 'border-white/5 bg-[#08090d]/40 opacity-60 hover:opacity-85'
              }`}
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleTemplate(tpl.id)}
                      aria-label={`Toggle ${tpl.title}`}
                      className={`flex h-4.5 w-4.5 shrink-0 cursor-pointer items-center justify-center rounded border transition ${
                        tpl.enabled
                          ? 'border-indigo-400 bg-indigo-500 text-white'
                          : 'border-white/20 bg-transparent text-transparent hover:border-white/40'
                      }`}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </button>
                    <span
                      className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-medium ${meta.badgeClass}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${meta.dotClass}`} />
                      {meta.label}
                    </span>
                    {tpl.isCustom && (
                      <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-zinc-400">
                        Custom
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1 opacity-80 transition group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => onLoadToCustom(tpl)}
                      title="Load into Custom editor"
                      className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onSendTemplate(tpl)}
                      title="Send this template once"
                      className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-indigo-500/20 hover:text-indigo-300"
                    >
                      <Send className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTemplate(tpl.id)}
                      title="Delete template"
                      className="cursor-pointer rounded-md p-1 text-zinc-400 transition hover:bg-rose-500/20 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="truncate text-xs font-semibold text-white">
                  {tpl.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {tpl.body}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
