import catalog from '@/public/react/blocks/index.json';
import type { BlockId } from './GalleryPreview';

export const groups = {
  all: ['All', '全部'],
  analytics: ['Analytics', '数据分析'],
  work: ['Productivity', '协作办公'],
  commerce: ['Commerce', '销售与电商'],
  finance: ['Finance', '财务与计费'],
  team: ['People', '团队与人事'],
  settings: ['Account', '账号与设置']
};
export type Group = keyof typeof groups;
export const blocks = catalog.map(b => ({
  ...b,
  id: b.id as BlockId,
  group: b.group as Exclude<Group, 'all'>,
  title: [b.title, b.zhTitle]
}));
export type BlockInfo = (typeof blocks)[number];

export function filterBlocks(group: Group, query: string) {
  const words = query.trim().toLowerCase().split(/\s+/);
  const component = blocks
    .flatMap(b => b.components)
    .find(c => c.toLowerCase() === query.trim().toLowerCase());
  return blocks.filter(b => {
    if (group !== 'all' && b.group !== group) return false;
    if (component) return b.components.includes(component);
    const text = [
      b.id,
      ...b.title,
      b.description,
      b.zh,
      ...b.components,
      ...b.keywords,
      ...groups[b.group]
    ]
      .join(' ')
      .toLowerCase();
    return words.every(word => text.includes(word));
  });
}
