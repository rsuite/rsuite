import { LuBox, LuLanguages, LuPalette, LuLayoutPanelTop, LuType } from 'react-icons/lu';
import {
  SiBabel,
  SiElectron,
  SiGatsby,
  SiHtml5,
  SiLess,
  SiNextdotjs,
  SiPostcss,
  SiPreact,
  SiReact,
  SiReactrouter,
  SiReason,
  SiRemix,
  SiRollupdotjs,
  SiSnowpack,
  SiStyledcomponents,
  SiTypescript,
  SiVite
} from 'react-icons/si';
import type { IconType } from 'react-icons';

export const categories = {
  all: ['All', '全部'],
  frameworks: ['Frameworks', '框架'],
  tools: ['Build tools', '构建工具'],
  styles: ['Styling & themes', '样式与主题'],
  i18n: ['Internationalization', '国际化'],
  desktop: ['Desktop', '桌面应用'],
  legacy: ['Legacy', '旧版参考']
};

export type Filter = keyof typeof categories;
type Topic = Exclude<Filter, 'all' | 'legacy'>;
type Setup = 'pnpm' | 'npm' | 'unlocked' | 'yarn' | 'static';

export interface Example {
  folder: string;
  name: string;
  topic: Topic;
  icon: IconType;
  color?: string;
  description: [string, string];
  setup: Setup;
  script?: 'dev' | 'start' | 'develop' | 'build';
  version: 6 | 5 | 4 | null;
  node?: string;
}

export const featured: Example[] = [
  {
    folder: 'with-vite',
    name: 'Vite',
    topic: 'tools',
    icon: SiVite,
    color: '#8454ed',
    version: 6,
    setup: 'pnpm',
    description: [
      'Lazy-load a date range picker in a React app with hot reload.',
      '体验热更新，按需加载日期范围选择器。'
    ]
  },
  {
    folder: 'with-nextjs-app',
    name: 'Next.js App Router',
    topic: 'frameworks',
    icon: SiNextdotjs,
    version: 6,
    setup: 'pnpm',
    description: [
      'Share styles and CustomProvider across routes in the root layout.',
      '在根布局中引入样式，跨路由共享 CustomProvider。'
    ]
  },
  {
    folder: 'with-typescript',
    name: 'TypeScript',
    topic: 'tools',
    icon: SiTypescript,
    color: '#3178c6',
    version: 6,
    setup: 'npm',
    description: [
      'Build typed React components with Webpack and Babel.',
      '用 Webpack 和 Babel 构建带类型的 React 组件。'
    ]
  }
];

