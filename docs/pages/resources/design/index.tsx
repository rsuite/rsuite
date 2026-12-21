import { LuArrowUpRight } from 'react-icons/lu';
import { ResourcesFigma, ResourcesSketch } from '@/components/icons';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import ArtboardBrowser from '@/components/resources/design/ArtboardBrowser';
import DesignArt from '@/components/resources/design/DesignArt';
import styles from './index.module.scss';

function DesignLibrary() {
  const zh = useApp().language === 'zh';
  return (
    <>
      <div className={styles.links}>
        <a
          href="https://www.figma.com/community/file/994524751550165025"
          target="_blank"
          rel="noreferrer"
        >
          <ResourcesFigma aria-hidden />
          {zh ? 'Figma 组件库' : 'Figma library'} <LuArrowUpRight aria-hidden />
        </a>
        <a
          href="https://1drv.ms/u/s!AtZRl-M-NXJTgt957t5P7UOe8jH7Yw?e=ar7ppY"
          target="_blank"
          rel="noreferrer"
        >
          <ResourcesSketch aria-hidden />
          {zh ? 'Sketch 组件包' : 'Sketch symbols'} <LuArrowUpRight aria-hidden />
        </a>
      </div>
      <div className={styles.art}>
        <DesignArt />
      </div>
      <ArtboardBrowser />
      <div id="ad-view" />
    </>
  );
}

const components = { 'design-library': DesignLibrary };

export default function DesignPage() {
  return <Page hidePageNav inDocsComponents={components} />;
}
