import { useMemo, useState } from 'react';
import { VStack, Button, ButtonGroup, Input, InputGroup } from 'rsuite';
import Link from 'next/link';
import { LuCopy, LuSearch } from 'react-icons/lu';
import DefaultPage from '@/components/layout/Page';
import FakeBrowser from '@/components/FakeBrowser';
import AdminFrame from '@/components/resources/palette/AdminFrame/AdminFrame';
import { getPalette } from '@/utils/palette';
import { useApp } from '@/hooks/useApp';
import useClipboard from '@/hooks/useClipboard';
import { ColorMeta, ColorGroup, ColorModal } from '@/components/ColorPalette';
import ThemeGroup from '@/components/ThemeGroup';
import { MdPalette } from 'react-icons/md';
import Icon from '@rsuite/icons/Icon';
import grayLight from './color-light-gray.json';
import grayDark from './color-dark-gray.json';
import styles from './index.module.scss';

const lightColorMap = {
  blue: '#59afff',
  red: '#f44336',
  orange: '#fa8900',
  yellow: '#ffb300',
  green: '#4caf50',
  cyan: '#00bcd4',
  violet: '#673ab7',
  primary: '#3498ff'
};

const darkColorMap = {
  blue: '#1499ef',
  red: '#f04f43',
  orange: '#ff9800',
  yellow: '#ffc757',
  green: '#58b15b',
  cyan: '#00bcd4',
  violet: '#673ab7',
  primary: '#34c3ff'
};

const highContrastColorMap = {
  blue: '#1499ef',
  red: '#bd1732',
  orange: '#ff9800',
  yellow: '#ffc757',
  green: '#0d822c',
  cyan: '#00bcd4',
  violet: '#673ab7',
  primary: '#ffff00'
};

function getColourful(theme: string) {
  if (theme === 'dark') {
    return Object.entries(darkColorMap).map(([name, value]) => ({
      name,
      colors: getPalette(value)
    }));
  }

  if (theme === 'high-contrast') {
    return Object.entries(highContrastColorMap).map(([name, value]) => ({
      name,
      colors: getPalette(value)
    }));
  }

  return Object.entries(lightColorMap).map(([name, value]) => ({
    name,
    colors: getPalette(value)
  }));
}

function getGray(theme: string) {
  if (theme === 'dark' || theme === 'high-contrast') {
    return {
      name: 'gray',
      colors: grayDark
    };
  }

  return {
    name: 'gray',
    colors: grayLight
  };
}

