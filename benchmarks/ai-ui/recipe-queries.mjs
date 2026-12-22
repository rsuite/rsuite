import { input, recipes, tasks } from './tasks.mjs';

// The queries and limits actually sent during the optional MCP study.
export const observed = {
  supplier: { query: 'useAsyncSearch remote SelectPicker debounced Input', limit: 3 },
  voucher: { query: 'Form Schema validation submit button controlled form', limit: 4 },
  outages: { query: 'DateRangePicker CheckPicker Table', limit: 5 },
  audience: { query: 'CheckTreePicker cascade leaf values disabledItemValues', limit: 4 }
};

// Business requests with no API names. Expected IDs stay outside the public catalog.
export const requests = {
  'member-editor': [
    '成员列表里点编辑，弹出对话框修改邮箱，失败后保留草稿',
    '管理员改完用户资料再保存时，别跳回第一页',
    'Let me update a row in a dialog without losing my place in the grid.',
    'Keep the draft visible when saving an edited address fails.'
  ],
  'registration-form': [
    '新用户注册时要先检查邮箱是否已被占用',
    '表单在服务端校验完成前不能重复提交',
    'Check whether an email is taken before creating an account.',
    'Validate the fields and block double submission while waiting for the server.'
  ],
  'remote-select': [
    '在下拉框输入员工姓名，从服务端查询候选人',
    '输入关键词时防抖，取消上一次的请求，失败可以重试',
    'Find a supplier as I type and discard outdated network results.',
    'Debounce the search box and abort the previous request when the text changes.'
  ],
  'order-filters': [
    '按创建时间区间和多个状态筛选记录，支持一键重置',
    '订单列表要能选起止日期，包含结束当天',
    'Show only records in a date range and let me pick several statuses.',
    'Filter the table by multiple states and clear the filters together.'
  ],
  'tree-permissions': [
    '部门树勾选父节点后只提交叶子节点的编号',
    '给组织架构分配权限，禁用的人员不能被选中',
    'Select a parent in the hierarchy and return only leaf IDs.',
    'Grant access to a department, skipping disabled descendants.'
  ]
};

export const unsupported = [
  '上传多张图片，拖动排序后显示进度',
  '怎么切换深色主题？',
  '点击按钮显示消息提示',
  '用日历展示排班情况',
  'Build a draggable kanban board',
  'Render a chart of quarterly revenue',
  'Change the size and color of a Button',
  'How do I install RSuite?'
];

// Reuse the four already-scored contracts. Also try just their requirements,
// without the setup instructions or explicit component and hook names.
export const contracts = recipes.map(name => {
  const { recipe, requires } = tasks[name];
  const query = input(name, 'TASK.md');
  const apiNames = new RegExp('\\b(' + requires.join('|') + ')\\b', 'gi');
  const requirements = query.slice(query.indexOf('- ')).replace(apiNames, '');
  return { recipe, query, requirements };
});

export const examples = [
  ...Object.entries(requests).flatMap(([id, queries]) => queries.map(query => [query, id])),
  ...unsupported.map(query => [query, undefined]),
  ...contracts.flatMap(({ recipe, query, requirements }) => [
    [query, recipe],
    [requirements, recipe]
  ])
];
