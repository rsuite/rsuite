import React, { useEffect, useRef, useState } from 'react';
import { Button, Dropdown, ProgressCircle, Slider, Toggle } from 'rsuite';
import tinycolor from 'tinycolor2';
import Link from '@/components/Link';
import {
  LuArrowUpRight,
  LuChevronDown,
  LuRotateCcw,
  LuCheck,
  LuCopy,
  LuSun,
  LuSunrise,
  LuMoon,
  LuLayoutDashboard
} from 'react-icons/lu';
import ColorPicker from '@/components/ColorPicker';
import { ColorModal, ColorMeta } from '@/components/ColorPalette';
import PhotoStudio from './PhotoStudio';
import useClipboard from '@/hooks/useClipboard';
import { useApp } from '@/hooks/useApp';
import { getPalette } from '@/utils/palette';
import { generatePaletteCss } from '@/utils/generatePaletteCss';
import AlpineLandscape from './AlpineLandscape';
import styles from './ThemeSection.module.scss';

const colors = ['#347BFF', '#F36449', '#975CFC', '#16B592', '#E59A2E'];

const defaultLight = 72;

interface ControlsProps {
  palette: ColorMeta[];
  onSelect: (color: ColorMeta) => void;
  expanded: boolean;
  onExpand: () => void;
}

