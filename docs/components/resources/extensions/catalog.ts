import { chartsUrl } from '@/utils/charts';

export const groups = {
  all: ['All', '全部'],
  charts: ['Charts', '图表'],
  forms: ['Forms', '表单'],
  layout: ['Layout', '布局'],
  pickers: ['Pickers', '选择器']
};

export type Filter = keyof typeof groups;
export type Group = Exclude<Filter, 'all'>;

interface Extension {
  name: string;
  title: [string, string];
  group: Group;
  docs: string;
  author?: string;
  peer?: string;
}

export const extensions = [
  {
    name: '@rsuite/charts',
    title: ['Charts', '图表'],
    group: 'charts',
    docs: chartsUrl
  },
  {
    name: '@rsuite/multi-date-picker',
    title: ['Multi Date Picker', '多日期选择器'],
    group: 'pickers',
    docs: 'https://rsuite.github.io/multi-date-picker/'
  },
  {
    name: '@rsuite/responsive-nav',
    title: ['Responsive Nav', '响应式导航'],
    group: 'layout',
    docs: 'https://rsuite.github.io/responsive-nav/'
  },
  {
    name: '@rsuite/schema-form',
    title: ['Schema Form', '模型驱动表单'],
    group: 'forms',
    docs: 'https://rsuite.github.io/schema-form/',
    peer: '^3.5.2'
  },
  {
    name: '@rsuite/react-frame',
    title: ['React Frame', '后台布局'],
    group: 'layout',
    docs: 'https://rsuite.github.io/react-frame/'
  },
  {
    name: 'rsuite-color-picker',
    title: ['Color Picker', '颜色选择器'],
    group: 'pickers',
    docs: 'https://cxiaof.github.io/rsuite-color-picker/assets/',
    author: 'cXiaof'
  },
  {
    name: '@rsuite/document-nav',
    title: ['Document Nav', '文档导航'],
    group: 'layout',
    docs: 'https://rsuite.github.io/document-nav/'
  },
  {
    name: '@rsuite/timezone-picker',
    title: ['Time Zone Picker', '时区选择器'],
    group: 'pickers',
    docs: 'https://rsuite.github.io/timezone-picker/assets/'
  },
  {
    name: '@rsuite/formik',
    title: ['Formik', 'Formik 集成'],
    group: 'forms',
    docs: 'https://github.com/rsuite/formik#rsuiteformik',
    peer: '^5.6.6'
  }
] as const satisfies readonly Extension[];

export type PackageName = (typeof extensions)[number]['name'];
export type Package = Extension & { name: PackageName };
