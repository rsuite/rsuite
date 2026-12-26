import {
  LuAccessibility,
  LuAlignRight,
  LuArrowUpCircle,
  LuBookOpen,
  LuBoxes,
  LuBraces,
  LuEraser,
  LuFileText,
  LuGauge,
  LuHistory,
  LuLanguages,
  LuPackage,
  LuPalette,
  LuPlug,
  LuRocket,
  LuRuler,
  LuSettings2,
  LuSparkles
} from 'react-icons/lu';
import { SiCreatereactapp, SiNextdotjs, SiTailwindcss } from 'react-icons/si';
import { Vite } from '@/components/icons';

export const topics = {
  'connect-ai': {
    Icon: LuPlug,
    en: 'Set up your coding assistant and copy a test prompt.',
    zh: '接入编程助手，复制提示词验证连接。'
  },
  introduction: {
    Icon: LuBookOpen,
    en: 'Explore the library and its components.',
    zh: '了解 React Suite 的特性和组件。'
  },
  usage: {
    Icon: LuRocket,
    en: 'Install the package and render a button.',
    zh: '安装依赖，引入样式，渲染第一个按钮。'
  },
  'design-principles': {
    Icon: LuRuler,
    en: 'Explore seven design decisions in an access review.',
    zh: '通过一次权限复核，理解数据展示、交互和组件设计。'
  },
  composition: {
    Icon: LuBoxes,
    en: 'Use custom elements and router links.',
    zh: '替换根元素，接入第三方路由。'
  },
  accessibility: {
    Icon: LuAccessibility,
    en: 'Manage focus and keyboard navigation.',
    zh: '管理焦点，支持键盘导航。'
  },
  'migration-v6': {
    Icon: LuArrowUpCircle,
    en: 'Update styles and APIs for version 6.',
    zh: '升级样式和 API，适配 v6 的变化。'
  },
  logs: {
    Icon: LuHistory,
    en: 'Read release notes on GitHub.',
    zh: '在 GitHub 查看各版本的更新记录。'
  },
  llms: {
    Icon: LuFileText,
    en: 'Add the docs to your AI editor.',
    zh: '将文档索引或全文导入 AI 编辑器。'
  },
  'mcp-server': {
    Icon: LuPlug,
    en: 'Let your assistant look up component APIs.',
    zh: '让编程助手直接查询组件 API。'
  },
  skills: {
    Icon: LuSparkles,
    en: 'Teach an agent React Suite conventions.',
    zh: '安装技能，让智能体遵循组件用法。'
  },
  'use-vite': {
    Icon: Vite,
    en: 'Start a React project with Vite.',
    zh: '用 Vite 创建 React 项目。'
  },
  'use-next-app': {
    Icon: SiNextdotjs,
    en: 'Set up the App Router layout.',
    zh: '在 App Router 布局中配置组件库。'
  },
  'use-next-pages': {
    Icon: SiNextdotjs,
    en: 'Configure the Pages Router and Link.',
    zh: '配置 Pages Router 和 Link 组件。'
  },
  'use-with-create-react-app': {
    Icon: SiCreatereactapp,
    en: 'Integrate with a Create React App project.',
    zh: '在已有的 CRA 项目中使用组件。'
  },
  'official-themes': {
    Icon: LuPalette,
    en: 'Switch light, dark and high contrast modes.',
    zh: '切换亮色、暗色和高对比度主题。'
  },
  'default-props': {
    Icon: LuSettings2,
    en: 'Set component defaults with CustomProvider.',
    zh: '用 CustomProvider 统一设置默认属性。'
  },
  'style-props': {
    Icon: LuRuler,
    en: 'Control spacing, sizing and layout in JSX.',
    zh: '在 JSX 中调整间距、尺寸和布局。'
  },
  'css-variables': {
    Icon: LuBraces,
    en: 'Override theme and component styles.',
    zh: '用 CSS 变量覆盖主题和组件样式。'
  },
  'css-reset': {
    Icon: LuEraser,
    en: 'Choose which global styles to include.',
    zh: '了解全局样式，按需引入样式重置。'
  },
  'use-tailwind-css': {
    Icon: SiTailwindcss,
    en: 'Combine utility classes with components.',
    zh: '搭配 Tailwind 工具类调整组件。'
  },
  i18n: {
    Icon: LuLanguages,
    en: 'Set the locale and translate labels.',
    zh: '设置语言，自定义组件文案。'
  },
  rtl: {
    Icon: LuAlignRight,
    en: 'Adapt layouts for Arabic and Hebrew.',
    zh: '为阿拉伯语和希伯来语适配布局。'
  },
  'optimizing-performance': {
    Icon: LuGauge,
    en: 'Virtualize long lists and load more rows on scroll.',
    zh: '为长列表开启虚拟滚动和按需加载。'
  },
  modularized: {
    Icon: LuPackage,
    en: 'Import only the components and styles you use.',
    zh: '通过按需引入和 Tree Shaking 减少打包体积。'
  }
};
