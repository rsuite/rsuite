import React, { useState } from 'react';
import useClipboard from '@/hooks/useClipboard';
import Logo from '@/components/Logo';
import ComponentParts from './ComponentParts';
import { LuArrowRight, LuCheck, LuCopy } from 'react-icons/lu';
import { FaGithub, FaNpm } from 'react-icons/fa';
import { SiGitee } from 'react-icons/si';
import { useApp } from '@/hooks/useApp';
import Link from '@/components/Link';
import styles from './CTASection.module.scss';

export default function CTASection() {
  const {
    locales: { home }
  } = useApp();

  const [manager, setManager] = useState('npm');
  const [last, setLast] = useState('');
  const { copied, copyToClipboard } = useClipboard();
  const command = manager + (manager === 'npm' ? ' install' : ' add') + ' rsuite';
  const done = copied && last === command;
  return (
    <section className={styles.section} id="cta">
      <ComponentParts />
      <div className={styles.mark} aria-hidden="true">
        <Logo width={44} height={51} />
      </div>
      <h2>{home.ctaTitle}</h2>
      <div className={styles.install} dir="ltr">
        <div className={styles.managers}>
          {['npm', 'pnpm', 'yarn', 'bun'].map(value => (
            <button
              type="button"
              className={styles.manager}
              key={value}
              aria-pressed={value === manager}
              onClick={() => setManager(value)}
            >
              {value}
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          <button
            className={styles.command}
            type="button"
            aria-label={done ? home.themeCopied : home.copyInstall}
            onClick={() => {
              setLast(command);
              copyToClipboard(command);
            }}
          >
            <span>$</span>
            {command}
            <span role="status">{done ? <LuCheck /> : <LuCopy />}</span>
          </button>
          <Link className={styles.start} href="/guide/introduction">
            {home.getStarted} <LuArrowRight />
          </Link>
        </div>
      </div>
      <div className={styles.links}>
        <a href="https://github.com/rsuite/rsuite" target="_blank" rel="noreferrer">
          <FaGithub size={19} /> GitHub
        </a>
        <a href="https://www.npmjs.com/package/rsuite" target="_blank" rel="noreferrer">
          <FaNpm size={28} /> v{process.env.VERSION}
        </a>
        <a href="https://gitee.com/rsuite/rsuite" target="_blank" rel="noreferrer">
          <SiGitee size={18} /> Gitee
        </a>
      </div>
    </section>
  );
}
