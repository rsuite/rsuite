import Icon from '@rsuite/icons/Icon';
import components from '@/component.config.json';
import { charts } from '@/utils/charts';
import { useApp } from '@/hooks/useApp';
import { Guide, Component, Ecology } from '@/components/icons';

export interface MenuItem {
  id?: string;
  name?: string;
  icon?: any;
  title?: string;
  components?: string[];
  target?: string;
  group?: boolean;
  url?: string;
  apis?: string[];
  hooks?: string[];
  children?: MenuItem[];
  packageName?: string;
  tag?: string;
  tagColor?: string;
  minVersion?: string;
  updateVersion?: string;
  keywords?: string[];
  designHash?: Record<string, string>;
}

export function matchesPage(item: MenuItem, query: string) {
  const terms = [
    item.name,
    item.id,
    item.title,
    item.keywords,
    item.apis,
    item.components,
    item.hooks
  ]
    .flat()
    .join(' ')
    .toLowerCase();
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every(word => terms.includes(word));
}

export default function usePages(): MenuItem[] {
  const { locales } = useApp();
  return [
    {
      id: 'guide',
      name: locales?.common?.guide,
      icon: <Icon as={() => <Guide />} style={{ fontSize: 20 }} />,
      children: [
        {
          id: 'overview',
          name: locales?.common?.guideOverview
        },
        {
          group: true,
          id: 'getting-started',
          name: locales?.common?.gettingStarted,
          children: [
            {
              id: 'introduction',
              name: locales?.common?.introduction
            },
            {
              id: 'usage',
              name: locales?.common?.usage
            },
            {
              id: 'design-principles',
              name: locales?.common?.designPrinciples
            },
            {
              id: 'composition',
              name: locales?.common?.composition
            },
            {
              id: 'accessibility',
              name: locales?.common?.accessibility
            },
            {
              id: 'migration-v6',
              name: locales?.common?.migrationV6,
              tag: 'New',
              tagColor: 'green'
            },
            {
              id: 'logs',
              name: locales?.common?.changeLog,
              target: '_blank',
              url: 'https://github.com/rsuite/rsuite/releases'
            }
          ]
        },
        {
          group: true,
          id: 'ai-for-agents',
          name: locales?.common?.aiForAgents,
          children: [
            {
              id: 'connect-ai',
              name: locales?.common?.connectAI
            },
            {
              id: 'llms',
              name: locales?.common?.llms,
              tag: 'New',
              tagColor: 'green'
            },
            {
              id: 'mcp-server',
              name: locales?.common?.mcpServer,
              tag: 'New',
              tagColor: 'green'
            },
            {
              id: 'skills',
              name: locales?.common?.skills,
              tag: 'New',
              tagColor: 'green'
            }
          ]
        },

        {
          group: true,
          id: 'frameworks',
          name: locales?.common?.frameworks,
          children: [
            {
              id: 'use-vite',
              name: locales?.common?.useVite
            },
            {
              id: 'use-next-app',
              name: locales?.common?.useNextApp
            },
            {
              id: 'use-next-pages',
              name: locales?.common?.useNextPages
            },
            {
              id: 'use-with-create-react-app',
              name: locales?.common?.useWithCreateReactApp
            }
          ]
        },

        {
          group: true,
          id: 'customization',
          name: locales?.common?.customization,
          children: [
            {
              id: 'official-themes',
              name: locales?.common?.officialThemes
            },
            {
              id: 'default-props',
              name: locales?.common?.defaultProps
            },
            {
              id: 'style-props',
              name: locales?.common?.styleProps
            },
            {
              id: 'css-variables',
              name: locales?.common?.cssVariables
            },
            {
              id: 'css-reset',
              name: locales?.common?.cssReset
            },
            {
              id: 'use-tailwind-css',
              name: locales?.common?.useTailwindCss
            },
            {
              id: 'i18n',
              name: locales?.common?.i18n
            },
            {
              id: 'rtl',
              name: locales?.common?.rtl
            }
          ]
        },

        {
          group: true,
          id: 'performance',
          name: locales?.common?.performance,
          children: [
            {
              id: 'optimizing-performance',
              name: locales?.common?.optimizingPerformance
            },
            {
              id: 'modularized',
              name: locales?.common?.modularized
            }
          ]
        }
      ]
    },
    {
      id: 'components',
      name: locales?.common?.components,
      icon: <Icon as={() => <Component />} style={{ fontSize: 20 }} />,
      children: components
    },
    {
      id: 'resources',
      name: locales?.common?.resources,
      icon: <Icon as={() => <Ecology />} style={{ fontSize: 20 }} />,
      children: [
        {
          id: 'overview',
          name: locales?.common?.resourcesOverview
        },
        {
          id: 'templates',
          name: locales?.common?.templates
        },
        {
          id: 'blocks',
          name: locales?.common?.blocks,
          keywords: ['blocks', 'recipes', '业务示例']
        },
        {
          id: charts.id,
          name: locales.common.charts,
          url: charts.url,
          keywords: [charts.name, charts.title, ...charts.keywords],
          target: charts.target
        },
        {
          id: 'icons',
          name: locales?.common?.icons
        },
        {
          id: 'design',
          name: locales?.common?.designResources
        },
        {
          id: 'colors',
          name: locales?.common?.colors
        },
        {
          id: 'theme-builder',
          name: locales?.common?.themeBuilder,
          keywords: ['theme builder', 'density', '主题', '密度']
        },
        {
          id: 'palette',
          name: locales?.common?.palette
        },
        {
          id: 'extensions',
          name: locales?.common?.extension
        },
        {
          id: 'examples',
          name: locales?.common?.examples
        }
      ]
    }
  ];
}
