export function getTemplates(zh: boolean) {
  return [
    {
      id: 'admin',
      title: zh ? '管理后台' : 'Admin dashboard',
      summary: zh
        ? '按来源对比访问趋势、导出报表，试用成员管理、项目向导和登录页。'
        : 'Compare traffic by source, export reports and explore member profiles, project setup and sign-in.',
      framework: 'Next.js',
      version: 6,
      components: ['DateRangePicker', 'Table', 'RadioTile'],
      screens: [
        { id: 'dashboard', label: zh ? '仪表盘' : 'Dashboard' },
        { id: 'members', label: zh ? '成员管理' : 'Members' },
        { id: 'wizard', label: zh ? '项目向导' : 'Wizard' },
        { id: 'signin', label: zh ? '登录' : 'Sign in' }
      ]
    },
    {
      id: 'project',
      title: zh ? '项目管理' : 'Project management',
      summary: zh
        ? '按负责人和优先级筛选看板任务，拖动卡片更新进度，结合日历和团队工作量安排交付。'
        : 'Filter tasks by owner and priority, move cards on a Kanban board and check deadlines against team capacity.',
      framework: 'React Router',
      version: 6,
      components: ['CheckPicker', 'DatePicker', 'Progress'],
      screens: [
        { id: 'boards', label: zh ? '项目总览' : 'Projects' },
        { id: 'kanban', label: zh ? '任务看板' : 'Kanban' },
        { id: 'calendar', label: zh ? '日历' : 'Calendar' },
        { id: 'team', label: zh ? '团队' : 'Team' }
      ]
    },
    {
      id: 'support',
      title: zh ? '客服工单' : 'Support inbox',
      summary: zh
        ? '按优先级筛选和分派工单，用内部备注交接进度，用常用语回复客户。'
        : 'Triage tickets by priority, assign a teammate, add private notes and send saved replies.',
      framework: 'Vite',
      version: 6,
      components: ['SelectPicker', 'Avatar', 'SegmentedControl'],
      screens: [
        { id: 'inbox', label: zh ? '收件箱' : 'Inbox' },
        { id: 'notes', label: zh ? '内部备注' : 'Notes' },
        { id: 'replies', label: zh ? '常用回复' : 'Replies' },
        { id: 'create', label: zh ? '新建工单' : 'New ticket' }
      ]
    },
    {
      id: 'storefront',
      title: zh ? '电商店铺' : 'Storefront',
      summary: zh
        ? '按类别和颜色筛选商品，查看库存和免邮进度，模拟配送或到店自提。'
        : 'Filter by category and color, check stock and track free delivery or choose pickup at checkout.',
      framework: 'Vite',
      version: 6,
      components: ['SelectPicker', 'Drawer', 'SegmentedControl'],
      screens: [
        { id: 'shop', label: zh ? '商品列表' : 'Shop' },
        { id: 'product', label: zh ? '商品详情' : 'Product' },
        { id: 'bag', label: zh ? '购物车' : 'Bag' },
        { id: 'checkout', label: zh ? '结算' : 'Checkout' }
      ]
    }
  ] as const;
}

export type Template = ReturnType<typeof getTemplates>[number];
export type Mode = 'light' | 'dark';

export function screenshot(template: Template, mode: Mode, index = 0) {
  return `/images/templates/${template.id}-${template.screens[index].id}-${mode}.webp`;
}

export function repository(template: Template) {
  return `rsuite/rsuite-${template.id}-template`;
}
