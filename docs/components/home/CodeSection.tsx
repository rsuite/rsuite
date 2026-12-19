import React, { useState, useRef, useEffect } from 'react';
import {
  LuMonitor,
  LuSmartphone,
  LuTablet,
  LuArrowUpRight,
  LuCode,
  LuDownload,
  LuMaximize2
} from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import Link from '@/components/Link';
import styles from './CodeSection.module.scss';

const sourceUrl = '/api/sourcecode?componentName=frame&example=insights';

const Source = React.memo(function Source({ source }: { source: string }) {
  return (
    <>
      {source
        .split(
          /(\/\/[^\n]*|'[^'\n]*'|"[^"\n]*"|\b(?:import|export|default|from|function|return|const|let|if|else|true|false|null)\b)/g
        )
        .map((token, i) =>
          i % 2 ? (
            <span
              key={i}
              data-token={token[0] === '/' ? 'comment' : /^['"]/.test(token) ? 'string' : 'keyword'}
            >
              {token}
            </span>
          ) : (
            token
          )
        )}
    </>
  );
});

export default function CodeSection() {
  const {
    locales: { home, common },
    language,
    theme: [theme]
  } = useApp();
  const url = (language === 'zh' ? '/zh' : '') + '/components/frame/examples/?example=insights';
  const devices = [
    { size: 390, icon: LuSmartphone, label: common.mobile },
    { size: 768, icon: LuTablet, label: common.tablet },
    { size: 1120, icon: LuMonitor, label: common.desktop }
  ];
  const track = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);
  const [room, setRoom] = useState(1120);
  const [code, setCode] = useState(false);
  const [source, setSource] = useState<string>();
  const [error, setError] = useState(false);
  const size = width ?? (room < 580 ? 390 : room < 950 ? 768 : 1120);
  const scale = Math.min(1, room / size);

  useEffect(() => {
    const node = track.current;
    const resize = () => setRoom(node.clientWidth || 1120);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!code || source) return;
    const controller = new AbortController();
    setError(false);
    fetch(sourceUrl, { signal: controller.signal })
      .then(res => res.json())
      .then(data => {
        if (!data.sourceCode) throw new Error();
        setSource(data.sourceCode);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [code, source]);

  return (
    <section className={styles.section} id="code">
      <div className={styles.inner}>
        <div className={styles.heading}>
          <div>
            <h2>{home.codeTitle}</h2>
            <p>{home.codeSubtitle}</p>
          </div>
          <Link className={styles.more} href="/components/frame">
            {home.codeDevicePreview} <LuArrowUpRight />
          </Link>
        </div>
        <div className={styles.bar}>
          <div className={styles.devices}>
            {devices.map(({ size: target, icon: Icon, label }) => (
              <button
                type="button"
                key={target}
                aria-label={label}
                title={label}
                aria-pressed={!code && size === target}
                onClick={() => {
                  setWidth(target);
                  setCode(false);
                }}
              >
                <Icon />
                <span>{label}</span>
              </button>
            ))}
          </div>
          {code ? (
            <span className={styles.filename} dir="ltr">
              insights.tsx
            </span>
          ) : (
            <div dir="ltr" className={styles.ruler}>
              <input
                aria-label={home.width}
                type="range"
                min="320"
                max="1120"
                value={size}
                onChange={e => setWidth(Number(e.target.value))}
              />
              <output>{size} px</output>
            </div>
          )}
          <button
            type="button"
            aria-pressed={code}
            onClick={() => setCode(!code)}
            aria-label={common.code}
          >
            <LuCode />
            <span>{common.code}</span>
          </button>
          {code && source ? (
            <a
              href={'data:text/plain;charset=utf-8,' + encodeURIComponent(source)}
              download="insights.tsx"
              aria-label={home.download}
              title={home.download}
            >
              <LuDownload />
            </a>
          ) : (
            <a
              title={common.openInNewTab}
              href={url}
              target="_blank"
              rel="noreferrer"
              aria-label={common.openInNewTab}
            >
              <LuMaximize2 />
            </a>
          )}
        </div>
        <div className={styles.runway} ref={track}>
          {code && (
            <pre className={styles.source} dir="ltr">
              {error ? (
                <Link href="/components/frame">{home.codeDevicePreview}</Link>
              ) : source ? (
                <Source source={source} />
              ) : (
                '…'
              )}
            </pre>
          )}
          <div hidden={code}>
            <div
              className={styles.frame}
              style={{ width: size * scale, height: Math.ceil(432 * scale) }}
            >
              <iframe
                key={theme}
                title={home.codeTitle}
                src={url}
                loading="lazy"
                width={size}
                height="432"
                style={{ transform: 'scale(' + scale + ')' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