export default function Page() {
  const [color, setColor] = useState<ColorMeta | null>(null);
  const [name, setName] = useState<string>('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'neutral' | 'semantic'>('all');
  const { theme, language } = useApp();
  const [themeName] = theme;
  const { copyToClipboard, copied } = useClipboard();

  const handleClose = () => {
    setColor(null);
    setName('');
  };

  const colors = [getGray(themeName), ...getColourful(themeName)];
  const visibleColors = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return colors.filter(({ name }) => {
      const matchesQuery = !normalizedQuery || name.toLowerCase().includes(normalizedQuery);
      const matchesFilter =
        filter === 'all' || (filter === 'neutral' ? name === 'gray' : name !== 'gray');

      return matchesQuery && matchesFilter;
    });
  }, [colors, filter, query]);

  const handleCopy = () => {
    const text = visibleColors
      .flatMap(({ colors }) => colors.map(item => `${item.cssVar}: ${item.hex};`))
      .join('\n');

    copyToClipboard(text);
  };

  return (
    <DefaultPage hidePageNav className={styles.page}>
      <section className={styles['control-panel']} aria-labelledby="color-controls-title">
        <div className={styles['control-copy']}>
          <span className={styles.eyebrow}>SYSTEM / COLOR TOKENS</span>
          <h2 id="color-controls-title">
            {language === 'zh'
              ? '一个系统，覆盖每个界面状态。'
              : 'One system for every interface state.'}
          </h2>
          <p>
            {language === 'zh'
              ? '在不同主题中检查中性色和语义色，选择适合产品的变量。'
              : 'Explore neutral and semantic tokens across themes, then choose the right variable for your product.'}
          </p>
        </div>
        <div className={styles.controls}>
          <ThemeGroup />
          <Button
            startIcon={<Icon as={MdPalette} />}
            appearance="primary"
            as={Link}
            href="/resources/palette"
          >
            {language === 'zh' ? '自定义调色板' : 'Custom palette'}
          </Button>
        </div>
      </section>

      <section className={styles['color-board']} aria-labelledby="color-board-title">
        <div className={styles['board-heading']}>
          <div>
            <span className={styles.eyebrow}>TOKEN BOARD / 10 LEVELS</span>
            <h2 id="color-board-title">
              {language === 'zh' ? '从 50 到 900，保持语义一致。' : 'A clear scale from 50 to 900.'}
            </h2>
          </div>
          <p>
            {language === 'zh'
              ? '点击任意色块查看 CSS 变量、HEX、RGB 和 HSL。'
              : 'Select any swatch to inspect its CSS variable, HEX, RGB and HSL values.'}
          </p>
        </div>
        <div className={styles['board-tools']}>
          <InputGroup inside className={styles['token-search']}>
            <InputGroup.Addon>
              <LuSearch aria-hidden />
            </InputGroup.Addon>
            <Input
              aria-label={language === 'zh' ? '筛选颜色变量' : 'Filter color tokens'}
              placeholder={language === 'zh' ? '筛选颜色变量' : 'Filter tokens'}
              value={query}
              onChange={setQuery}
            />
          </InputGroup>
          <ButtonGroup className={styles['token-filters']}>
            {(['all', 'neutral', 'semantic'] as const).map(value => (
              <Button
                key={value}
                appearance={filter === value ? 'primary' : 'subtle'}
                onClick={() => setFilter(value)}
              >
                {value === 'all'
                  ? language === 'zh'
                    ? '全部'
                    : 'All'
                  : value === 'neutral'
                    ? language === 'zh'
                      ? '中性'
                      : 'Neutral'
                    : language === 'zh'
                      ? '语义'
                      : 'Semantic'}
              </Button>
            ))}
          </ButtonGroup>
          <Button appearance="ghost" startIcon={<LuCopy />} onClick={handleCopy}>
            {copied
              ? language === 'zh'
                ? '已复制'
                : 'Copied'
              : language === 'zh'
                ? '复制变量'
                : 'Copy variables'}
          </Button>
        </div>
        <div className={styles['color-board-scroll']}>
          <div className={styles['color-board-inner']}>
            <div className={styles['scale-labels']} aria-hidden="true">
              <span>Token</span>
              {Array.from({ length: 10 }, (_, index) => (
                <span key={index}>{index === 0 ? 50 : index * 100}</span>
              ))}
            </div>
            <VStack className={styles['color-rows']}>
              {visibleColors.map(({ name, colors }) => (
                <div className={styles['color-row']} key={name}>
                  <ColorGroup
                    name={name}
                    colors={colors}
                    className={styles['color-box-row']}
                    onShowColor={color => {
                      setName(name);
                      setColor(color);
                    }}
                  />
                </div>
              ))}
            </VStack>
            {!visibleColors.length && (
              <p className={styles['empty-state']}>
                {language === 'zh' ? '没有匹配的颜色变量。' : 'No color tokens match this filter.'}
              </p>
            )}
          </div>
        </div>
        <div className={styles['board-footnote']}>
          <span aria-hidden="true">↗</span>
          {language === 'zh'
            ? '使用变量而不是固定色值，让主题切换和可访问性检查更可靠。'
            : 'Use variables instead of hard-coded values to keep themes and accessibility checks reliable.'}
        </div>
      </section>
      <section className={styles['dashboard-preview']} aria-labelledby="dashboard-preview-title">
        <div className={styles['preview-heading']}>
          <div>
            <span className={styles.eyebrow}>DASHBOARD PREVIEW / LIVE TOKENS</span>
            <h2 id="dashboard-preview-title">
              {language === 'zh' ? '在真实界面里检查颜色。' : 'See the system in context.'}
            </h2>
          </div>
          <p>
            {language === 'zh'
              ? '当前主题变量会直接应用到这个工作界面。'
              : 'The active theme variables are applied to a working interface preview.'}
          </p>
        </div>
        <FakeBrowser className={styles['fake-browser']}>
          <AdminFrame loading={false} />
        </FakeBrowser>
      </section>
      <ColorModal color={color} open={!!color} title={name} onClose={handleClose} />
      <div id="ad-view" data-hide="true" />
    </DefaultPage>
  );
}
