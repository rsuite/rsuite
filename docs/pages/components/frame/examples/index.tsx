'use client';

import ExampleLoader from '@/components/ExampleLoader';

// Define all example component mappings
const examples = {
  insights: () => import('./insights'),
  horizontal: () => import('./horizontal'),
  vertical: () => import('./vertical'),
  center: () => import('./center'),
  'right-sidebar': () => import('./right-sidebar')
};

export default function Page() {
  return <ExampleLoader examples={examples} defaultExample="horizontal" />;
}
