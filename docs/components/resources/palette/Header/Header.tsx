import { LuContrast, LuFileText, LuLayoutDashboard, LuMoon, LuSun } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './Header.module.scss';

const themes = [
  { name: 'light', key: 'light', Icon: LuSun },
  { name: 'dark', key: 'dark', Icon: LuMoon },
  { name: 'high-contrast', key: 'highContrast', Icon: LuContrast }
] as const;

interface HeaderProps {
  theme: string;
  form: boolean;
  onSelect: (form: boolean) => void;
}

export default function Header({ theme, form, onSelect }: HeaderProps) {
  const {
    language,
    locales: { common },
    onChangeTheme
  } = useApp();
  const zh = language === 'zh';
  return (
    <div className={styles.header}>
      <div className={styles.views} role="group" aria-label={zh ? '预览内容' : 'Preview type'}>
        <button type="button" aria-pressed={!form} onClick={() => onSelect(false)}>
          <LuLayoutDashboard aria-hidden />
          {zh ? '仪表盘' : 'Dashboard'}
        </button>
        <button type="button" aria-pressed={form} onClick={() => onSelect(true)}>
          <LuFileText aria-hidden />
          {zh ? '表单' : 'Form'}
        </button>
      </div>
      <div className={styles.themes} role="group" aria-label={common.theme}>
        {themes.map(({ name, key, Icon }) => (
          <button
            key={name}
            type="button"
            aria-pressed={name === theme}
            aria-label={common[key]}
            title={common[key]}
            onClick={() => onChangeTheme(name)}
          >
            <Icon aria-hidden />
            <span>{common[key]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
