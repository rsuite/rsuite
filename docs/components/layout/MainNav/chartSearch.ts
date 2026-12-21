import type { ComponentProps } from 'react';
import type { DocSearchModal } from '@docsearch/react';
import { charts, chartsUrl } from '@/utils/charts';

type TransformClient = ComponentProps<typeof DocSearchModal>['transformSearchClient'];
const terms = new Set([charts.id, charts.title, 'chart', ...charts.keywords].map(normalize));

function normalize(term: string) {
  return term.toLowerCase().replace(/[\s-]/g, '');
}

// The external gallery is outside the main site's DocSearch index.
export function withChartSearch(zh: boolean): TransformClient {
  return client => ({
    ...client,
    async search<T>(
      requests: Parameters<typeof client.search>[0],
      options?: Parameters<typeof client.search>[1]
    ) {
      const response = await client.search<T>(requests, options);
      const first = response.results[0];
      if (!terms.has(normalize(requests[0]?.query || '')) || !first || !('hits' in first)) {
        return response;
      }
      if (first.hits.some(hit => 'url' in hit && hit.url === chartsUrl)) return response;
      const chart = {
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
            hits: [chart as unknown as (typeof first.hits)[number], ...first.hits],
            nbHits: first.nbHits + 1
          },
          ...response.results.slice(1)
        ]
      };
    }
  });
}