export const examples: Example[] = [
  ...featured,
  {
    folder: 'with-nextjs-pages',
    name: 'Next.js Pages Router',
    topic: 'frameworks',
    icon: SiNextdotjs,
    version: 6,
    setup: 'npm',
    description: [
      'Load global CSS and set the theme in _app.tsx.',
      '在 _app.tsx 中加载全局样式并设置主题。'
    ]
  },
  {
    folder: 'with-react-router',
    name: 'React Router',
    topic: 'frameworks',
    icon: SiReactrouter,
    color: '#ef4554',
    version: 6,
    setup: 'npm',
    description: ['Connect Nav links to client-side routes.', '将 Nav 导航项连接到客户端路由。']
  },
  {
    folder: 'with-remix',
    name: 'Remix',
    topic: 'frameworks',
    icon: SiRemix,
    version: 6,
    setup: 'npm',
    description: [
      'Share a page layout across routes with React Router 7 and Vite.',
      '通过 React Router 7 和 Vite 在多个路由间复用页面布局。'
    ]
  },
  {
    folder: 'with-gatsby',
    name: 'Gatsby',
    topic: 'frameworks',
    icon: SiGatsby,
    color: '#9651d1',
    version: 6,
    setup: 'pnpm',
    script: 'develop',
    description: ['Add panels and buttons to a static site.', '在静态站点中使用面板和按钮。']
  },
  {
    folder: 'with-umi',
    name: 'UmiJS',
    topic: 'frameworks',
    icon: LuLayoutPanelTop,
    color: '#2184e7',
    version: 6,
    setup: 'npm',
    node: '24',
    description: [
      'Follow the system theme in a shared Umi layout.',
      '让 Umi 的共享布局跟随系统主题切换。'
    ]
  },
  {
    folder: 'with-preact',
    name: 'Preact',
    topic: 'frameworks',
    icon: SiPreact,
    color: '#8856d1',
    version: 6,
    setup: 'npm',
    description: [
      'Use React Suite with Preact’s React compatibility layer.',
      '通过 Preact 的 React 兼容层使用组件。'
    ]
  },
  {
    folder: 'create-react-app',
    name: 'Create React App',
    topic: 'tools',
    icon: SiReact,
    color: '#089dbc',
    version: 6,
    setup: 'pnpm',
    script: 'start',
    description: ['Configure an existing CRA project with CRACO.', '用 CRACO 配置已有的 CRA 项目。']
  },
  {
    folder: 'with-parcel',
    name: 'Parcel',
    topic: 'tools',
    icon: LuBox,
    color: '#c1843b',
    version: 6,
    setup: 'npm',
    script: 'start',
    description: ['Bundle a React app from an HTML entry point.', '从 HTML 入口打包 React 应用。']
  },
  {
    folder: 'with-styled-components',
    name: 'styled-components',
    topic: 'styles',
    icon: SiStyledcomponents,
    color: '#d45692',
    version: 6,
    setup: 'npm',
    description: [
      'Extend Button with custom styles in JavaScript.',
      '用 JavaScript 扩展 Button 的样式。'
    ]
  },
  {
    folder: 'custom-i18n',
    name: 'React Intl',
    topic: 'i18n',
    icon: LuLanguages,
    color: '#079e92',
    version: 6,
    setup: 'pnpm',
    description: [
      'Switch translations, dates and currencies between English and Chinese.',
      '在中英文之间切换文案、日期和货币格式。'
    ]
  },
  {
    folder: 'with-electron',
    name: 'Electron',
    topic: 'desktop',
    icon: SiElectron,
    color: '#168ea3',
    version: 6,
    setup: 'pnpm',
    script: 'start',
    description: [
      'Run React Suite in a desktop window with Electron Forge.',
      '使用 Electron Forge 在桌面窗口中运行 React Suite。'
    ]
  },
  {
    folder: 'custom-multiple-themes',
    name: 'Multiple themes',
    topic: 'styles',
    icon: LuPalette,
    color: '#8c62d1',
    version: 5,
    setup: 'unlocked',
    description: ['Compile multiple Less themes with Webpack.', '使用 Webpack 编译多套 Less 主题。']
  },
  {
    folder: 'with-nextjs-pages-and-less',
    name: 'Next.js + Less',
    topic: 'styles',
    icon: SiLess,
    version: 5,
    setup: 'npm',
    node: '24',
    description: ['Use Less in a Pages Router project.', '在 Pages Router 项目中使用 Less。']
  },
  {
    folder: 'with-rtlcss',
    name: 'RTLCSS',
    topic: 'i18n',
    icon: LuLanguages,
    version: 5,
    setup: 'unlocked',
    description: [
      'Generate a right-to-left stylesheet with RTLCSS.',
      '使用 RTLCSS 生成从右到左布局的样式表。'
    ]
  },
  {
    folder: 'with-postcss-rtl',
    name: 'PostCSS RTL',
    topic: 'i18n',
    icon: SiPostcss,
    color: '#df543f',
    version: 5,
    setup: 'unlocked',
    description: [
      'Switch layout direction using PostCSS and CustomProvider.',
      '结合 PostCSS 和 CustomProvider 切换布局方向。'
    ]
  },
  {
    folder: 'cdn',
    name: 'CDN',
    topic: 'tools',
    icon: SiHtml5,
    color: '#ee5c2c',
    version: 5,
    setup: 'static',
    description: [
      'Load scripts and styles directly in an HTML file.',
      '直接在 HTML 文件中引入脚本和样式。'
    ]
  },
  {
    folder: 'with-flow',
    name: 'Flow',
    topic: 'tools',
    icon: LuType,
    version: 5,
    setup: 'unlocked',
    description: [
      'Explore static types in a JavaScript project.',
      '查看 JavaScript 项目中的静态类型写法。'
    ]
  },
  {
    folder: 'with-snowpack',
    name: 'Snowpack',
    topic: 'tools',
    icon: SiSnowpack,
    version: 5,
    setup: 'unlocked',
    description: ['Serve a React project with Snowpack.', '用 Snowpack 启动 React 项目。']
  },
  {
    folder: 'with-babel-preset-rsuite',
    name: 'Babel preset',
    topic: 'tools',
    icon: SiBabel,
    color: '#bb8c00',
    version: 4,
    setup: 'unlocked',
    description: [
      'Transform component imports with babel-preset-rsuite.',
      '通过 babel-preset-rsuite 按需引入组件。'
    ]
  },
  {
    folder: 'with-rollup',
    name: 'Rollup',
    topic: 'tools',
    icon: SiRollupdotjs,
    color: '#ec4549',
    version: 4,
    setup: 'unlocked',
    script: 'build',
    description: [
      'Build an ES module bundle without a development server.',
      '构建 ES 模块包，此项目不含开发服务器。'
    ]
  },
  {
    folder: 'with-reason-webpack',
    name: 'ReasonReact',
    topic: 'frameworks',
    icon: SiReason,
    color: '#ec5747',
    version: null,
    setup: 'yarn',
    script: 'start',
    description: [
      'Use the bs-rsuite-ui-react bindings with BuckleScript.',
      '通过 BuckleScript 使用 bs-rsuite-ui-react 绑定。'
    ]
  }
];
