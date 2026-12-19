import React from 'react';
import Page from '@/components/layout/Page';
import Link from '@/components/Link';
import { LuArrowRight, LuLayoutGrid } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

function Start() {
  const {
    locales: { common }
  } = useApp();
  return (
    <div className={styles.start}>
      <div>
        <strong>React Suite</strong>
        <Link href="/guide/usage">
          {common.usage} <LuArrowRight />
        </Link>
        <Link href="/components/overview">
          <LuLayoutGrid /> {common.components}
        </Link>
      </div>
    </div>
  );
}

export default function Introduction() {
  return <Page inDocsComponents={{ 'start-links': Start }} />;
}
