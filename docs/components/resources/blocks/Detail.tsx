import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import kebabCase from 'lodash/kebabCase';
import {
  LuArrowLeft,
  LuArrowUpRight,
  LuRefreshCw,
  LuDownload,
  LuCode2,
  LuMonitor
} from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import CopyButton from '../CopyButton';
import PreviewFrame, { type Mode } from '../PreviewFrame';
import HighlightedCode from '@/components/CodeView/HighlightedCode';
import recipes from '@/public/react/recipes/index.json';
import { blocks, groups, type BlockInfo } from './catalog';
import { readBlock, usage } from './samples';
import s from '../Tools.module.scss';
import g from './Gallery.module.scss';

type Props = { block: BlockInfo; code: boolean; select: (id?: string, code?: boolean) => void };
export default function Detail({ block: b, code, select }: Props) {
  const { language, theme } = useApp();
  const zh = language === 'zh',
    l = zh ? 1 : 0;
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(theme[0] as Mode);
  const [width, setWidth] = useState(0);
  const [revision, reset] = useState(0);
  const [source, setSource] = useState('');
  const [error, fail] = useState(false);
  const [attempt, retry] = useState(0);
  const [link, setLink] = useState('');
  useEffect(() => {
    setLink(location.origin + location.pathname + '?block=' + b.id);
    const controller = new AbortController();
    fail(false);
    readBlock(b.id, controller.signal)
      .then(text => {
        if (!controller.signal.aborted) setSource(text);
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [b.id, attempt, language]);
  function change(view: boolean) {
    router.replace(
      { pathname: router.pathname, query: { block: b.id, ...(view ? { view: 'code' } : {}) } },
      undefined,
      { shallow: true, scroll: false }
    );
  }
  const name = b.title[l];
  const desc = zh ? b.zh : b.description;
  const prompt = [
    zh
      ? '用 React、TypeScript 和 RSuite 实现「' + name + '」。'
      : 'Build ' + name + ' using React, TypeScript and RSuite.',
    desc,
    b.hint[l],
    b.implementation[l],
    zh
      ? '将模拟数据替换为可注入的业务接口，保留交互、窄屏与键盘操作。'
      : 'Replace the sample data with injectable callbacks. Preserve keyboard and small-screen behavior.',
    'rsuite@' + process.env.VERSION + ' · ' + b.components.join(', '),
    'https://rsuitejs.com/react/blocks/' + b.id + '.tsx',
    'https://rsuitejs.com/react/blocks/kit.tsx'
  ].join('\n');
  const example = usage(b.id, zh);
  const recipe = recipes.find(r => r.id === b.id);
  return (
    <>
      <div className={g.actions}>
        <button className={s.action} onClick={() => select()}>
          <LuArrowLeft />
          {zh ? '全部模块' : 'All blocks'}
        </button>
        <div className={s.row}>
          <CopyButton label={zh ? '复制链接' : 'Copy link'} value={link} className={s.action}>
            {zh ? '复制链接' : 'Copy link'}
          </CopyButton>
          <CopyButton
            label={zh ? '复制提示词' : 'Copy prompt'}
            value={prompt}
            className={s.primary}
          >
            {zh ? '复制提示词' : 'Copy prompt'}
          </CopyButton>
        </div>
      </div>
      <div className={g.heading}>
        <h1>{name}</h1>
        <p>{desc}</p>
      </div>
      <div className={g.stage}>
        <div className={g.controls}>
          <div className={s.segments}>
            <button aria-pressed={!code} onClick={() => change(false)}>
              <LuMonitor />
              {zh ? '预览' : 'Preview'}
            </button>
            <button aria-pressed={code} onClick={() => change(true)}>
              <LuCode2 />
              {zh ? '源码' : 'Code'}
            </button>
          </div>
          {code ? (
            source && (
              <div className={s.row}>
                <a
                  className={s.action}
                  download={b.id + '.tsx'}
                  href={'data:text/plain;charset=utf-8,' + encodeURIComponent(source)}
                >
                  <LuDownload />
                  {zh ? '下载' : 'Download'}
                </a>
                <CopyButton
                  className={s.primary}
                  label={zh ? '复制 TSX' : 'Copy TSX'}
                  value={source}
                >
                  {zh ? '复制 TSX' : 'Copy TSX'}
                </CopyButton>
              </div>
            )
          ) : (
            <div className={s.row}>
              <select
                aria-label={zh ? '设备' : 'Device'}
                value={width}
                onChange={e => setWidth(+e.target.value)}
              >
                <option value={0}>{zh ? '桌面' : 'Desktop'}</option>
                <option value={768}>{zh ? '平板' : 'Tablet'}</option>
                <option value={375}>{zh ? '手机' : 'Mobile'}</option>
              </select>
              <select
                aria-label={zh ? '预览主题' : 'Preview theme'}
                value={mode}
                onChange={e => setMode(e.target.value as Mode)}
              >
                <option value="light">{zh ? '浅色' : 'Light'}</option>
                <option value="dark">{zh ? '深色' : 'Dark'}</option>
                <option value="high-contrast">{zh ? '高对比度' : 'High contrast'}</option>
              </select>
              <button
                className={s.action}
                onClick={() => reset(revision + 1)}
                aria-label={zh ? '重置示例' : 'Reset example'}
                title={zh ? '重置示例' : 'Reset example'}
              >
                <LuRefreshCw />
              </button>
            </div>
          )}
        </div>
        <div hidden={code} className={g.viewport}>
          <PreviewFrame key={revision} scene={b.id} mode={mode} title={name} width={width} />
        </div>
        {code && (
          <div className={s.source} dir="ltr">
            {source ? (
              <HighlightedCode code={source} language="tsx" />
            ) : error ? (
              <button className={s.action} onClick={() => retry(attempt + 1)}>
                {zh ? '重新加载' : 'Retry'}
              </button>
            ) : (
              <p>{zh ? '加载中…' : 'Loading…'}</p>
            )}
          </div>
        )}
        <div className={g.hint}>
          {code
            ? zh
              ? '单文件 TSX 包含模拟数据和样式。依赖 React、rsuite 和 react-icons。'
              : 'The TSX includes data and styles. Requires React, rsuite and react-icons.'
            : b.hint[l]}
        </div>
      </div>
      <div className={g.lower}>
        <div>
          <h3>{zh ? '接入项目' : 'Use in your app'}</h3>
          <p>
            {zh
              ? '下载 ' +
                b.id +
                '.tsx，安装 rsuite 和 react-icons。示例只更新本地状态，接入前请替换模拟数据与回调。'
              : 'Save ' +
                b.id +
                '.tsx and install rsuite and react-icons. Changes stay in this demo. Replace sample data and callbacks before use.'}
          </p>
          <details className={s.sample}>
            <summary>{zh ? '查看调用示例' : 'Show usage'}</summary>
            <div className={s.source} dir="ltr">
              <pre>
                <code>{example}</code>
              </pre>
            </div>
            <CopyButton
              label={zh ? '复制调用示例' : 'Copy example'}
              value={example}
              className={s.action}
            >
              {zh ? '复制调用示例' : 'Copy example'}
            </CopyButton>
          </details>
          {recipe && (
            <a href={'/react/recipes/' + recipe.id + '.tsx'} download>
              {zh ? '下载基础逻辑示例' : 'Download the minimal recipe'} <LuDownload />
            </a>
          )}
        </div>
        <div>
          <h3>{zh ? '组件用法' : 'How it works'}</h3>
          <p>{b.implementation[l]}</p>
          <div className={s.chips}>
            {b.components.map(c => (
              <Link
                key={c}
                href={
                  '/components/' +
                  (c === 'Schema' ? 'form' : c === 'RadioGroup' ? 'radio' : kebabCase(c)) +
                  '/'
                }
              >
                {c}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <h3>
        {zh ? '更多' : 'More in '}
        {groups[b.group][l]}
      </h3>
      <div className={g.related}>
        {blocks
          .filter(x => x.group === b.group && x.id !== b.id)
          .map(x => (
            <button className={s.action} key={x.id} onClick={() => select(x.id)}>
              {x.title[l]}
              <LuArrowUpRight />
            </button>
          ))}
      </div>
    </>
  );
}
