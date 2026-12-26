import { useEffect, useState } from 'react';
import kebabCase from 'lodash/kebabCase';
import { FaGithub } from 'react-icons/fa';
import { LuArrowRight, LuArrowUpRight, LuMaximize2, LuMonitor, LuTerminal } from 'react-icons/lu';
import { SiStackblitz } from 'react-icons/si';
import Link from '@/components/Link';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import CopyButton from '@/components/resources/CopyButton';
import TemplateFolder from '@/components/resources/templates/TemplateFolder';
import PreviewDialog, { ThemeSwitch } from '@/components/resources/templates/PreviewDialog';
import {
  getTemplates,
  repository,
  screenshot,
  type Mode,
  type Template
} from '@/components/resources/templates/catalog';
import styles from './index.module.scss';

function TemplateCard({
  item,
  mode,
  onPreview
}: {
  item: Template;
  mode: Mode;
  onPreview: () => void;
}) {
  const zh = useApp().language === 'zh';
  const repo = repository(item);
  return (
    <article className={styles.card}>
      <div className={styles.heading}>
        <h3>{item.title}</h3>
        <div className={styles.stack} dir="ltr">
          <span>React Suite {item.version}</span>
          <span>{item.framework}</span>
          <span>TypeScript</span>
        </div>
      </div>
      <button
        type="button"
        className={styles.preview}
        data-template={item.id}
        aria-label={zh ? `预览${item.title}` : `Preview ${item.title}`}
        aria-haspopup="dialog"
        onClick={onPreview}
      >
        <img src={screenshot(item, mode)} width={1920} height={1200} alt="" />
        <span>
          <LuMaximize2 aria-hidden />
          {item.screens.length}
          {zh ? ' 个页面' : ' screens'}
        </span>
      </button>
      <div className={styles.body}>
        <p>{item.summary}</p>
        <div className={styles.actions}>
          <a
            href={`https://rsuite-${item.id}-template.netlify.app/`}
            target="_blank"
            rel="noreferrer"
          >
            <LuMonitor aria-hidden /> {zh ? '在线体验' : 'Live demo'} <LuArrowUpRight aria-hidden />
          </a>
          <a href={`https://stackblitz.com/github/${repo}`} target="_blank" rel="noreferrer">
            <SiStackblitz aria-hidden />
            StackBlitz
          </a>
          <a href={`https://github.com/${repo}`} target="_blank" rel="noreferrer">
            <FaGithub aria-hidden /> GitHub
          </a>
        </div>
      </div>
    </article>
  );
}

function LocalSetup({
  items,
  selected,
  onSelect
}: {
  items: readonly Template[];
  selected: Template;
  onSelect: (id: Template['id']) => void;
}) {
  const zh = useApp().language === 'zh';
  const repo = repository(selected);
  const commands = [
    `git clone https://github.com/${repo}.git`,
    `cd ${repo.split('/')[1]}`,
    'npm install',
    'npm run dev'
  ];
  const copy = zh ? '复制命令' : 'Copy commands';

  return (
    <section className={styles.setup} id="run-locally" aria-labelledby="setup-title">
      <div>
        <h2 id="setup-title">{zh ? '本地运行' : 'Run locally'}</h2>
        <div
          className={styles.choices}
          role="group"
          aria-label={zh ? '选择模板' : 'Choose template'}
        >
          {items.map(item => (
            <button
              key={item.id}
              type="button"
              aria-pressed={selected.id === item.id}
              onClick={() => onSelect(item.id)}
            >
              {item.title}
            </button>
          ))}
        </div>
        <p>
          {zh
            ? '建议安装 Git 和 Node.js 22.12 或更高版本。复制命令并在终端运行，然后打开终端显示的本地地址。'
            : 'With Git and Node.js 22.12+ installed, run these commands and open the local URL printed in your terminal.'}
        </p>
        <nav className={styles.components} aria-label={zh ? '相关组件' : 'Related components'}>
          <span className={styles.caption}>{zh ? '相关组件' : 'Related components'}</span>
          {selected.components.map(name => (
            <Link key={name} href={`/components/${kebabCase(name)}`}>
              {name}
            </Link>
          ))}
        </nav>
      </div>
      <div className={styles.console} dir="ltr">
        <div>
          <span>
            <LuTerminal aria-hidden /> {zh ? '终端' : 'Terminal'}
          </span>
          <CopyButton value={commands.join('\n')} label={copy}>
            {copy}
          </CopyButton>
        </div>
        <code>
          {commands.map(command => (
            <span key={command}>{command}</span>
          ))}
        </code>
      </div>
    </section>
  );
}

function TemplateGallery() {
  const { language, theme } = useApp();
  const zh = language === 'zh';
  const items = getTemplates(zh);
  const [mode, setMode] = useState<Mode>('light');
  const siteTheme = theme?.[0];
  useEffect(() => {
    setMode(siteTheme === 'dark' || siteTheme === 'high-contrast' ? 'dark' : 'light');
  }, [siteTheme]);
  const [selected, setSelected] = useState<Template['id']>('admin');
  const [open, setOpen] = useState(false);
  const current = items.find(item => item.id === selected) ?? items[0];

  function preview(id: Template['id']) {
    setSelected(id);
    setOpen(true);
  }

  return (
    <>
      <div className={styles.links}>
        <a href="#run-locally">
          <LuTerminal aria-hidden />
          {zh ? '本地运行' : 'Run locally'}
        </a>
        <Link href="/resources/blocks">
          {zh ? '业务模块' : 'Blocks'} <LuArrowRight aria-hidden />
        </Link>
        <Link href="/resources/examples">
          {zh ? '更多示例' : 'More examples'} <LuArrowRight aria-hidden />
        </Link>
      </div>
      <div className={styles.art}>
        <TemplateFolder items={items} onPreview={preview} />
      </div>
      <section className={styles.gallery} aria-labelledby="starters-title">
        <div className={styles.toolbar}>
          <h2 id="starters-title">
            {zh ? '项目模板' : 'Starter projects'}{' '}
            <span>{String(items.length).padStart(2, '0')}</span>
          </h2>
          <ThemeSwitch mode={mode} onChange={setMode} />
        </div>
        <div className={styles.grid}>
          {items.map(item => (
            <TemplateCard
              item={item}
              key={item.id}
              mode={mode}
              onPreview={() => preview(item.id)}
            />
          ))}
        </div>
        {open && (
          <PreviewDialog
            item={current}
            mode={mode}
            onChange={setMode}
            onClose={() => setOpen(false)}
          />
        )}
      </section>
      <LocalSetup items={items} selected={current} onSelect={setSelected} />
      <div id="ad-view" />
    </>
  );
}

const components = { 'template-gallery': TemplateGallery };

export default function TemplatesPage() {
  return <Page hidePageNav inDocsComponents={components} />;
}
