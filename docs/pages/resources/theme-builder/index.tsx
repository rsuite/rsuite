import { useState, useEffect, useRef } from 'react';
import { Drawer } from 'rsuite';
import {
  LuSettings2,
  LuLayoutGrid,
  LuArrowUpRight,
  LuRotateCcw,
  LuDownload,
  LuUpload,
  LuUndo2,
  LuRedo2,
  LuSun,
  LuMoon,
  LuContrast,
  LuMonitor,
  LuSmartphone,
  LuLayoutDashboard,
  LuFormInput,
  LuTable2,
  LuComponent,
  LuCheck,
  LuAlertTriangle
} from 'react-icons/lu';
import Frame from '@/components/layout/Frame';
import Head from '@/components/layout/Head';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import { blocks, groups } from '@/components/resources/blocks/catalog';
import Bundle from '@/components/resources/blocks/Bundle';
import { rememberTheme, themeHash } from '@/components/resources/theme/shared';
import Controls from '@/components/resources/theme/Controls';
import Presets from '@/components/resources/theme/Presets';
import Export from '@/components/resources/theme/Export';
import {
  defaults,
  parseTheme,
  decodeTheme,
  type ThemeConfig
} from '@/components/resources/theme/model';
import type { ThemeScene } from '@/components/resources/theme/Scenes';
import PreviewFrame, { type Mode } from '@/components/resources/PreviewFrame';
import CopyButton from '@/components/resources/CopyButton';
import s from '@/components/resources/Tools.module.scss';
import b from '@/components/resources/theme/Builder.module.scss';

const scenes = {
  dashboard: ['Dashboard', '仪表盘'],
  forms: ['Forms', '表单'],
  tables: ['Tables', '表格'],
  kit: ['UI kit', '组件']
};
const icons = {
  dashboard: LuLayoutDashboard,
  forms: LuFormInput,
  tables: LuTable2,
  kit: LuComponent
};
const modes = {
  light: ['Light', '浅色'],
  dark: ['Dark', '深色'],
  'high-contrast': ['High contrast', '高对比度']
};

