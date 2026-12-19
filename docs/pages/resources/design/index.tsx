import React from 'react';
import Page from '@/components/layout/Page';
import { ResourcesDesign, ResourcesFigma, ResourcesSketch } from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import styles from '@/components/resources/ResourceCards.module.scss';

interface CardProps {
  header: React.ReactNode;
  description: React.ReactNode;
  icon: React.ReactNode;
  href: string;
}

const Card = (props: CardProps) => {
  const { header, description, icon, href } = props;

  return (
    <a className={styles.card} href={href} target="_blank" rel="noreferrer">
      <div className={styles.visual}>{icon}</div>
      <div className={styles.content}>
        <strong>{header}</strong>
        <p>{description}</p>
        <span>Open resource ↗</span>
      </div>
    </a>
  );
};

export default function Index() {
  const { locales } = useApp();

  const resources = [
    {
      header: locales.resourcesDesign.defaultHeader,
      description: locales.resourcesDesign.defaultDescription,
      icon: <ResourcesDesign style={{ fontSize: 100, fill: '#fff' }} />,
      href: '/design/default/'
    },
    {
      header: locales.resourcesDesign.darkHeader,
      description: locales.resourcesDesign.darkDescription,
      icon: <ResourcesDesign style={{ fontSize: 100, fill: '#aaa' }} />,
      href: '/design/dark/'
    },
    {
      header: locales.resourcesDesign.figmaHeader,
      description: locales.resourcesDesign.figmaDescription,
      icon: <ResourcesFigma style={{ fontSize: 100 }} />,
      href: 'https://www.figma.com/community/file/994524751550165025'
    },
    {
      header: locales.resourcesDesign.sketchHeader,
      description: locales.resourcesDesign.sketchDescription,
      icon: <ResourcesSketch style={{ fontSize: 100 }} />,
      href: 'https://1drv.ms/u/s!AtZRl-M-NXJTgt957t5P7UOe8jH7Yw?e=ar7ppY'
    }
  ];

  return (
    <Page hidePageNav>
      <div className={styles.grid}>
        {resources.map((item, index) => {
          return <Card {...item} key={index} />;
        })}
      </div>
    </Page>
  );
}
