import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import tinycolor from 'tinycolor2';
import { Dropdown, ModalProps } from 'rsuite';
import { LuArrowUpRight, LuCheck, LuCopy } from 'react-icons/lu';
import ColorPicker from '@/components/ColorPicker';
import ThemeGroup from '@/components/ThemeGroup';
import AdminFrame from '@/components/resources/palette/AdminFrame/AdminFrame';
import DefaultPage from '@/components/layout/Page';
import FakeBrowser from '@/components/FakeBrowser';
import Link from '@/components/Link';
import useClipboard from '@/hooks/useClipboard';
import { readThemeName } from '@/utils/themeHelpers';
import { generatePaletteCss } from '@/utils/generatePaletteCss';
import { ColorMeta, ColorGroup, ColorModal } from '@/components/ColorPalette';
import { getPalette } from '@/utils/palette';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

const presetColors = ['#347BFF', '#F36449', '#975CFC', '#16B592', '#E59A2E'];

const colors: ColorMeta[] = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900'
].map(level => ({
  level,
  cssVar: `--rs-primary-${level}`
}));

const getThemeIsDefault = () => ['light', null].includes(readThemeName());

function shadeText(hex: string) {
  return tinycolor.mostReadable(hex, ['#000', '#fff']).toHexString();
}

function PaletteFan({
  palette,
  onSelect
}: {
  palette: ColorMeta[];
  onSelect: (color: ColorMeta) => void;
}) {
  const fan = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = fan.current;
    if (!element) return;
    if (CSS.supports('animation-timeline: view()')) return;

    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const enter = (viewportHeight * 0.92 - rect.top) / (viewportHeight * 0.38);
      const exit = (rect.bottom - viewportHeight * 0.08) / (viewportHeight * 0.38);
      const progress = reducedMotion.matches
        ? 1
        : Math.min(1, Math.max(0, enter, 0), Math.max(0, exit));

      buttons.forEach((button, index) => {
        button.style.setProperty('--fan-rotation', `${(index - 4.5) * 14 * progress}deg`);
      });
    };

    const scheduleUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    reducedMotion.addEventListener('change', scheduleUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      reducedMotion.removeEventListener('change', scheduleUpdate);
    };
  }, [palette]);

  return (
    <div ref={fan} className={styles.fan} aria-label="Primary color scale">
      {palette.map((item, index) => (
        <button
          key={item.level}
          type="button"
          style={{ '--rotation': `${(index - 4.5) * 14}deg` } as React.CSSProperties}
          aria-label={`Primary ${item.level} ${item.hex}`}
          title={item.hex}
          onClick={() => onSelect(item)}
        >
          <span className={styles.surface} style={{ backgroundColor: item.hex }}>
            <span style={{ color: shadeText(item.hex) }}>{item.level}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function ColorCards(props: { container: ModalProps['container'] }) {
  const { container } = props;
  const [color, setColor] = useState<ColorMeta | null>(null);

  return (
    <>
      <section className={styles['scale-panel']} aria-labelledby="palette-scale-title">
        <div className={styles['panel-heading']}>
          <div>
            <span className={styles.eyebrow}>PRIMARY SCALE / 50–900</span>
            <h2 id="palette-scale-title">Inspect every shade.</h2>
          </div>
          <p>Click a card to inspect its token and copy the value you need.</p>
        </div>
        <div className={styles.scale}>
          <div className={styles['scale-labels']} aria-hidden="true">
            {colors.map(color => (
              <span key={color.level}>{color.level}</span>
            ))}
          </div>
          <ColorGroup
            colors={colors}
            useCssVar
            className={styles['color-box-row']}
            colorboxClassName={styles['color-box']}
            onShowColor={(color, event) => {
              color.rgb = getComputedStyle(event.target as HTMLElement).backgroundColor;
              setColor(color);
            }}
          />
        </div>
      </section>
      <ColorModal
        color={color}
        open={!!color}
        title="Primary color"
        onClose={() => setColor(null)}
        container={container}
      />
    </>
  );
}

function CopyButton({ color }: { color: string }) {
  const { copyToClipboard, copied } = useClipboard();

  const handleCopy = useCallback(
    (eventKey: string) => {
      const palette = getPalette(color);
      const key = eventKey === 'css' ? 'cssName' : 'scssName';
      copyToClipboard(palette.map(item => `${item[key]}: ${item.hex};`).join('\n'));
    },
    [color, copyToClipboard]
  );

  return (
    <Dropdown
      title={copied ? 'Copied' : 'Copy palette'}
      icon={<LuCopy size={15} />}
      onSelect={handleCopy}
      placement="bottomStart"
    >
      <Dropdown.Item eventKey="css">Copy CSS variables</Dropdown.Item>
      <Dropdown.Item eventKey="scss">Copy SCSS variables</Dropdown.Item>
    </Dropdown>
  );
}

interface PreviewProps {
  themeColor: string;
}

function Preview({ themeColor }: PreviewProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const { theme } = useApp();
  const [isStyleLoaded, setIsStyleLoaded] = useState(false);
  const styleId = 'dynamic-palette-styles';

  const updateScssStyles = useCallback(() => {
    let styleElement = document.getElementById(styleId) as HTMLStyleElement;

    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }

    setIsStyleLoaded(false);
    styleElement.textContent = `#palettePreview { ${generatePaletteCss(
      themeColor,
      getThemeIsDefault()
    )} }`;
    setIsStyleLoaded(true);
  }, [theme, themeColor]);

  useEffect(() => {
    updateScssStyles();

    return () => {
      document.getElementById(styleId)?.remove();
    };
  }, [updateScssStyles]);

  return (
    <div className={styles['palette-preview']} id="palettePreview" ref={rootRef}>
      <ColorCards container={() => rootRef.current} />
      <section className={styles['dashboard-preview']} aria-labelledby="dashboard-preview-title">
        <div className={styles['preview-heading']}>
          <div>
            <span className={styles.eyebrow}>DASHBOARD PREVIEW / LIVE TOKENS</span>
            <h2 id="dashboard-preview-title">See the palette in context.</h2>
          </div>
          <p>
            The generated scale is applied to a working interface so you can review the result
            before exporting it.
          </p>
        </div>
        <div className={styles['preview-toolbar']}>
          <ThemeGroup />
          <span>Theme variables update the preview in real time.</span>
        </div>
        <FakeBrowser className={styles['fake-browser']}>
          <AdminFrame loading={!isStyleLoaded} />
        </FakeBrowser>
      </section>
    </div>
  );
}

export default function Page() {
  const [color, setColor] = useState('#347BFF');
  const [selected, setSelected] = useState<ColorMeta | null>(null);
  const { language } = useApp();
  const palette = useMemo(() => getPalette(color), [color]);

  return (
    <DefaultPage hidePageNav className={styles.page}>
      <section className={styles['theme-workbench']} aria-labelledby="theme-workbench-title">
        <div className={styles['theme-copy']}>
          <span className={styles.eyebrow}>THEME LAB / PALETTE</span>
          <h2 id="theme-workbench-title">
            One color.
            <br />
            Ten shades.
          </h2>
          <p>
            {language === 'zh'
              ? '选择一个主色，生成完整色阶，再把它放进真实的后台界面中检查。'
              : 'Choose one primary color, generate the full scale and inspect it inside a working admin surface.'}
          </p>
          <div className={styles.presets} role="group" aria-label="Palette presets">
            {presetColors.map(hex => (
              <button
                key={hex}
                type="button"
                aria-label={hex}
                aria-pressed={hex.toLowerCase() === color.toLowerCase()}
                style={{ backgroundColor: hex }}
                onClick={() => setColor(hex)}
              >
                {hex.toLowerCase() === color.toLowerCase() && <LuCheck aria-hidden />}
              </button>
            ))}
            <ColorPicker color={color} onChangeComplete={({ hex }) => setColor(hex)} />
          </div>
          <div className={styles['theme-actions']}>
            <CopyButton color={color} />
            <Link href="/guide/css-variables">
              CSS variables <LuArrowUpRight aria-hidden />
            </Link>
          </div>
        </div>
        <PaletteFan palette={palette} onSelect={setSelected} />
      </section>

      <Preview themeColor={color} />

      <ColorModal
        color={selected}
        open={!!selected}
        title="Primary color"
        onClose={() => setSelected(null)}
      />
      <div id="ad-view" data-hide="true" />
    </DefaultPage>
  );
}
