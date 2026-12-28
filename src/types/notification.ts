export type NotificationMode = 'custom' | 'sequential' | 'random';

export type RunnerStatus = 'idle' | 'running' | 'paused' | 'completed';

export type PermissionState = NotificationPermission | 'unsupported';

export type DeliveryStatus =
  | 'delivered'
  | 'clicked'
  | 'closed'
  | 'simulated'
  | 'error';

export type TemplateCategory =
  | 'payments'
  | 'devops'
  | 'security'
  | 'social'
  | 'ecommerce';

export interface NotificationTemplate {
  id: string;
  title: string;
  body: string;
  category: TemplateCategory;
  tag?: string;
  enabled: boolean;
  isCustom?: boolean;
}

export interface GeneratorConfig {
  mode: NotificationMode;
  customTitle: string;
  customBody: string;
  delaySeconds: number;
  count: number;
  requireInteraction: boolean;
  silent: boolean;
  useCustomIcon: boolean;
  tagPrefix: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  body: string;
  mode: NotificationMode;
  templateTitle?: string;
  timestamp: number;
  index: number;
  total: number;
  status: DeliveryStatus;
  tag?: string;
}

export interface LiveToast {
  id: string;
  title: string;
  body: string;
  timestamp: number;
  category?: TemplateCategory;
  simulated: boolean;
}
