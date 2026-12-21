import { useApp } from '@/hooks/useApp';
import Logo from './Logo';
import styles from './GlobalLoader.module.scss';

export default function GlobalLoader() {
  const { language } = useApp();

  return (
    <div
      className={styles.loader}
      role="status"
      aria-label={language === 'zh' ? '正在加载 React Suite' : 'Loading React Suite'}
    >
      <Logo width={48} height={55.2} traceClassName={styles.trace} />
    </div>
  );
}
