import type { NotificationTemplate } from '../types/notification';

export const DEFAULT_TEMPLATES: NotificationTemplate[] = [
  {
    id: 'tpl-payment-1',
    title: 'Payment Received · $249.00',
    body: 'Acme Corp completed an annual Pro subscription invoice (#INV-4092).',
    category: 'payments',
    tag: 'billing',
    enabled: true,
  },
  {
    id: 'tpl-devops-1',
    title: 'Production Deploy Succeeded',
    body: 'v2.14.0 rolled out to 12 edge regions in 38s with zero errors.',
    category: 'devops',
    tag: 'deploy',
    enabled: true,
  },
  {
    id: 'tpl-security-1',
    title: 'New Sign-In Detected',
    body: 'Chrome on macOS signed in from San Francisco, CA. Review activity if unexpected.',
    category: 'security',
    tag: 'auth',
    enabled: true,
  },
  {
    id: 'tpl-social-1',
    title: 'Maya Lin mentioned you',
    body: '"Can we ship the updated notification preview before the 4 PM demo?"',
    category: 'social',
    tag: 'mention',
    enabled: true,
  },
  {
    id: 'tpl-ecommerce-1',
    title: 'Order #88412 Shipped',
    body: 'Your package is out for delivery and scheduled to arrive today by 5:30 PM.',
    category: 'ecommerce',
    tag: 'shipping',
    enabled: true,
  },
  {
    id: 'tpl-devops-2',
    title: 'Latency Spike Resolved',
    body: 'API p95 response time returned to 42ms across us-east-1 clusters.',
    category: 'devops',
    tag: 'alert',
    enabled: true,
  },
];

export const CATEGORY_META: Record<
  NotificationTemplate['category'],
  { label: string; badgeClass: string; dotClass: string }
> = {
  payments: {
    label: 'Payments',
    badgeClass: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25',
    dotClass: 'bg-emerald-400',
  },
  devops: {
    label: 'DevOps',
    badgeClass: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/25',
    dotClass: 'bg-indigo-400',
  },
  security: {
    label: 'Security',
    badgeClass: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
    dotClass: 'bg-amber-400',
  },
  social: {
    label: 'Social',
    badgeClass: 'bg-sky-500/10 text-sky-300 border-sky-500/25',
    dotClass: 'bg-sky-400',
  },
  ecommerce: {
    label: 'Commerce',
    badgeClass: 'bg-violet-500/10 text-violet-300 border-violet-500/25',
    dotClass: 'bg-violet-400',
  },
};
