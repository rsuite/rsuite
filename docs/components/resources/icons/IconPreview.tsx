import { useRef, useState } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { Button, IconButton, Input, InputGroup } from 'rsuite';
import * as Icons from '@rsuite/icons';
import { LuBookmark, LuCheck, LuDownload, LuPipette } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import { categoryLabel, type IconMeta } from './catalog';
import CopyButton from '../CopyButton';
import styles from './IconPreview.module.scss';

const modes = ['Icon', 'Button', 'IconButton', 'Input'] as const;
type Mode = (typeof modes)[number];
const iconSizes = [16, 20, 24, 32, 48, 64];
const controlSizes = [12, 14, 16, 18, 20, 24];
const inks = ['currentColor', '#1769E0', '#8156E8', '#DC417B', '#EB602F', '#099879'];

function getExample(mode: Mode, icon: ReactElement, label: string) {
  switch (mode) {
    case 'Button':
      return {
        element: (
          <Button tabIndex={-1} startIcon={icon}>
            {label}
          </Button>
        ),
        imports: 'Button',
        before: '<Button startIcon={',
        after: `}>${label}</Button>`
      };
    case 'IconButton':
      return {
        element: <IconButton tabIndex={-1} icon={icon} aria-label={label} />,
        imports: 'IconButton',
        before: '<IconButton icon={',
        after: `} aria-label="${label}" />`
      };
    case 'Input':
      return {
        element: (
          <InputGroup inside>
            <InputGroup.Addon>{icon}</InputGroup.Addon>
            <Input tabIndex={-1} placeholder={label} aria-label={label} />
          </InputGroup>
        ),
        imports: 'Input, InputGroup',
        before: '<InputGroup inside>\n  <InputGroup.Addon>',
        after: `</InputGroup.Addon>\n  <Input placeholder="${label}" aria-label="${label}" />\n</InputGroup>`
      };
    default:
      return { element: icon, imports: '', before: '', after: '' };
  }
}

interface PreviewProps {
  icon: IconMeta;
  saved: boolean;
  onSave: () => void;
  closeButton?: ReactNode;
}

export default function IconPreview({ icon, saved, onSave, closeButton }: PreviewProps) {
  const { language } = useApp();
  const zh = language === 'zh';
  const [mode, setMode] = useState<Mode>('Icon');
  const [iconSize, setIconSize] = useState(64);
  const [controlSize, setControlSize] = useState(16);
  const standalone = mode === 'Icon';
  const sizes = standalone ? iconSizes : controlSizes;
  const size = standalone ? iconSize : controlSize;
  const setSize = standalone ? setIconSize : setControlSize;
  const [ink, setInk] = useState(inks[1]);
  const svg = useRef<SVGElement>(null);
  const { iconName: name, categoryName, version } = icon;
  const Icon = Icons[name];
  const saveLabel = saved ? (zh ? '取消收藏' : 'Remove from saved') : zh ? '收藏图标' : 'Save icon';
  const inherited = ink === 'currentColor';
  const props = `size={${size}}${inherited ? '' : ` fill="${ink}"`}`;
  const { element, imports, before, after } = getExample(
    mode,
    <Icon ref={svg} size={size} fill={ink} />,
    name.replace(/([a-z])([A-Z])/g, '$1 $2')
  );
  const componentImport = imports ? `import { ${imports} } from 'rsuite';\n` : '';
  const source = `${componentImport}import ${name}Icon from '@rsuite/icons/${name}';\n\n${before}<${name}Icon ${props} />${after}`;

  function download() {
    const node = svg.current.cloneNode(true) as SVGElement;
    for (const attribute of ['class', 'data-category', 'aria-hidden', 'aria-label', 'focusable']) {
      node.removeAttribute(attribute);
    }
    const content = new XMLSerializer().serializeToString(node);
    const link = document.createElement('a');
    link.href = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(content);
    link.download = name + '.svg';
    link.click();
  }

  return (
    <div className={styles.preview}>
      <div className={styles.stage}>
        {standalone ? (
          <>
            <span className={styles.guides} aria-hidden />
            {element}
          </>
        ) : (
          <div className={styles.example} aria-hidden>
            {element}
          </div>
        )}
        <button
          type="button"
          className={styles.save}
          onClick={onSave}
          aria-label={saveLabel}
          title={saveLabel}
          aria-pressed={saved}
        >
          <LuBookmark aria-hidden fill={saved ? 'currentColor' : 'none'} />
        </button>
        {closeButton}
      </div>
      <div className={styles.modes} role="group" aria-label={zh ? '预览方式' : 'Preview as'}>
        {modes.map(item => (
          <button
            type="button"
            key={item}
            aria-pressed={item === mode}
            onClick={() => setMode(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <div className={styles.controls}>
        <div className={styles.info} aria-live="polite">
          <h3>{name}</h3>
          <span>
            {categoryLabel(categoryName, zh)}
            {version && ` · v${version}+`}
          </span>
        </div>
        <div className={styles.option} role="group" aria-label={zh ? '大小' : 'Size'}>
          <span>{zh ? '大小' : 'Size'}</span>
          <div className={styles.sizes}>
            {sizes.map(n => (
              <button
                type="button"
                key={n}
                aria-pressed={size === n}
                title={n + 'px'}
                onClick={() => setSize(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.option} role="group" aria-label={zh ? '颜色' : 'Color'}>
          <span>{zh ? '颜色' : 'Color'}</span>
          <div className={styles.colors}>
            {inks.map(color => (
              <button
                type="button"
                key={color}
                aria-pressed={ink === color}
                title={color}
                aria-label={color}
                style={{ backgroundColor: color }}
                onClick={() => setInk(color)}
              >
                {ink === color && <LuCheck aria-hidden />}
              </button>
            ))}
            <label
              data-custom={!inks.includes(ink)}
              title={zh ? '自定义颜色' : 'Custom color'}
              style={{ backgroundColor: inks.includes(ink) ? undefined : ink }}
            >
              <LuPipette aria-hidden />
              <input
                type="color"
                value={inherited ? '#111113' : ink}
                aria-label={zh ? '自定义颜色' : 'Custom color'}
                onChange={e => setInk(e.target.value.toUpperCase())}
              />
            </label>
          </div>
        </div>
        <div className={styles.actions}>
          <CopyButton value={source} label={zh ? '复制 JSX' : 'Copy JSX'}>
            {zh ? '复制 JSX' : 'Copy JSX'}
          </CopyButton>
          <button
            type="button"
            onClick={download}
            title={zh ? '下载 SVG' : 'Download SVG'}
            aria-label={zh ? '下载 SVG' : 'Download SVG'}
          >
            <LuDownload aria-hidden /> SVG
          </button>
        </div>
        <pre dir="ltr" className={styles.code}>
          <code>
            {componentImport && <span>{componentImport}</span>}
            <span>import</span> {name}Icon <span>from</span> <b>{`'@rsuite/icons/${name}'`}</b>;
            {'\n\n'}
            {before}&lt;<strong>{name}Icon</strong> {props} /&gt;{after}
          </code>
        </pre>
      </div>
    </div>
  );
}
