import { useCallback, useEffect, useState } from 'react';
import { Bell, Info, ShieldAlert } from 'lucide-react';
import { GeneratorControls } from './components/GeneratorControls';
import { Header } from './components/Header';
import { NotificationHistory } from './components/NotificationHistory';
import { NotificationPreview } from './components/NotificationPreview';
import { StudioFullscreen } from './components/StudioFullscreen';
import { TemplateLibrary } from './components/TemplateLibrary';
import { DEFAULT_TEMPLATES } from './data/defaultTemplates';
import { useNotificationRunner } from './hooks/useNotificationRunner';
import type {
  GeneratorConfig,
  HistoryItem,
  NotificationTemplate,
} from './types/notification';

const STORAGE_TEMPLATES_KEY = 'notify_templates_v1';

const INITIAL_CONFIG: GeneratorConfig = {
  mode: 'sequential',
  customTitle: 'NOTIFY Test Alert · #{n}',
  customBody:
    'Real-time browser notification #{n} of {total} dispatched at {time}.',
  delaySeconds: 2,
  count: 5,
  requireInteraction: false,
  silent: false,
  useCustomIcon: true,
  tagPrefix: 'notify',
};

function loadTemplates(): NotificationTemplate[] {
  try {
    const raw = localStorage.getItem(STORAGE_TEMPLATES_KEY);
    if (!raw) return DEFAULT_TEMPLATES;
    const parsed = JSON.parse(raw) as NotificationTemplate[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_TEMPLATES;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export function App() {
  const [config, setConfig] = useState<GeneratorConfig>(INITIAL_CONFIG);
  const [templates, setTemplates] = useState<NotificationTemplate[]>(loadTemplates);
  const [simulateOnly, setSimulateOnly] = useState(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return true;
    }
    return false;
  });
  const [isStudioOpen, setIsStudioOpen] = useState(false);

  const isIOS =
    typeof navigator !== 'undefined' &&
    (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TEMPLATES_KEY, JSON.stringify(templates));
    } catch {
      // Ignore storage quota errors
    }
  }, [templates]);

  const {
    permission,
    status,
    sentCount,
    countdownMs,
    history,
    liveToasts,
    requestPermission,
    start,
    pause,
    resume,
    stop,
    sendSingle,
    clearHistory,
    dismissToast,
  } = useNotificationRunner({
    config,
    templates,
    simulateOnly,
  });

  const handleConfigChange = useCallback((patch: Partial<GeneratorConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleToggleTemplate = useCallback((id: string) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, enabled: !t.enabled } : t))
    );
  }, []);

  const handleAddTemplate = useCallback(
    (tpl: Omit<NotificationTemplate, 'id' | 'enabled' | 'isCustom'>) => {
      const next: NotificationTemplate = {
        ...tpl,
        id: `tpl-custom-${Date.now()}`,
        enabled: true,
        isCustom: true,
      };
      setTemplates((prev) => [next, ...prev]);
    },
    []
  );

  const handleDeleteTemplate = useCallback((id: string) => {
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const handleResetTemplates = useCallback(() => {
    setTemplates(DEFAULT_TEMPLATES);
  }, []);

  const handleLoadToCustom = useCallback((tpl: NotificationTemplate) => {
    setConfig((prev) => ({
      ...prev,
      mode: 'custom',
      customTitle: tpl.title,
      customBody: tpl.body,
    }));
  }, []);

  const handleSendTemplate = useCallback(
    (tpl: NotificationTemplate) => {
      sendSingle({ title: tpl.title, body: tpl.body, tag: tpl.tag });
    },
    [sendSingle]
  );

  const handleResendHistory = useCallback(
    (item: HistoryItem) => {
      sendSingle({ title: item.title, body: item.body, tag: item.tag });
    },
    [sendSingle]
  );

  const enabledTemplateCount = templates.filter((t) => t.enabled).length;

  return (
    <div className="min-h-screen bg-[#08090d] text-zinc-100">
      <Header
        permission={permission}
        status={status}
        simulateOnly={simulateOnly}
        onToggleSimulate={() => setSimulateOnly((prev) => !prev)}
        onRequestPermission={requestPermission}
        onEnterStudio={() => setIsStudioOpen(true)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Permission Banner */}
        {permission === 'default' && !simulateOnly && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Browser notification permission is not granted yet
                </p>
                <p className="text-xs text-indigo-200/80">
                  Allow notifications to dispatch real OS push alerts, or use Sim
                  Mode for visual-only previews.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={requestPermission}
              className="cursor-pointer rounded-xl bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 transition hover:bg-indigo-400"
            >
              Grant Permission
            </button>
          </div>
        )}

        {permission === 'denied' && !simulateOnly && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-300">
                <ShieldAlert className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  Notifications are blocked by your browser
                </p>
                <p className="text-xs text-amber-200/80">
                  Enable notifications in your browser&apos;s site settings to
                  receive OS push alerts. In-app preview echo remains active.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setSimulateOnly(true)}
              className="cursor-pointer rounded-xl border border-amber-400/40 bg-amber-500/20 px-3 py-1.5 text-xs font-medium text-amber-200 transition hover:bg-amber-500/30"
            >
              Switch to Sim Mode
            </button>
          </div>
        )}

        {permission === 'unsupported' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/25 bg-indigo-500/10 px-4 py-3.5">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300">
                <Info className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {isIOS
                    ? 'OS Push is unavailable in iOS browser tabs'
                    : 'Browser Notification API is unavailable here'}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-indigo-200/80">
                  {isIOS
                    ? 'On iPhone/iPad, Chrome and other browsers cannot trigger OS push notifications directly. Apple only supports Web Push in Safari (iOS 16.4+) after tapping Share → Add to Home Screen. Running in In-App Sim Mode so previews, timers, and history still work.'
                    : 'This browser or context does not expose the Notification API. Running in In-App Sim Mode so previews, timers, and history still work.'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Main Responsive Dashboard Grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Controls & Templates */}
          <div className="space-y-6 lg:col-span-7">
            <GeneratorControls
              config={config}
              status={status}
              sentCount={sentCount}
              countdownMs={countdownMs}
              enabledTemplateCount={enabledTemplateCount}
              onChange={handleConfigChange}
              onStart={start}
              onPause={pause}
              onResume={resume}
              onStop={stop}
              onSendOnce={() => sendSingle()}
            />

            <TemplateLibrary
              templates={templates}
              onToggleTemplate={handleToggleTemplate}
              onAddTemplate={handleAddTemplate}
              onDeleteTemplate={handleDeleteTemplate}
              onResetTemplates={handleResetTemplates}
              onLoadToCustom={handleLoadToCustom}
              onSendTemplate={handleSendTemplate}
            />
          </div>

          {/* Right Column: Live Preview & History */}
          <div className="space-y-6 lg:col-span-5">
            <NotificationPreview
              config={config}
              templates={templates}
              liveToasts={liveToasts}
              onDismissToast={dismissToast}
            />

            <NotificationHistory
              history={history}
              onClear={clearHistory}
              onResend={handleResendHistory}
            />
          </div>
        </div>
      </main>

      <StudioFullscreen
        isOpen={isStudioOpen}
        config={config}
        status={status}
        sentCount={sentCount}
        countdownMs={countdownMs}
        liveToasts={liveToasts}
        onClose={() => setIsStudioOpen(false)}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onStop={stop}
        onSendOnce={() => sendSingle()}
        onDismissToast={dismissToast}
      />
    </div>
  );
}

export default App;
