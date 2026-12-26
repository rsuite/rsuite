import { useState } from 'react';
import { LuDownload, LuFileCode } from 'react-icons/lu';
import { themeFiles, type ThemeConfig } from './model';
import HighlightedCode from '@/components/CodeView/HighlightedCode';
import CopyButton from '../CopyButton';
import s from '../Tools.module.scss';
import styles from './Builder.module.scss';

const formats = {
  css: ['Theme variables', '主题变量'],
  tsx: ['React provider', 'React 配置'],
  scss: ['Sass mixin', 'Sass 混入'],
  json: ['Editable settings', '编辑器配置']
};
export default function Export({ config, zh }: { config: ThemeConfig; zh: boolean }) {
  const files = themeFiles(config);
  const [format, select] = useState<keyof typeof files>('css');
  const name = 'theme.' + format;
  const value = files[format];
  return (
    <section className={styles.exports} id="theme-export" tabIndex={-1}>
      <div>
        <h2>{zh ? '导出主题' : 'Export theme'}</h2>
        <p>
          {zh
            ? '将 theme.css 和 theme.tsx 放在同一目录，用 AppTheme 包裹应用，让颜色模式和组件密度生效。'
            : 'Save theme.css and theme.tsx together. Wrap your app in AppTheme to apply the color mode and component density.'}
        </p>
        <div className={styles.formats}>
          {(Object.keys(formats) as (keyof typeof formats)[]).map(f => (
            <button
              key={f}
              aria-label={f.toUpperCase()}
              aria-pressed={f === format}
              onClick={() => select(f)}
            >
              <span>{f.toUpperCase()}</span> <small>{formats[f][zh ? 1 : 0]}</small>
            </button>
          ))}
        </div>
        <p>
          {zh
            ? '使用 Sass 时，可将 theme.scss 编译为 theme.css。保留 JSON 文件，稍后可导入继续编辑。'
            : 'If you use Sass, compile theme.scss to theme.css. Keep the JSON file to import and edit your theme later.'}
        </p>
      </div>
      <div className={styles.file}>
        <div className={styles.fileBar}>
          <span>
            <LuFileCode />
            {name}
          </span>
          <CopyButton label={zh ? '复制文件' : 'Copy file'} className={s.action} value={value}>
            {zh ? '复制' : 'Copy'}
          </CopyButton>
          <a
            download={name}
            className={s.primary}
            href={'data:text/plain;charset=utf-8,' + encodeURIComponent(value)}
          >
            <LuDownload />
            {zh ? '下载' : 'Download'}
          </a>
        </div>
        <div className={s.source} dir="ltr">
          <HighlightedCode code={value} language={format === 'scss' ? 'css' : format} />
        </div>
      </div>
    </section>
  );
}
