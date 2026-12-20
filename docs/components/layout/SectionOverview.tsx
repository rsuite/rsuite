import Link from '@/components/Link';
import usePages, { type MenuItem } from '@/hooks/usePages';
import { useApp } from '@/hooks/useApp';
import styles from './SectionOverview.module.scss';

const descriptions: Record<string, { en: string; zh: string }> = {
  'getting-started': {
    en: 'Build a strong foundation with installation, composition, accessibility and upgrade guidance.',
    zh: '从安装、组合、无障碍和版本升级开始，建立可靠的使用基础。'
  },
  'ai-for-agents': {
    en: 'Connect documentation and workflow context to the tools that help you ship faster.',
    zh: '把文档和工作流接入 AI 工具，让开发过程更高效。'
  },
  frameworks: {
    en: 'Start React Suite in Vite, Next.js or Create React App with a setup that fits your stack.',
    zh: '根据你的技术栈，在 Vite、Next.js 或 Create React App 中快速开始。'
  },
  customization: {
    en: 'Tune themes, tokens, resets and direction without fighting the design system.',
    zh: '从主题、设计变量、样式重置和 RTL 方向调整你的界面。'
  },
  performance: {
    en: 'Keep production bundles lean and interfaces responsive as your app grows.',
    zh: '让生产构建保持轻量，并在应用增长时维持流畅体验。'
  },
  resources: {
    en: 'Find templates, icons, colors and extension projects for your next interface.',
    zh: '获取模板、图标、色彩和扩展项目，为下一次界面设计提供素材。'
  },
  design: {
    en: 'Use ready-made references and design files to keep product decisions aligned.',
    zh: '使用现成的设计参考和文件，让产品决策保持一致。'
  },
  colors: {
    en: 'Explore the color system and the tools for building a palette that fits your product.',
    zh: '探索色彩系统，并创建适合产品的配色方案。'
  },
  templates: {
    en: 'Start from a working project instead of a blank screen.',
    zh: '从可运行的项目开始，而不是面对空白页面。'
  },
  icons: {
    en: 'Browse the official icon collection and connect the libraries your product already uses.',
    zh: '浏览官方图标集合，并接入项目中已有的图标库。'
  },
  examples: {
    en: 'See complete applications and focused examples built with React Suite.',
    zh: '查看使用 React Suite 构建的完整应用和实战示例。'
  },
  extensions: {
    en: 'Add charts, navigation, forms and other focused extensions to your toolkit.',
    zh: '为工具箱补充图表、导航、表单等业务扩展。'
  },
  palette: {
    en: 'Generate a theme palette and preview it inside a working interface.',
    zh: '生成主题配色，并在真实界面中预览效果。'
  }
};

function GroupCard({
  group,
  language,
  sectionId,
  index
}: {
  group: MenuItem;
  language: string;
  sectionId: string;
  index: number;
}) {
  const items = group.children
    ? group.children.filter(item => item.id && !item.url).slice(0, 4)
    : group.id
      ? [group]
      : [];
  const copy = descriptions[group.id]?.[language === 'zh' ? 'zh' : 'en'];
  return (
    <section className={styles.card}>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span className={styles.cardIndex}>{String(index + 1).padStart(2, '0')}</span>
          <h2>{language === 'zh' && group.title ? group.title : group.name}</h2>
        </div>
        <p>{copy}</p>
        <div className={styles.links}>
          {items.map(item => (
            <Link key={item.id} href={'/' + sectionId + '/' + item.id}>
              {language === 'zh' && item.title ? item.title : item.name}
              <span aria-hidden>↗</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function SectionOverview({ sectionId }: { sectionId: 'guide' | 'resources' }) {
  const { language } = useApp();
  const section = usePages().find(item => item.id === sectionId);
  if (!section) return null;
  const groups = section.children.filter(item => item.id !== 'overview' && (item.group || sectionId === 'resources'));
  const isGuide = sectionId === 'guide';
  return (
    <div className={styles.overview}>
      <div className={styles.hero}>
        <span className={styles.eyebrow}>{isGuide ? 'GUIDE / OVERVIEW' : 'RESOURCES / OVERVIEW'}</span>
        <p className={styles.heroLead}>
            {isGuide
              ? language === 'zh'
                ? '从基础用法到生产实践，建立稳定、可复用的 React Suite 使用路径。'
                : 'A practical path from first install to production-ready React Suite patterns.'
              : language === 'zh'
                ? '精选模板、图标、色彩和扩展，让界面设计更快落地。'
                : 'A focused collection of templates, icons, color tools and extensions.'}
        </p>
      </div>
      <div id="ad-view" />
      <div className={styles.grid}>
        {groups.map((group, index) => (
          <GroupCard key={group.id} group={group} language={language} sectionId={sectionId} index={index} />
        ))}
      </div>
    </div>
  );
}
