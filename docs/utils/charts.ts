import type { MenuItem } from '@/hooks/usePages';
import components from '@/component.config.json';

export const charts: MenuItem = components
  .find(group => group.id === 'display')
  .children.find(item => item.id === 'charts');
export const chartsUrl = charts.url;
