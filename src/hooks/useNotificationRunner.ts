import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  DeliveryStatus,
  GeneratorConfig,
  HistoryItem,
  LiveToast,
  NotificationTemplate,
  PermissionState,
  RunnerStatus,
  TemplateCategory,
} from '../types/notification';
import { NOTIFY_ICON_DATA_URI } from '../utils/notificationIcon';

interface UseNotificationRunnerOptions {
  config: GeneratorConfig;
  templates: NotificationTemplate[];
  simulateOnly: boolean;
}

function getInitialPermission(): PermissionState {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function formatTimeToken(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function interpolateTokens(text: string, index: number, total: number): string {
  const now = formatTimeToken(new Date());
  return text
    .replace(/\{n\}/gi, String(index))
    .replace(/\{total\}/gi, String(total))
    .replace(/\{time\}/gi, now);
}

export function useNotificationRunner({
  config,
  templates,
  simulateOnly,
}: UseNotificationRunnerOptions) {
  const [permission, setPermission] = useState<PermissionState>(getInitialPermission);
  const [status, setStatus] = useState<RunnerStatus>('idle');
  const [sentCount, setSentCount] = useState(0);
  const [countdownMs, setCountdownMs] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [liveToasts, setLiveToasts] = useState<LiveToast[]>([]);

  // Refs for accurate timer & latest state inside timeouts
  const configRef = useRef(config);
  const templatesRef = useRef(templates);
  const simulateOnlyRef = useRef(simulateOnly);
  const permissionRef = useRef(permission);

  configRef.current = config;
  templatesRef.current = templates;
  simulateOnlyRef.current = simulateOnly;
  permissionRef.current = permission;

  const statusRef = useRef<RunnerStatus>('idle');
  const sentCountRef = useRef(0);
  const seqIndexRef = useRef(0);
  const nextFireAtRef = useRef<number>(0);
  const remainingOnPauseRef = useRef<number>(0);
  const fireTimeoutRef = useRef<number | null>(null);
  const tickIntervalRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (fireTimeoutRef.current !== null) {
      window.clearTimeout(fireTimeoutRef.current);
      fireTimeoutRef.current = null;
    }
    if (tickIntervalRef.current !== null) {
      window.clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  }, []);

  // Sync permission when tab regains focus
  useEffect(() => {
    const syncPermission = () => {
      setPermission(getInitialPermission());
    };
    window.addEventListener('focus', syncPermission);
    document.addEventListener('visibilitychange', syncPermission);
    return () => {
      window.removeEventListener('focus', syncPermission);
      document.removeEventListener('visibilitychange', syncPermission);
    };
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch {
      const fallback = getInitialPermission();
      setPermission(fallback);
      return fallback;
    }
  }, []);

  const updateHistoryStatus = useCallback((id: string, nextStatus: DeliveryStatus) => {
    setHistory((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  }, []);

  const pushToast = useCallback(
    (title: string, body: string, simulated: boolean, category?: TemplateCategory) => {
      const toastId = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const toast: LiveToast = {
        id: toastId,
        title,
        body,
        timestamp: Date.now(),
        category,
        simulated,
      };
      setLiveToasts((prev) => [toast, ...prev].slice(0, 4));
      window.setTimeout(() => {
        setLiveToasts((prev) => prev.filter((t) => t.id !== toastId));
      }, 4500);
    },
    []
  );

  const pickPayload = useCallback((index: number, total: number) => {
    const cfg = configRef.current;
    const enabledTemplates = templatesRef.current.filter((t) => t.enabled);

    if (cfg.mode === 'custom' || enabledTemplates.length === 0) {
      const rawTitle = cfg.customTitle.trim() || 'NOTIFY Alert';
      const rawBody = cfg.customBody.trim() || 'Test notification payload delivered.';
      return {
        title: interpolateTokens(rawTitle, index, total),
        body: interpolateTokens(rawBody, index, total),
        templateTitle: cfg.mode === 'custom' ? undefined : 'Custom Fallback',
        category: undefined as TemplateCategory | undefined,
        tag: cfg.tagPrefix ? `${cfg.tagPrefix}-${index}` : undefined,
      };
    }

    let chosen: NotificationTemplate;
    if (cfg.mode === 'sequential') {
      chosen = enabledTemplates[seqIndexRef.current % enabledTemplates.length];
      seqIndexRef.current += 1;
    } else {
      const randIdx = Math.floor(Math.random() * enabledTemplates.length);
      chosen = enabledTemplates[randIdx];
    }

    return {
      title: interpolateTokens(chosen.title, index, total),
      body: interpolateTokens(chosen.body, index, total),
      templateTitle: chosen.title,
      category: chosen.category,
      tag: chosen.tag
        ? `${chosen.tag}-${index}`
        : cfg.tagPrefix
          ? `${cfg.tagPrefix}-${index}`
          : undefined,
    };
  }, []);

  const dispatchNotification = useCallback(
    (index: number, total: number, override?: { title: string; body: string; tag?: string }) => {
      const cfg = configRef.current;
      const payload = override
        ? {
            title: interpolateTokens(override.title, index, total),
            body: interpolateTokens(override.body, index, total),
            templateTitle: undefined,
            category: undefined as TemplateCategory | undefined,
            tag: override.tag,
          }
        : pickPayload(index, total);

      const historyId = `hist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const canSendNative =
        permissionRef.current === 'granted' && !simulateOnlyRef.current;

      let initialStatus: DeliveryStatus = canSendNative ? 'delivered' : 'simulated';

      if (canSendNative) {
        try {
          const notification = new Notification(payload.title, {
            body: payload.body,
            icon: cfg.useCustomIcon ? NOTIFY_ICON_DATA_URI : undefined,
            tag: payload.tag,
            requireInteraction: cfg.requireInteraction,
            silent: cfg.silent,
          });

          notification.onclick = () => {
            window.focus();
            updateHistoryStatus(historyId, 'clicked');
          };
          notification.onclose = () => {
            setHistory((prev) =>
              prev.map((item) =>
                item.id === historyId && item.status === 'delivered'
                  ? { ...item, status: 'closed' }
                  : item
              )
            );
          };
          notification.onerror = () => {
            updateHistoryStatus(historyId, 'error');
          };
        } catch {
          initialStatus = 'error';
        }
      }

      pushToast(payload.title, payload.body, !canSendNative, payload.category);

      const entry: HistoryItem = {
        id: historyId,
        title: payload.title,
        body: payload.body,
        mode: cfg.mode,
        templateTitle: payload.templateTitle,
        timestamp: Date.now(),
        index,
        total,
        status: initialStatus,
        tag: payload.tag,
      };

      setHistory((prev) => [entry, ...prev].slice(0, 100));
    },
    [pickPayload, pushToast, updateHistoryStatus]
  );

  const scheduleNextTick = useCallback(
    (delayMs: number) => {
      clearTimers();
      const clampedDelay = Math.max(250, delayMs);
      nextFireAtRef.current = Date.now() + clampedDelay;
      setCountdownMs(clampedDelay);

      tickIntervalRef.current = window.setInterval(() => {
        const remaining = Math.max(0, nextFireAtRef.current - Date.now());
        setCountdownMs(remaining);
      }, 100);

      fireTimeoutRef.current = window.setTimeout(() => {
        if (statusRef.current !== 'running') return;

        const total = Math.max(1, configRef.current.count);
        const nextIndex = sentCountRef.current + 1;
        dispatchNotification(nextIndex, total);
        sentCountRef.current = nextIndex;
        setSentCount(nextIndex);

        if (nextIndex >= total) {
          clearTimers();
          statusRef.current = 'completed';
          setStatus('completed');
          setCountdownMs(0);
        } else {
          scheduleNextTick(configRef.current.delaySeconds * 1000);
        }
      }, clampedDelay);
    },
    [clearTimers, dispatchNotification]
  );

  const start = useCallback(() => {
    clearTimers();
    const total = Math.max(1, configRef.current.count);
    sentCountRef.current = 0;
    seqIndexRef.current = 0;
    setSentCount(0);

    statusRef.current = 'running';
    setStatus('running');

    // Fire the first notification immediately
    dispatchNotification(1, total);
    sentCountRef.current = 1;
    setSentCount(1);

    if (total <= 1) {
      statusRef.current = 'completed';
      setStatus('completed');
      setCountdownMs(0);
      return;
    }

    scheduleNextTick(configRef.current.delaySeconds * 1000);
  }, [clearTimers, dispatchNotification, scheduleNextTick]);

  const pause = useCallback(() => {
    if (statusRef.current !== 'running') return;
    const remaining = Math.max(0, nextFireAtRef.current - Date.now());
    remainingOnPauseRef.current = remaining;
    clearTimers();
    statusRef.current = 'paused';
    setStatus('paused');
    setCountdownMs(remaining);
  }, [clearTimers]);

  const resume = useCallback(() => {
    if (statusRef.current !== 'paused') return;
    statusRef.current = 'running';
    setStatus('running');
    const remaining =
      remainingOnPauseRef.current > 0
        ? remainingOnPauseRef.current
        : configRef.current.delaySeconds * 1000;
    scheduleNextTick(remaining);
  }, [scheduleNextTick]);

  const stop = useCallback(() => {
    clearTimers();
    statusRef.current = 'idle';
    sentCountRef.current = 0;
    seqIndexRef.current = 0;
    remainingOnPauseRef.current = 0;
    setStatus('idle');
    setSentCount(0);
    setCountdownMs(0);
  }, [clearTimers]);

  const sendSingle = useCallback(
    (override?: { title: string; body: string; tag?: string }) => {
      dispatchNotification(1, 1, override);
    },
    [dispatchNotification]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setLiveToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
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
  };
}
