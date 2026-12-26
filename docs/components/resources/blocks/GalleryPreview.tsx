import { lazy, Suspense } from 'react';
import type { BlockProps } from '@/public/react/blocks/kit';

const previews = {
  revenue: lazy(() => import('@/public/react/blocks/revenue')),
  wallet: lazy(() => import('@/public/react/blocks/wallet')),
  'project-board': lazy(() => import('@/public/react/blocks/project-board')),
  cart: lazy(() => import('@/public/react/blocks/cart')),
  traffic: lazy(() => import('@/public/react/blocks/traffic')),
  schedule: lazy(() => import('@/public/react/blocks/schedule')),
  'order-filters': lazy(() => import('@/public/react/blocks/order-filters')),
  'registration-form': lazy(() => import('@/public/react/blocks/registration-form')),
  shipment: lazy(() => import('@/public/react/blocks/shipment')),
  inbox: lazy(() => import('@/public/react/blocks/inbox')),
  files: lazy(() => import('@/public/react/blocks/files')),
  'member-editor': lazy(() => import('@/public/react/blocks/member-editor')),
  retention: lazy(() => import('@/public/react/blocks/retention')),
  plans: lazy(() => import('@/public/react/blocks/plans')),
  expenses: lazy(() => import('@/public/react/blocks/expenses')),
  hiring: lazy(() => import('@/public/react/blocks/hiring')),
  uptime: lazy(() => import('@/public/react/blocks/uptime')),
  onboarding: lazy(() => import('@/public/react/blocks/onboarding')),
  deals: lazy(() => import('@/public/react/blocks/deals')),
  invoice: lazy(() => import('@/public/react/blocks/invoice')),
  'remote-select': lazy(() => import('@/public/react/blocks/remote-select')),
  notifications: lazy(() => import('@/public/react/blocks/notifications')),
  'tree-permissions': lazy(() => import('@/public/react/blocks/tree-permissions')),
  connections: lazy(() => import('@/public/react/blocks/connections'))
};
export type BlockId = keyof typeof previews;
export function isBlock(id: unknown): id is BlockId {
  return typeof id === 'string' && Object.hasOwn(previews, id);
}
export default function GalleryPreview({
  id,
  zh,
  brandColor
}: BlockProps & { id: BlockId; brandColor?: string }) {
  const Preview = previews[id];
  return (
    <Suspense fallback={<span role="status">{zh ? '加载中…' : 'Loading…'}</span>}>
      <Preview zh={zh} brandColor={brandColor} />
    </Suspense>
  );
}
