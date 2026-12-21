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
        ? '查看项目风险，拖动看板任务更新进度，结合日历和团队工作量安排交付。'
        : 'Spot at-risk projects, move tasks on a Kanban board and check deadlines against team capacity.',
      framework: 'React Router',
      version: 6,
      screens: [
        { id: 'boards', label: zh ? '项目总览' : 'Projects' },
        { id: 'kanban', label: zh ? '任务看板' : 'Kanban' },
        { id: 'calendar', label: zh ? '日历' : 'Calendar' },
        { id: 'team', label: zh ? '团队' : 'Team' }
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
