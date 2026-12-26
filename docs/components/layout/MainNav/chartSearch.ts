import type { ComponentProps } from 'react';
import type { DocSearchModal } from '@docsearch/react';
import { charts, chartsUrl } from '@/utils/charts';

type TransformClient = ComponentProps<typeof DocSearchModal>['transformSearchClient'];
const terms = new Set([charts.id, charts.title, 'chart', ...charts.keywords].map(normalize));

function normalize(term: string) {
  return term.toLowerCase().replace(/[\s-]/g, '');
}

// Surface new guides while the external search index catches up.
const shortcuts = [
  ['resources/blocks', 'Blocks', '业务模块', 'recipes', '业务示例'],
  ['resources/theme-builder', 'Theme builder', '主题编辑器', '主题生成器'],
  ['guide/connect-ai', 'Connect AI', '连接 AI', 'design.md'],
  ['guide/design-principles', 'Design principles', '设计原则']
];
export function withChartSearch(zh: boolean): TransformClient {
  return client => ({
    ...client,
    async search<T>(
      requests: Parameters<typeof client.search>[0],
      options?: Parameters<typeof client.search>[1]
    ) {
      const response = await client.search<T>(requests, options);
      const first = response.results[0];
      const query = normalize(requests[0]?.query || '');
      const shortcut = shortcuts.find(([, ...names]) =>
        names.some(name => normalize(name) === query)
      );
      if ((!shortcut && !terms.has(query)) || !first || !('hits' in first)) {
        return response;
      }
      const url = shortcut ? (zh ? '/zh/' : '/') + shortcut[0] + '/' : chartsUrl;
      if (first.hits.some(hit => 'url' in hit && String(hit.url).endsWith(url))) return response;
      const result = shortcut
        ? {
            objectID: shortcut[0],
            url,
            type: 'lvl1',
            hierarchy: {
              lvl0: shortcut[0].startsWith('guide/')
                ? zh
                  ? '新手指南'
                  : 'Guide'
                : zh
                  ? '资源'
                  : 'Resources',
              lvl1: shortcut[zh ? 2 : 1]
            }
          }
        : {
            objectID: charts.packageName,
            url: chartsUrl,
            type: 'lvl1',
            hierarchy: {
              lvl0: zh ? '数据展示' : 'Data Display',
              lvl1: zh ? 'Charts 图表 · @rsuite/charts ↗' : 'Charts · @rsuite/charts ↗'
            }
          };
      // Keep the other results and avoid mutating the client's response cache.
      return {
        ...response,
        results: [
          {
            ...first,
            hits: [result as unknown as (typeof first.hits)[number], ...first.hits],
            nbHits: first.nbHits + 1
          },
          ...response.results.slice(1)
        ]
      };
    }
  });
}
