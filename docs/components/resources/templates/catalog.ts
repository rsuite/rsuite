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
        ? '切换项目，用看板跟踪任务进度，在日历中查看团队安排。'
        : 'Track tasks on a Kanban board and plan your team’s week on the calendar.',
      framework: 'React Router',
      version: 5,
      screens: [
        { id: 'kanban', label: zh ? '任务看板' : 'Kanban' },
        { id: 'boards', label: zh ? '项目列表' : 'Boards' },
        { id: 'calendar', label: zh ? '日历' : 'Calendar' }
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
