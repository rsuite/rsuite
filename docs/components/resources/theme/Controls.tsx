import { LuRotateCcw, LuPalette, LuSlidersHorizontal, LuType, LuCheck } from 'react-icons/lu';
import { useState, type ReactNode } from 'react';
import { createScale } from '@/utils/palette';
import { defaults, type ThemeConfig } from './model';
import s from './Builder.module.scss';

const labels = {
  brand: ['Brand', '品牌色'],
  success: ['Success', '成功'],
  info: ['Info', '信息'],
  warning: ['Warning', '警告'],
  error: ['Error', '错误'],
  radius: ['Radius', '圆角'],
  font: ['Font', '字体'],
  fontSize: ['Font size', '字号'],
  weight: ['Weight', '字重'],
  density: ['Density', '信息密度'],
  shadow: ['Shadow', '阴影']
};
function Hex({
  value,
  disabled,
  label,
  change
}: {
  value: string;
  disabled: boolean;
  label: string;
  change: (value: string) => void;
}) {
  const [input, setInput] = useState<string | null>(null);
  const draft = input ?? value;
  const valid = /^#?[0-9a-f]{6}$/i.test(draft);
  function commit() {
    if (input !== null && valid) change('#' + draft.replace('#', '').toUpperCase());
    setInput(null);
  }
  return (
    <input
      type="text"
      dir="ltr"
      aria-label={label + ' HEX'}
      maxLength={7}
      disabled={disabled}
      aria-invalid={!valid}
      value={draft}
      onChange={e => setInput(e.target.value)}
      onBlur={commit}
      onKeyDown={e => {
        if (e.key === 'Enter') e.currentTarget.blur();
        if (e.key === 'Escape') setInput(null);
      }}
    />
  );
}

export type EditorProps = { config: ThemeConfig; update: (c: ThemeConfig) => void; zh: boolean };
export default function Controls({ config: c, update, zh }: EditorProps) {
  const l = zh ? 1 : 0;
  const protectedMode = c.mode === 'high-contrast';
  function reset(field: keyof typeof labels) {
    const color = Object.hasOwn(c.colors, field);
    const name = (zh ? '重置' : 'Reset ') + labels[field][l];
    const changed = color
      ? c.colors[field] !== defaults.colors[field]
      : c[field] !== defaults[field];
    return (
      <button
        className={s.reset}
        disabled={!changed || (color && protectedMode)}
        aria-label={name}
        title={name}
        onClick={() =>
          update(
            color
              ? { ...c, colors: { ...c.colors, [field]: defaults.colors[field] } }
              : { ...c, [field]: defaults[field] }
          )
        }
      >
        <LuRotateCcw />
      </button>
    );
  }
  function colorField(field: keyof typeof c.colors) {
    const label = labels[field][l];
    function change(hex: string) {
      update({ ...c, colors: { ...c.colors, [field]: hex } });
    }
    return (
      <div key={field} className={s.colorField}>
        <div>
          {label}
          {reset(field)}
        </div>
        <div className={s.hex}>
          <input
            type="color"
            aria-label={label}
            value={c.colors[field]}
            disabled={protectedMode}
            onChange={e => change(e.target.value.toUpperCase())}
          />
          <Hex label={label} value={c.colors[field]} disabled={protectedMode} change={change} />
        </div>
      </div>
    );
  }
  function row(field: keyof typeof labels, control: ReactNode) {
    return (
      <div className={s.field}>
        <span>{labels[field][l]}</span>
        {control}
        {reset(field)}
      </div>
    );
  }
  function options(
    field: 'density' | 'weight' | 'shadow' | 'font',
    values: string[],
    names: string[]
  ) {
    return row(
      field,
      <select
        aria-label={labels[field][l]}
        value={c[field]}
        onChange={e =>
          update({ ...c, [field]: field === 'weight' ? Number(e.target.value) : e.target.value })
        }
      >
        {values.map((v, i) => (
          <option value={v} key={v}>
            {zh ? names[i] : v[0].toUpperCase() + v.slice(1)}
          </option>
        ))}
      </select>
    );
  }
  function range(field: 'radius' | 'fontSize', min: number, max: number) {
    return row(
      field,
      <div className={s.range}>
        <input
          type="range"
          min={min}
          max={max}
          value={c[field]}
          aria-label={labels[field][l]}
          aria-valuetext={c[field] + 'px'}
          onChange={e => update({ ...c, [field]: Number(e.target.value) })}
        />
        <small>{c[field]}px</small>
      </div>
    );
  }
  return (
    <div className={s.controls}>
      <section>
        <h3>
          <LuPalette />
          {zh ? '配色' : 'Colors'}
        </h3>
        {protectedMode && (
          <p>{zh ? '高对比度模式保留系统配色。' : 'High contrast keeps the built-in colors.'}</p>
        )}
        {colorField('brand')}
        {!protectedMode && (
          <>
            <div className={s.brand} role="group" aria-label={zh ? '常用品牌色' : 'Brand colors'}>
              {[
                '#475569',
                '#3498FF',
                '#435FE8',
                '#7951DF',
                '#D03F87',
                '#DC4235',
                '#EF781B',
                '#179955',
                '#07816C'
              ].map(hex => (
                <button
                  key={hex}
                  style={{ background: hex }}
                  aria-label={hex}
                  title={hex}
                  aria-pressed={c.colors.brand === hex}
                  onClick={() => update({ ...c, colors: { ...c.colors, brand: hex } })}
                >
                  {c.colors.brand === hex && <LuCheck />}
                </button>
              ))}
            </div>
            <div className={s.scale} dir="ltr">
              {createScale(c.colors.brand).map(item => (
                <span
                  key={item.level}
                  style={{ background: item.hex }}
                  title={item.level + ' · ' + item.hex}
                />
              ))}
            </div>
          </>
        )}
        <div className={s.semantic}>
          {(['success', 'info', 'warning', 'error'] as const).map(colorField)}
        </div>
      </section>
      <section>
        <h3>
          <LuSlidersHorizontal />
          {zh ? '外观' : 'Appearance'}
        </h3>
        {range('radius', 0, 16)}
        {options('density', ['compact', 'default', 'comfortable'], ['紧凑', '标准', '宽松'])}
        {options('shadow', ['none', 'subtle', 'default', 'strong'], ['无', '轻微', '标准', '强烈'])}
      </section>
      <section>
        <h3>
          <LuType />
          {zh ? '排版' : 'Typography'}
        </h3>
        {options('font', ['system', 'sans', 'serif', 'mono'], ['系统', '无衬线', '衬线', '等宽'])}
        {range('fontSize', 12, 18)}
        {options('weight', ['400', '500', '600'], ['400', '500', '600'])}
      </section>
    </div>
  );
}
