import { useEffect, useState } from 'react';
import { LuArrowUpRight, LuCode2, LuLayoutGrid, LuPenTool } from 'react-icons/lu';
import Link from '@/components/Link';
import Page from '@/components/layout/Page';
import BlocksArt from '@/components/resources/blocks/BlocksArt';
import DesignArt from '@/components/resources/design/DesignArt';
import CodeWindow from '@/components/resources/examples/CodeWindow';
import { Charts } from '@/components/thumbnails/dataDisplay';
import Puzzle from '@/components/resources/extensions/Puzzle';
import IconKeys from '@/components/resources/icons/IconKeys';
import SwatchStack from '@/components/resources/palette/SwatchStack';
import { getTemplates, screenshot } from '@/components/resources/templates/catalog';
import { useApp } from '@/hooks/useApp';
import usePages from '@/hooks/usePages';
import { getPalette } from '@/utils/palette';
import styles from './index.module.scss';

const filters = [
  { id: 'all', en: 'All', zh: '全部', Icon: LuLayoutGrid },
  { id: 'design', en: 'Design', zh: '设计', Icon: LuPenTool },
  { id: 'code', en: 'Development', zh: '开发', Icon: LuCode2 }
] as const;
type Filter = (typeof filters)[number]['id'];

function Templates() {
  const { language, theme } = useApp();
  const [admin, project] = getTemplates(language === 'zh');
  const [mode, setMode] = useState<'light' | 'dark'>('light');
  const siteTheme = theme?.[0];
  useEffect(() => {
    setMode(siteTheme === 'dark' || siteTheme === 'high-contrast' ? 'dark' : 'light');
  }, [siteTheme]);

  return (
    <div className={styles.screens}>
      <img src={screenshot(project, mode, 1)} alt="" width={1920} height={1200} />
      <img src={screenshot(admin, mode)} alt="" width={1920} height={1200} />
    </div>
  );
}

function Colors() {
  return (
    <div className={styles.fan}>
      {['red', 'orange', 'yellow', 'green', 'cyan', 'blue', 'violet'].map((family, index) => (
        <div key={family} style={{ transform: `rotate(${(index - 3) * 20}deg)` }}>
          {[300, 400, 500, 600, 700].map(level => (
            <span key={level} style={{ background: `var(--rs-${family}-${level})` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

const palette = getPalette('#795BFF');

const previews = {
  blocks: {
    group: 'code',
    en: 'Explore 24 interactive examples and copy the TypeScript into your project.',
    zh: '体验 24 个业务场景，复制 TypeScript 源码到项目中。',
    Art: BlocksArt
  },
  templates: {
    group: 'code',
    en: 'Explore admin, project, support and storefront templates in light and dark themes.',
    zh: '预览管理后台、项目管理、客服工单和电商店铺，获取模板源码。',
    Art: Templates
  },
  charts: {
    group: 'code',
    en: 'Try 11 chart types and copy the TypeScript from 29 live examples.',
    zh: '体验 11 种图表，复制 29 个交互示例的 TypeScript 源码。',
    Art: Charts
  },
  icons: {
    group: 'design',
    en: 'Customize an icon and copy its JSX or download the SVG.',
    zh: '调整图标大小和颜色，复制 JSX 或下载 SVG。',
    Art: IconKeys
  },
  design: {
    group: 'design',
    en: 'Check component specs and get the Figma and Sketch libraries.',
    zh: '查看组件设计规范，获取 Figma 和 Sketch 组件库。',
    Art: DesignArt
  },
  colors: {
    group: 'design',
    en: 'Browse 90 shades, check contrast and copy CSS variables.',
    zh: '浏览九组色阶，检查对比度并复制 CSS 变量。',
    Art: Colors
  },
  'theme-builder': {
    group: 'design',
    en: 'Preview colors and density on real forms and tables.',
    zh: '在真实表单和表格上预览配色与信息密度。',
    Art: () => <SwatchStack palette={getPalette('#12AB8B')} />
  },
  palette: {
    group: 'design',
    en: 'Turn a brand color into ten shades and try them on live components.',
    zh: '用品牌色生成十个色阶，在真实组件上预览配色。',
    Art: () => <SwatchStack palette={palette} />
  },
  extensions: {
    group: 'code',
    en: 'Find packages for charts, forms, layouts and pickers.',
    zh: '查找图表、表单、布局和选择器扩展，复制安装命令。',
    Art: Puzzle
  },
  examples: {
    group: 'code',
    en: 'Run examples of routing, theming and localization in your framework.',
    zh: '选择框架，在本地运行路由、主题和国际化示例。',
    Art: CodeWindow
  }
} as const;

function ResourceGallery() {
  const locale = useApp().language === 'zh' ? 'zh' : 'en';
  const [filter, setFilter] = useState<Filter>('all');
  const resources = usePages().find(section => section.id === 'resources')?.children ?? [];

  return (
    <>
      <div
        className={styles.filters}
        role="group"
        aria-label={locale === 'zh' ? '资源分类' : 'Filter resources'}
      >
        {filters.map(({ id, Icon, ...label }) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            <Icon aria-hidden />
            {label[locale]}
          </button>
        ))}
      </div>
      <div className={styles.gallery} data-filter={filter}>
        {resources.map(({ id, name, url, target }) => {
          if (id === 'overview') return null;
          const preview = previews[id as keyof typeof previews];
          if (filter !== 'all' && filter !== preview?.group) return null;
          const Art = preview?.Art;
          return (
            <Link
              key={id}
              href={url || `/resources/${id}`}
              target={target}
              rel={target ? 'noopener noreferrer' : undefined}
              className={styles.card}
            >
              <div className={styles.preview} data-art={id} aria-hidden dir="ltr">
                {Art && <Art />}
              </div>
              <div className={styles.caption}>
                <h2>
                  {name}
                  <LuArrowUpRight aria-hidden />
                </h2>
                <p>{preview?.[locale]}</p>
              </div>
            </Link>
          );
        })}
      </div>
      <div id="ad-view" />
    </>
  );
}

const components = { 'resource-gallery': ResourceGallery };

export default function ResourcesOverview() {
  return <Page hidePageNav inDocsComponents={components} />;
}
