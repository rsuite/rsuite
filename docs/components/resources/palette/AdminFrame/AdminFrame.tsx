import { useState } from 'react';
import type { CSSProperties } from 'react';
import { useApp } from '@/hooks/useApp';
import type { getPalette } from '@/utils/palette';
import Header from '../Header';
import Dashboard from './Dashboard';
import ProjectForm from './ProjectForm';
import styles from './AdminFrame.module.scss';

interface PreviewProps {
  palette: ReturnType<typeof getPalette>;
  theme: string;
}

export default function AdminFrame({ palette, theme }: PreviewProps) {
  const { language, styleLoaded } = useApp();
  const [form, setForm] = useState(false);
  const variables = Object.fromEntries(palette.map(({ cssVar, hex }) => [cssVar, hex]));

  return (
    <section
      className={styles.preview}
      aria-label={language === 'zh' ? '实时预览' : 'Live preview'}
    >
      <Header theme={theme} form={form} onSelect={setForm} />
      <div
        className={styles.frame}
        id="palette-preview"
        data-theme={theme}
        style={variables as CSSProperties}
      >
        <div hidden={form}>
          <Dashboard />
        </div>
        <div hidden={!form}>{styleLoaded && <ProjectForm />}</div>
      </div>
    </section>
  );
}
