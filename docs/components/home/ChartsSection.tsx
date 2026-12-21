import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { LuAreaChart, LuArrowUpRight, LuBarChart3, LuLineChart, LuPieChart } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import { chartsUrl } from '@/utils/charts';
import styles from './ChartsSection.module.scss';

const BookingChart = dynamic(() => import('./BookingChart'), { ssr: false });
const views = [
  { type: 'line', Icon: LuLineChart },
  { type: 'bar', Icon: LuBarChart3 },
  { type: 'area', Icon: LuAreaChart },
  { type: 'pie', Icon: LuPieChart }
] as const;

export default function ChartsSection() {
  const {
    locales: { home }
  } = useApp();
  const [view, setView] = useState(2);
  const [ready, setReady] = useState(false);
  const section = useRef<HTMLElement>(null);
  const { type } = views[view];

  useEffect(() => {
    if (!window.IntersectionObserver) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px' }
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section className={styles.section} ref={section} id="charts" aria-labelledby="charts-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <span className={styles.packageName}>@rsuite/charts</span>
          <h2 id="charts-title">{home.chartsTitle}</h2>
          <p>{home.chartsDescription}</p>
          <div className={styles.actions}>
            <a className={styles.more} href={chartsUrl} target="_blank" rel="noreferrer">
              {home.chartsExplore}
              <LuArrowUpRight aria-hidden />
            </a>
            <a
              className={styles.more}
              href={chartsUrl + type + '-chart/'}
              target="_blank"
              rel="noreferrer"
            >
              {home.chartsExamples}
              <LuArrowUpRight aria-hidden />
            </a>
          </div>
        </div>
        <div className={styles.panel}>
          <div className={styles.heading}>
            <h3>{home.chartsBookings}</h3>
            <div role="group" aria-label={home.chartsChoose} className={styles.switcher}>
              {views.map(({ Icon, type }, index) => (
                <button
                  type="button"
                  key={type}
                  aria-pressed={index === view}
                  onClick={() => setView(index)}
                >
                  <Icon aria-hidden />
                  {home.chartsTypes[index]}
                </button>
              ))}
            </div>
          </div>
          <div className={styles.preview} dir="ltr">
            {ready && <BookingChart type={type} />}
          </div>
        </div>
      </div>
    </section>
  );
}