function Controls({ palette, onSelect, expanded, onExpand }: ControlsProps) {
  const {
    locales: { home }
  } = useApp();
  const [light, setLight] = useState(defaultLight);
  const [showPalette, setShowPalette] = useState(false);
  const LightIcon = light < 15 ? LuMoon : light < 55 ? LuSunrise : LuSun;

  return (
    <div className={styles.console}>
      <div className={styles.controls}>
        <div className={styles.reading}>
          <ProgressCircle
            w={46}
            width={46}
            percent={light}
            strokeWidth={7}
            strokeColor="var(--rs-primary-500)"
            aria-label={home.sunlight}
            renderInfo={() => <LightIcon size={20} aria-hidden />}
          />
          <strong>{home.sunlight}</strong>
          <span>{light}%</span>
          <Button
            appearance="subtle"
            title={home.reset}
            aria-label={home.reset}
            onClick={() => {
              setLight(defaultLight);
              setShowPalette(false);
            }}
          >
            <LuRotateCcw size={17} aria-hidden />
          </Button>
        </div>
        <Slider
          value={light}
          onChange={setLight}
          tooltip={false}
          aria-label={home.sunlight}
          aria-valuetext={light + '%'}
          progress
        />
        <Toggle
          className={styles.option}
          labelPlacement="start"
          checked={showPalette}
          onChange={setShowPalette}
        >
          {home.showShades}
        </Toggle>
        <Button
          appearance="primary"
          className={styles.expand}
          aria-expanded={expanded}
          aria-controls="dashboard"
          onClick={onExpand}
        >
          <LuLayoutDashboard aria-hidden />
          {home.dashboard}
          <LuChevronDown aria-hidden />
        </Button>
      </div>
      <div className={styles.landscape}>
        <AlpineLandscape palette={palette} light={light} />
        {showPalette && (
          <div className={styles.shades}>
            {palette.map(item => (
              <button
                type="button"
                key={item.level}
                style={{ backgroundColor: item.hex, color: shadeText(item.hex) }}
                aria-label={home.themePrimaryColor + ' ' + item.level + ' ' + item.hex}
                title={item.hex}
                onClick={() => onSelect(item)}
              >
                {item.level}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function shadeText(hex: string) {
  return tinycolor.mostReadable(hex, ['#000', '#fff']).toHexString();
}

export default function ThemeSection() {
  const {
    locales: { home },
    theme: [theme],
    styleLoaded
  } = useApp();
  const [color, setColor] = useState(colors[0]);
  const [selected, setSelected] = useState<ColorMeta | null>(null);
  const [expanded, setExpanded] = useState(false);
  const fan = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const openDashboard = () => {
      if (window.location.hash === '#dashboard') {
        setExpanded(true);
        requestAnimationFrame(() => document.getElementById('dashboard')?.scrollIntoView());
      }
    };
    openDashboard();
    window.addEventListener('hashchange', openDashboard);
    return () => window.removeEventListener('hashchange', openDashboard);
  }, []);

  useEffect(() => {
    const element = fan.current;
    if (!element) return;
    if (CSS.supports('animation-timeline: view()')) return;
    const buttons = Array.from(element.querySelectorAll<HTMLButtonElement>('button'));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    const update = () => {
      frame = 0;
      let progress;
      if (reducedMotion.matches) {
        progress = 1;
      } else {
        const rect = element.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const enter = (viewportHeight * 0.92 - rect.top) / (viewportHeight * 0.38);
        const exit = (rect.bottom - viewportHeight * 0.08) / (viewportHeight * 0.38);
        progress = Math.min(1, Math.max(0, enter, 0), Math.max(0, exit));
      }
      buttons.forEach((button, index) => {
        button.style.setProperty('--fan-rotation', (index - 4.5) * 14 * progress + 'deg');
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
  }, []);

  const { copyToClipboard, copied } = useClipboard();
  const palette = getPalette(color);

  const lightTheme = !styleLoaded || theme === 'light';

  // Prefer white labels when one shade deeper gives enough contrast.
  const shift =
    !tinycolor.isReadable(palette[5].hex, '#fff') && tinycolor.isReadable(palette[6].hex, '#fff')
      ? 1
      : 0;
  const button = palette[shift + (lightTheme ? 5 : 7)].hex;
  const hover = palette[shift + 6].hex;
  const active = palette[shift + (lightTheme ? 7 : 5)].hex;

  function copy(format: string) {
    const key = format === 'css' ? 'cssName' : 'scssName';
    copyToClipboard(palette.map(item => item[key] + ': ' + item.hex + ';').join('\n'));
  }

  return (
    <section className={styles.section} id="theme">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <h2>
              {home.themeTitle}
              <br />
              {home.themeSecond}
            </h2>
            <p>{home.themeSubtitle}</p>
            <div className={styles.presets}>
              {colors.map(hex => (
                <button
                  key={hex}
                  aria-label={hex}
                  aria-pressed={hex === color}
                  style={{ backgroundColor: hex }}
                  onClick={() => setColor(hex)}
                >
                  {hex === color && <LuCheck />}
                </button>
              ))}
              <ColorPicker color={color} onChangeComplete={({ hex }) => setColor(hex)} />
            </div>
            <div className={styles.picker}>
              <Dropdown
                title={copied ? home.themeCopied : home.themeCopy}
                icon={<LuCopy />}
                onSelect={copy}
                placement="bottomStart"
              >
                <Dropdown.Item eventKey="css">{home.themeCopyCss}</Dropdown.Item>
                <Dropdown.Item eventKey="scss">{home.themeCopyScss}</Dropdown.Item>
              </Dropdown>
              <Link className={styles.more} href="/guide/css-variables">
                {home.feature2Title}
                <LuArrowUpRight />
              </Link>
            </div>
          </div>
          <div ref={fan} className={styles.fan} style={{ '--tint': color } as React.CSSProperties}>
            {palette.map((item, index) => (
              <button
                key={item.level}
                style={
                  {
                    '--rotation': (index - 4.5) * 14 + 'deg'
                  } as React.CSSProperties
                }
                aria-label={home.themePrimaryColor + ' ' + item.level + ' ' + item.hex}
                title={item.hex}
                onClick={() => setSelected(item)}
              >
                <span className={styles.surface} style={{ backgroundColor: item.hex }}>
                  <span style={{ color: shadeText(item.hex) }}>{item.level}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div id="palettePreview" className={styles.preview}>
          <style>{`#palettePreview {
            ${generatePaletteCss(color, lightTheme)}
            --rs-btn-primary-bg: ${button};
            --rs-btn-primary-hover-bg: ${hover};
            --rs-btn-primary-active-bg: ${active};
            --preview-text: ${shadeText(button)};
            --preview-hover-text: ${shadeText(hover)};
            --preview-active-text: ${shadeText(active)};
          }`}</style>
          <ColorModal
            color={selected}
            open={!!selected}
            title={home.themePrimaryColor}
            onClose={() => setSelected(null)}
          />
          <Controls
            palette={palette}
            expanded={expanded}
            onExpand={() => setExpanded(!expanded)}
            onSelect={setSelected}
          />
          <div className={styles.dashboard} id="dashboard" hidden={!expanded}>
            <PhotoStudio colors={colors} color={color} onColor={setColor} />
          </div>
        </div>
      </div>
    </section>
  );
}
