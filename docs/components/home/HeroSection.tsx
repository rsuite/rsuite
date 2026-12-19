import React from 'react';
import { Button } from 'rsuite';
import { LuArrowRight, LuCheck, LuChevronRight, LuCopy, LuLayoutGrid } from 'react-icons/lu';
import Link from '@/components/Link';
import { useApp } from '@/hooks/useApp';
import useClipboard from '@/hooks/useClipboard';
import ComponentDeck from './ComponentDeck';
import styles from './HeroSection.module.scss';

const install = 'npm install rsuite';

export default function HeroSection() {
  const {
    locales: { common, home }
  } = useApp();
  const { copied, copyToClipboard } = useClipboard();

  return (
    <section className={styles.hero} id="hero">
      <div className={styles.layout}>
        <div className={styles.intro}>
          <a
            className={styles.release}
            href="https://github.com/rsuite/rsuite/releases"
            target="_blank"
            rel="noreferrer"
          >
            <span>React Suite v{process.env.VERSION}</span>
            {home.releaseNotes} <LuChevronRight aria-hidden />
          </a>
          <h1>
            {home.heroTitle} <span>{home.heroEmphasis}</span>
          </h1>
          <p>{home.heroSubtitle}</p>
          <div className={styles.actions}>
            <Button
              size="lg"
              appearance="primary"
              as={Link}
              href="/guide/introduction"
              endIcon={<LuArrowRight />}
            >
              {home.getStarted}
            </Button>
            <Button size="lg" as={Link} href="/components/overview" startIcon={<LuLayoutGrid />}>
              {common.components}
            </Button>
          </div>
          <button
            className={styles.install}
            aria-label={copied ? home.themeCopied : home.copyInstall}
            onClick={() => copyToClipboard(install)}
            dir="ltr"
          >
            <span>$</span> {install}
            {copied ? <LuCheck /> : <LuCopy />}
            <span role="status">{copied && home.themeCopied}</span>
          </button>
        </div>
        <ComponentDeck />
      </div>
    </section>
  );
}
