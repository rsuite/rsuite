// The two Sketch exports number their artboards independently.
// Each slug includes its one-based position. A missing dark slug means light only.
export type Mode = 'default' | 'dark';

function board(en: string, zh: string, light: string, dark: string | null = light) {
  return { en, zh, default: light, dark };
}

export type Artboard = ReturnType<typeof board>;

export const sections = [
  {
    en: 'Buttons',
    zh: '按钮',
    items: [
      board('Button', '按钮', 'general-2-button'),
      board('Primary button', '主要按钮', 'general-3-button1-primary'),
      board('Default button', '默认按钮', 'general-4-button2-default'),
      board('Subtle button', '文字按钮', 'general-5-button3-subtle'),
      board('Ghost button', '幽灵按钮', 'general-6-button4-ghost'),
      board('Link button', '链接按钮', 'general-7-button5-link'),
      board('Button group', '按钮组', 'general-8-button6-group'),
      board('Icon button', '图标按钮', 'general-9-button7-icon')
    ]
  },
  {
    en: 'Feedback & overlays',
    zh: '反馈与浮层',
    items: [
      board('Tooltip', '文字提示', 'general-10-tooltip'),
      board('Popover', '弹出框', 'general-11-popover'),
      board('Notification', '通知', 'general-12-notification'),
      board('Loader', '加载中', 'general-13-loader'),
      board('Message', '消息提示', 'general-14-message', 'general-14-message-copy'),
      board('Modal', '模态框', 'general-15-modal'),
      board('Alert & confirm', '警告与确认', 'general-16-modal-alert-or-confirm'),
      board('Drawer', '抽屉', 'general-17-drawer'),
      board('Vertical drawer', '垂直抽屉', 'general-18-drawer-vertical'),
      board('Basic drawer', '基础抽屉', 'general-19-basic-drawer-sample'),
      board('Drawer placement', '抽屉位置', 'general-20-basic-drawer-placement'),
      board(
        'Drawer with actions',
        '带操作的抽屉',
        'general-21-with-operation-function-drawer-sample'
      ),
      board(
        'Action placement',
        '操作区位置',
        'general-22-with-operation-function-drawer-placement'
      ),
      board('Divider', '分割线', 'general-23-divider'),
      board('Progress', '进度条', 'general-24-progress'),
      board('Placeholder', '占位符', 'placeholder-25-placeholder'),
      board('Placeholder · Style 1', '占位符样式一', 'placeholder-26-placeholder-style1'),
      board('Placeholder · Style 2', '占位符样式二', 'placeholder-27-placeholder-style2')
    ]
  },
  {
    en: 'Navigation',
    zh: '导航',
    items: [
      board('Dropdown', '下拉菜单', 'navigation-28-dropdown'),
      board('Nav', '导航', 'navigation-29-nav'),
      board('Vertical nav', '垂直导航', 'navigation-30-nav-vertical'),
      board('Navbar', '导航栏', 'navigation-31-navbar'),
      board('Sidenav', '侧边导航', 'navigation-32-sidenav'),
      board('Colored sidenav', '彩色侧边导航', 'navigation-33-sidenav-colored'),
      board('Subtle sidenav', '简洁侧边导航', 'navigation-34-sidenav-subtle'),
      board('Custom navigation', '自定义导航', 'navigation-35-navbar-sidenav-custom'),
      board('Steps', '步骤条', 'navigation-36-steps'),
      board('Pagination', '分页', 'navigation-37-pagination'),
      board('Breadcrumb', '面包屑', 'navigation-38-breadcrumb')
    ]
  },
  {
    en: 'Data entry',
    zh: '数据录入',
    items: [
      board('Form', '表单', 'data-entry-39-form'),
      board(
        'Multiple items',
        '多项表单',
        'data-entry-40-from-multitems',
        'data-entry-42-from-copy'
      ),
      board(
        'Horizontal form',
        '水平表单',
        'data-entry-41-form-horizontal',
        'data-entry-40-form-horizontal'
      ),
      board('Inline form', '行内表单', 'data-entry-42-form-inline', 'data-entry-41-form-inline'),
      board(
        'Read-only form',
        '只读表单',
        'data-entry-43-form-read-only',
        'data-entry-43-form-readonly'
      ),
      board('Checkbox', '复选框', 'data-entry-44-checkbox'),
      board('Radio', '单选框', 'data-entry-45-radio'),
      board('Radio group', '单选框组', 'data-entry-46-radio-group'),
      board('Radio tile', '单选卡片', 'data-entry-47-radio-tile', null),
      board('Input', '输入框', 'data-entry-48-input', 'data-entry-47-input'),
      board(
        'Multiline input',
        '多行输入框',
        'data-entry-49-input-multi-line',
        'data-entry-48-input-multi-line'
      ),
      board('Input group', '输入框组', 'data-entry-50-input-group', 'data-entry-49-input-group'),
      board('Input number', '数字输入框', 'data-entry-51-inputnumber', 'data-entry-50-inputnumber'),
      board('AutoComplete', '自动完成', 'data-entry-52-autocomplete', 'data-entry-51-autocomplete'),
      board('Toggle', '开关', 'data-entry-53-toggle', 'data-entry-52-toggle'),
      board('InputPicker', '输入选择器', 'data-entry-54-inputpicker', 'data-entry-53-inputpicker'),
      board('TagPicker', '标签选择器', 'data-entry-55-tagpicker', 'data-entry-54-tagpicker'),
      board(
        'SelectPicker',
        '单选选择器',
        'data-entry-56-selectpicker',
        'data-entry-55-selectpicker'
      ),
      board('CheckPicker', '多选选择器', 'data-entry-57-checkpicker', 'data-entry-56-checkpicker'),
      board(
        'Picker styles',
        '选择器样式',
        'data-entry-58-picker-style',
        'data-entry-57-picker-style'
      ),
      board('Picker loading', '选择器加载', 'data-entry-59-picker-loading', null),
      board('TreePicker', '树形选择器', 'data-entry-60-treepicker', 'data-entry-58-treepicker'),
      board(
        'CheckTreePicker',
        '多选树选择器',
        'data-entry-61-checktreepicker',
        'data-entry-59-checktreepicker'
      ),
      board(
        'Tree drag & drop',
        '树节点拖拽',
        'data-entry-62-tree-drag-drop',
        'data-entry-60-tree-drag-drop'
      ),
      board('Cascader', '级联选择器', 'data-entry-63-cascader', 'data-entry-61-cascader'),
      board(
        'MultiCascader',
        '多选级联选择器',
        'data-entry-64-multicascader',
        'data-entry-62-multicascader'
      ),
      board(
        'Searchable cascader',
        '可搜索级联选择器',
        'data-entry-65-cascader-searchable',
        'data-entry-63-cascader-with-search'
      )
    ]
  },
  {
    en: 'Dates & inputs',
    zh: '日期与其他输入',
    items: [
      board('DatePicker', '日期选择器', 'data-entry-66-datepicker', 'data-entry-64-datepicker'),
      board('Slider', '滑动条', 'data-entry-67-slider', 'data-entry-71-slider'),
      board(
        'DatePicker · Time',
        '日期选择器时间',
        'data-entry-68-datepicker-time',
        'data-entry-65-datapicker-time'
      ),
      board(
        'DatePicker · Spacing',
        '日期选择器间距',
        'data-entry-69-datepicker-measure',
        'data-entry-66-datepicker-measure'
      ),
      board(
        'DatePicker · States',
        '日期选择器状态',
        'data-entry-70-datepicker-disable-error',
        'data-entry-67-datepicker-disable-error'
      ),
      board(
        'DatePicker · Buttons',
        '日期选择器按钮',
        'data-entry-71-datepicker-button',
        'data-entry-68-datepicker-button'
      ),
      board('DateRangePicker · Layout', '日期范围布局', 'data-entry-72-daterangepicker', null),
      board(
        'DateRangePicker',
        '日期范围选择器',
        'data-entry-73-daterangepicker',
        'data-entry-69-daterangepicker'
      ),
      board(
        'MultiDatePicker',
        '多日期选择器',
        'data-entry-74-mult-datepicker-extensions',
        'data-entry-70-mult-datepicker'
      ),
      board('TimezonePicker', '时区选择器', 'data-entry-75-timezone-extensions', null),
      board('Uploader', '文件上传', 'data-entry-76-uploader', 'data-entry-72-uploader'),
      board('Rate', '评分', 'data-entry-77-rate', 'data-entry-73-rate'),
      board(
        'Custom rating',
        '自定义评分',
        'data-entry-78-rate-custome',
        'data-entry-74-rate-custome'
      )
    ]
  },
  {
    en: 'Data display',
    zh: '数据展示',
    items: [
      board('Badge', '徽标', 'data-display-79-badge', 'data-display-76-badge'),
      board('Avatar', '头像', 'data-display-80-avatar', 'data-display-75-avatar'),
      board('Table', '表格', 'data-display-81-table', 'data-display-77-table'),
      board(
        'Resizable columns',
        '调整列宽',
        'data-display-82-table---with-pagination-column-resizable',
        'data-display-78-table---with-pagination-column-resizable'
      ),
      board(
        'Editable table',
        '可编辑表格',
        'data-display-83-table---auto-warp-editable',
        'data-display-79-table---auto-warp-editable'
      ),
      board(
        'Table loading',
        '表格加载',
        'data-display-84-table---loading',
        'data-display-80-table---loading'
      ),
      board(
        'Tree table',
        '树形表格',
        'data-display-85-table---tree-table',
        'data-display-81-table---tree-table'
      ),
      board(
        'Expandable table',
        '展开行表格',
        'data-display-86-table---expanded-table',
        'data-display-82-table---expanded-table'
      ),
      board(
        'Table interactions',
        '表格交互',
        'data-display-87-table---some-ux',
        'data-display-83-table---some-ux'
      ),
      board('Table summary', '表格汇总', 'data-display-88-table-sum', 'data-display-84-table-sum'),
      board('Panel', '面板', 'data-display-89-panel', 'data-display-85-panel'),
      board('Timeline', '时间轴', 'data-display-90-timeline', 'data-display-86-timeline'),
      board(
        'Custom timeline',
        '自定义时间轴',
        'data-display-91-timeline-custom',
        'data-display-87-timeline-custom'
      ),
      board('Tag', '标签', 'data-display-92-tag', 'data-display-88-tag'),
      board('List', '列表', 'data-display-93-list', 'data-display-89-list'),
      board(
        'Sortable list',
        '排序列表',
        'data-display-94-list-sortable',
        'data-display-90-list-sortable'
      ),
      board('Carousel', '轮播', 'data-display-95-carousel', 'data-display-91-carousel'),
      board('Calendar', '日历', 'calendar-96-calendar', 'calendar-92-calendar')
    ]
  },
  {
    en: 'Colors',
    zh: '色彩',
    items: [board('Color system', '色彩系统', 'color-1-color-system-new', 'color-1-color-system')]
  }
];