export default function BuilderPage() {
  const zh = useApp().language === 'zh',
    l = zh ? 1 : 0;
  const [{ past, config, future }, setHistory] = useState<{
    past: ThemeConfig[];
    config: ThemeConfig;
    future: ThemeConfig[];
  }>({ past: [], config: defaults, future: [] });
  const [scene, select] = useState<ThemeScene | 'blocks'>('dashboard');
  const [block, chooseBlock] = useState(
    () => blocks.find(b => b.id === 'order-filters') || blocks[0]
  );
  const showBlock = scene === 'blocks';
  const [phone, resize] = useState(false);
  const [ratios, setRatios] = useState<number[]>([]);
  const [open, toggle] = useState(false);
  const [error, invalid] = useState(false);
  const [origin, setOrigin] = useState('');
  const file = useRef<HTMLInputElement>(null);
  // Coalesce changes from one slider gesture into a single undo step.
  const drag = useRef<'idle' | 'start' | 'moving'>('idle');
  function update(next: ThemeConfig) {
    invalid(false);
    const merge = drag.current === 'moving';
    if (drag.current === 'start') drag.current = 'moving';
    setHistory(state =>
      JSON.stringify(state.config) === JSON.stringify(next)
        ? state
        : {
            past: merge ? state.past : [...state.past.slice(-49), state.config],
            config: next,
            future: []
          }
    );
  }
  useEffect(() => {
    setOrigin(location.origin + location.pathname);
    const initial = new URLSearchParams(location.search).get('block');
    const linkedBlock = blocks.find(b => b.id === initial);
    if (linkedBlock) {
      chooseBlock(linkedBlock);
      select('blocks');
    }
    function restore() {
      if (!location.hash.startsWith('#theme=')) return;
      try {
        const config = decodeTheme(location.hash.slice(7));
        invalid(false);
        setHistory({ past: [], config, future: [] });
      } catch {
        invalid(true);
      }
    }
    restore();
    const release = () => {
      drag.current = 'idle';
    };
    window.addEventListener('hashchange', restore);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, []);
  async function importFile(f?: File) {
    if (!f) return;
    try {
      if (f.size > 8192) throw Error('Invalid file');
      update(parseTheme(JSON.parse(await f.text())));
    } catch {
      invalid(true);
    }
  }
  const controls = (
    <div
      onPointerDown={e => {
        if ((e.target as HTMLInputElement).type === 'range') drag.current = 'start';
      }}
    >
      <Controls config={config} update={update} zh={zh} />
    </div>
  );
  const title = zh ? '主题编辑器' : 'Theme builder';
  const description = zh
    ? '从预设开始，在真实组件上调整配色、外观和排版。'
    : 'Start with a preset and fine-tune your theme on live components.';
  const ModeIcon = { light: LuSun, dark: LuMoon, 'high-contrast': LuContrast }[config.mode];
  const undo = zh ? '撤销' : 'Undo',
    redo = zh ? '重做' : 'Redo',
    reset = zh ? '重置' : 'Reset',
    mobile = zh ? '手机预览' : 'Mobile preview';
  return (
    <Frame hidePageNav submenu={false}>
      <Head title={title} description={description} />
      <div className={s.tool + ' ' + b.builder}>
        <div className={b.header}>
          <div>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          <div className={b.tools}>
            <button
              className={b.icon}
              title={undo}
              aria-label={undo}
              disabled={!past.length}
              onClick={() => {
                invalid(false);
                setHistory({
                  past: past.slice(0, -1),
                  config: past[past.length - 1],
                  future: [config, ...future]
                });
              }}
            >
              <LuUndo2 />
            </button>
            <button
              className={b.icon}
              title={redo}
              aria-label={redo}
              disabled={!future.length}
              onClick={() => {
                invalid(false);
                setHistory({ past: [...past, config], config: future[0], future: future.slice(1) });
              }}
            >
              <LuRedo2 />
            </button>
            <button
              className={b.icon}
              title={reset}
              aria-label={reset}
              onClick={() => {
                update(defaults);
                history.replaceState(history.state, '', location.pathname + location.search);
              }}
            >
              <LuRotateCcw />
            </button>
            <i />
            <button
              className={s.action + ' ' + b.import}
              aria-label={zh ? '导入' : 'Import'}
              title={zh ? '导入主题 JSON' : 'Import theme JSON'}
              onClick={() => file.current.click()}
            >
              <LuUpload />
              <span>{zh ? '导入' : 'Import'}</span>
            </button>
            <input
              ref={file}
              hidden
              type="file"
              accept=".json,application/json"
              onChange={e => {
                importFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <CopyButton
              className={s.action}
              label={zh ? '复制分享链接' : 'Copy share link'}
              value={origin + (showBlock ? '?block=' + block.id : '') + themeHash(config)}
            >
              {zh ? '分享' : 'Share'}
            </CopyButton>
            <button
              className={s.primary}
              onClick={() => {
                const target = document.getElementById('theme-export');
                target?.focus({ preventScroll: true });
                target?.scrollIntoView();
              }}
            >
              <LuDownload />
              {zh ? '导出' : 'Export'}
            </button>
          </div>
        </div>
        {error && (
          <p role="alert">
            {zh
              ? '无法读取主题，请检查配置版本和内容，或重置为默认主题。'
              : 'Invalid theme. Check the format and version or reset to defaults.'}
          </p>
        )}
        <Presets zh={zh} config={config} update={update} />
        <div className={b.layout}>
          <aside>{controls}</aside>
          <div className={b.stage}>
            <div className={b.toolbar}>
              <div className={b.tabs} role="group" aria-label={zh ? '预览场景' : 'Preview scene'}>
                {(Object.keys(scenes) as ThemeScene[]).map(k => {
                  const Icon = icons[k];
                  return (
                    <button key={k} aria-pressed={k === scene} onClick={() => select(k)}>
                      <Icon />
                      {scenes[k][l]}
                    </button>
                  );
                })}
                <button aria-pressed={showBlock} onClick={() => select('blocks')}>
                  <LuLayoutGrid />
                  {zh ? '业务模块' : 'Blocks'}
                </button>
              </div>
              <button className={s.action + ' ' + b.settings} onClick={() => toggle(true)}>
                <LuSettings2 />
                {zh ? '配置' : 'Settings'}
              </button>
              <div className={b.tools}>
                <button
                  className={b.icon + ' ' + b.device}
                  title={mobile}
                  aria-label={mobile}
                  aria-pressed={phone}
                  onClick={() => resize(!phone)}
                >
                  {phone ? <LuMonitor /> : <LuSmartphone />}
                </button>
                <label className={b.mode}>
                  <ModeIcon />
                  <select
                    aria-label={zh ? '颜色模式' : 'Color mode'}
                    value={config.mode}
                    onChange={e => update({ ...config, mode: e.target.value as Mode })}
                  >
                    {Object.entries(modes).map(([mode, name]) => (
                      <option key={mode} value={mode}>
                        {name[l]}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
            {showBlock && (
              <div className={b.blockBar}>
                <select
                  aria-label={zh ? '选择业务模块' : 'Choose block'}
                  value={block.id}
                  onChange={e => chooseBlock(blocks.find(b => b.id === e.target.value))}
                >
                  {Object.entries(groups)
                    .filter(([id]) => id !== 'all')
                    .map(([id, label]) => (
                      <optgroup key={id} label={label[l]}>
                        {blocks
                          .filter(item => item.group === id)
                          .map(item => (
                            <option key={item.id} value={item.id}>
                              {item.title[l]}
                            </option>
                          ))}
                      </optgroup>
                    ))}
                </select>
                <Bundle config={config} id={block.id} zh={zh} />
                <a
                  href={
                    (zh ? '/zh' : '') + '/resources/blocks/?block=' + block.id + themeHash(config)
                  }
                  onClick={() => rememberTheme(config)}
                >
                  {zh ? '应用到模块' : 'Use in block'} <LuArrowUpRight />
                </a>
              </div>
            )}
            <div className={b.canvas} data-phone={phone}>
              <PreviewFrame
                title={zh ? '主题预览' : 'Theme preview'}
                width={phone ? 375 : undefined}
                config={config}
                mode={config.mode}
                scene={showBlock ? block.id : scene}
                onContrast={setRatios}
              />
            </div>
            <div className={b.contrast} role="status">
              <div>
                <LuContrast />
                {zh ? '文字对比度' : 'Text contrast'} <small>≥ 4.5∶1</small>
              </div>
              {ratios.map((n, i) => (
                <span
                  key={i}
                  data-fail={n < 4.5}
                  title={n >= 4.5 ? (zh ? '通过' : 'Pass') : zh ? '需调整' : 'Review'}
                >
                  {
                    (zh
                      ? ['正文', '主按钮', '悬停', '按下']
                      : ['Body', 'Primary', 'Hover', 'Pressed'])[i]
                  }
                  <strong>{n.toFixed(2)}∶1</strong>
                  {n >= 4.5 ? (
                    <LuCheck aria-label={zh ? '通过' : 'Pass'} />
                  ) : (
                    <LuAlertTriangle aria-label={zh ? '需调整' : 'Review'} />
                  )}
                </span>
              ))}
            </div>
          </div>
        </div>
        <Drawer open={open} onClose={() => toggle(false)} size="xs">
          <Drawer.Header>
            <Drawer.Title>{zh ? '配置主题' : 'Theme settings'}</Drawer.Title>
            <Drawer.Actions>
              <button className={b.done} onClick={() => toggle(false)}>
                {zh ? '查看预览' : 'View preview'}
              </button>
            </Drawer.Actions>
          </Drawer.Header>
          <Drawer.Body className={b.drawer}>
            <div className={s.tool}>{controls}</div>
          </Drawer.Body>
        </Drawer>
        <Export config={config} zh={zh} />
        <div className={b.links}>
          <Link href="/resources/palette">{zh ? '调色板' : 'Palette'}</Link>
          <Link href="/resources/colors">{zh ? '系统颜色' : 'System colors'}</Link>
          <Link href="/guide/css-variables">{zh ? 'CSS 变量' : 'CSS variables'}</Link>
          <Link href="/guide/default-props">{zh ? '默认属性' : 'Default props'}</Link>
        </div>
      </div>
    </Frame>
  );
}
