import icons from '@rsuite/icons/meta.json';

export type IconMeta = (typeof icons)[number];

const categories: Record<string, [string, string]> = {
  action: ['Actions', '操作'],
  application: ['Applications', '应用'],
  av: ['Media', '音视频'],
  charts: ['Charts', '图表'],
  device: ['Devices', '设备'],
  direction: ['Arrows', '方向'],
  file: ['Files', '文件'],
  flow: ['Workflows', '流程'],
  layout: ['Layout', '布局'],
  network: ['Network', '网络'],
  people: ['People', '用户'],
  platform: ['Platforms', '平台'],
  status: ['Status', '状态'],
  time: ['Time', '时间']
};

export function categoryLabel(name: string, zh: boolean) {
  return categories[name]?.[zh ? 1 : 0] ?? name;
}

export const groups = Array.from(new Set(icons.map(icon => icon.categoryName)), name => ({
  name,
  count: icons.filter(icon => icon.categoryName === name).length
}));
export const shortcuts = ['Search', 'Calendar', 'Heart', 'Gear', 'Folder', 'Send', 'Star', 'Code'];

// Match common terms as well as the component's exact (sometimes historical) spelling.
const aliases: Record<string, string> = {
  add: 'plus 新增 添加 加号',
  plus: 'add 新增 添加 加号',
  minus: 'remove 减号 移除',
  check: 'tick confirm 勾 确认 对号',
  close: 'clear cancel 关闭 取消',
  block: '禁止',
  edit: 'pencil 修改 编辑',
  copy: '复制',
  download: '下载',
  upload: '上传',
  gear: 'settings 设置 齿轮',
  setting: 'preferences 设置',
  heart: 'like love 喜欢 心',
  key: '钥匙',
  lock: '锁',
  reload: 'refresh 刷新',
  save: '保存',
  search: 'find magnifier 搜索 查找 放大镜',
  send: 'paper plane 发送 飞机',
  share: '分享',
  star: 'favorite 收藏 星',
  trash: 'delete remove 删除 垃圾桶',
  undo: '撤销',
  zoomin: '放大',
  zoomout: '缩小',
  dashboard: '仪表盘',
  list: '列表',
  menu: '菜单',
  message: '消息',
  more: 'ellipsis 更多',
  tag: '标签',
  image: 'picture 图片',
  play: '播放',
  pause: '暂停',
  stop: '停止',
  video: '视频',
  audio: '音频',
  chart: '图表',
  bar: '柱状图',
  line: '线',
  pie: '饼图',
  table: '表格',
  mobile: '手机',
  pc: 'desktop 电脑',
  phone: '电话',
  file: '文件',
  date: '日期',
  qrcode: '二维码',
  notice: 'notification 通知',
  task: '任务',
  shield: '安全 盾牌',
  dragable: 'draggable 拖动 拖拽',
  peoples: 'user group 用户 人员',
  folder: 'directory 目录 文件夹',
  arrow: '箭头',
  left: '左',
  right: '右',
  up: '上',
  down: '下',
  back: '返回',
  sort: '排序',
  attachment: '附件',
  code: '代码',
  email: 'mail 邮件 邮箱',
  grid: '网格',
  columns: '列',
  global: 'world 地球',
  export: '导出',
  import: '导入',
  admin: '管理员',
  user: 'person 用户',
  people: 'user group 人员',
  member: '成员',
  location: '位置 定位',
  wechat: 'weixin 微信',
  alipay: '支付宝',
  android: '安卓',
  eye: 'view 眼睛',
  help: '帮助 问号',
  info: '信息',
  remind: 'bell notification 提醒 通知 铃铛',
  spinner: 'loading 加载',
  warning: 'alert 警告',
  calendar: 'date 日历 日期',
  calender: 'calendar 日历',
  time: 'clock 时钟',
  history: '历史',
  collasped: 'collapsed 折叠',
  expand: '展开',
  fill: '实心 填充',
  outline: '轮廓',
  round: '圆形'
};

const order = [
  'Send',
  'Search',
  'Calendar',
  'Heart',
  'Star',
  'Gear',
  'Folder',
  'Code',
  'Edit',
  'Trash',
  'FileDownload',
  'ShareOutline'
];
const rank = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);

export const catalog = icons
  .slice()
  .sort((a, b) => rank(a.iconName) - rank(b.iconName))
  .map(icon => {
    const { iconName, categoryName } = icon;
    const words = iconName.split(/(?=[A-Z])/).map(part => aliases[part.toLowerCase()]);
    const keywords = [
      iconName,
      categoryName,
      categoryLabel(categoryName, false),
      categoryLabel(categoryName, true),
      ...words
    ]
      .join(' ')
      .toLowerCase();
    return { ...icon, keywords, name: iconName.toLowerCase() };
  });

export function searchCatalog(search: string) {
  const query = search
    .trim()
    .toLowerCase()
    .replace(/^@rsuite\/icons\//, '')
    .replace(/\Bicon$/, '');
  if (!query) return catalog;

  const words = query.split(/[\s_-]+/);
  const name = words.join('');
  const results = catalog.filter(
    icon => icon.name.includes(name) || words.every(word => icon.keywords.includes(word))
  );
  // A pasted component name should select its own preview before partial matches.
  const exact = results.findIndex(icon => icon.name === name);
  if (exact > 0) results.unshift(...results.splice(exact, 1));
  return results;
}
