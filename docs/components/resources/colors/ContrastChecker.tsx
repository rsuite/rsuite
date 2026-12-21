import { useState } from 'react';
import { LuArrowUpRight, LuCheck, LuX } from 'react-icons/lu';
import tinycolor from 'tinycolor2';
import { useApp } from '@/hooks/useApp';
import styles from './ContrastChecker.module.scss';

interface ContrastCheckerProps {
  dark: boolean;
  name: string;
  scale: { level: number; hex: string; cssVar: string }[];
  index: number;
  onChange: (index: number) => void;
}

const presets = ['#FFFFFF', '#000000'];
const minimum = 4.5;
// Never round a failing ratio up to the threshold shown in the chart.
const format = (value: number) => (Math.floor(value * 100) / 100).toFixed(2);

export default function ContrastChecker({
  dark,
  name,
  scale,
  index,
  onChange
}: ContrastCheckerProps) {
  const { language } = useApp();
  const zh = language === 'zh';
  const [custom, setCustom] = useState<string>();
  const background = custom ?? (dark ? presets[1] : presets[0]);
  const ratios = scale.map(({ hex }) => (hex ? tinycolor.readability(hex, background) : 0));
  const ratio = ratios[index];
  const max = Math.max(6, ...ratios);
  const height = (value: number) => `${(value / max) * 100}%`;
  const selected = scale[index];
  const label = zh ? '背景色' : 'Background';
  const criteria = [
    { text: zh ? '正文' : 'Normal text', threshold: minimum },
    { text: zh ? '大字' : 'Large text', threshold: 3 }
  ];

  return (
    <section className={styles.checker} aria-labelledby="contrast">
      <header>
        <h2 id="contrast">{zh ? '对比度检查' : 'Contrast checker'}</h2>
        <a
          href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html"
          target="_blank"
          rel="noreferrer"
        >
          WCAG AA <LuArrowUpRight aria-hidden />
        </a>
      </header>
      <div className={styles.panel}>
        <div className={styles.controls}>
          <div className={styles.background}>
            <span>{label}</span>
            {presets.map(preset => (
              <button
                key={preset}
                type="button"
                aria-pressed={preset === background}
                aria-label={`${label} ${preset}`}
                style={{ background: preset }}
                onClick={() => setCustom(preset)}
              />
            ))}
            <label>
              <input
                type="color"
                aria-label={zh ? '自定义背景色' : 'Custom background'}
                value={background}
                onChange={e => setCustom(e.target.value.toUpperCase())}
              />
              <bdi>{background}</bdi>
            </label>
          </div>
          <div className={styles.result}>
            <span
              className={styles.example}
              style={{ background, color: `var(${selected.cssVar})` }}
            >
              Aa
            </span>
            <div aria-live="polite">
              <span>
                {name} {selected.level}
              </span>
              <strong dir="ltr">{ratio ? `${format(ratio)}:1` : '—'}</strong>
            </div>
          </div>
          <div className={styles.criteria}>
            {criteria.map(({ text, threshold }) => {
              const passes = ratio >= threshold;
              const Icon = passes ? LuCheck : LuX;
              return (
                <span key={text}>
                  {text} <bdi dir="ltr">≥ {threshold}:1</bdi>
                  {ratio > 0 && (
                    <Icon
                      aria-label={passes ? (zh ? '通过' : 'Pass') : zh ? '未通过' : 'Fail'}
                      role="img"
                      data-pass={passes}
                    />
                  )}
                </span>
              );
            })}
          </div>
        </div>
        <div
          className={styles.chart}
          role="group"
          aria-label={zh ? `${name}各色阶对比度` : `${name} contrast ratios`}
        >
          <div className={styles.line} style={{ bottom: height(minimum) }}>
            <bdi>{minimum}</bdi>
          </div>
          {scale.map(({ cssVar, level }, i) => (
            <button
              key={level}
              type="button"
              aria-pressed={index === i}
              aria-label={`${name} ${level}, ${format(ratios[i])}:1`}
              onClick={() => onChange(i)}
            >
              <span style={{ background: `var(${cssVar})`, height: height(ratios[i]) }}>
                <bdi>{ratios[i] > 0 && format(ratios[i])}</bdi>
              </span>
              <bdi>{level}</bdi>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
