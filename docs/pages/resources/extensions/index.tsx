import React from 'react';
import Page from '@/components/layout/Page';
import { useApp } from '@/hooks/useApp';
import GitHubIcon from '@rsuite/icons/legacy/Github';
import styles from '@/components/resources/ResourceCards.module.scss';

interface CardProps {
  name: string;
  description?: React.ReactNode;
  imgUrl: string;
  sourceUrl: string;
  href: string;
  children?: React.ReactNode;
}

const Card = (props: CardProps) => {
  const { name, description, children, imgUrl, href, sourceUrl } = props;

  return (
    <article className={styles.card}>
      <div>
        <a href={href} target="_blank" rel="noreferrer">
          <img className={styles.media} src={imgUrl} height={150} alt="" loading="lazy" />
        </a>
      </div>
      <div className={styles.content}>
        <div className={styles.links}>
          <a href={sourceUrl} target="_blank" rel="noreferrer">
            {name}
          </a>
          <a href={sourceUrl} target="_blank" rel="noreferrer" aria-label={`GitHub source for ${name}`}>
            <GitHubIcon />
          </a>
        </div>
        <p>{children || description}</p>
        <a href={`https://www.npmjs.com/package/${name}`} target="_blank" rel="noreferrer">
          View package ↗
        </a>
      </div>
    </article>
  );
};

export default function Index() {
  const { locales } = useApp();

  const resources = [
    {
      name: '@rsuite/charts',

      sourceUrl: 'https://github.com/rsuite/charts',
      imgUrl: '/images/extensions/rsuite-charts.png',
      href: 'https://charts.rsuitejs.com/'
    },
    {
      name: '@rsuite/schema-form',

      sourceUrl: 'https://github.com/rsuite/schema-form',
      imgUrl: '/images/extensions/schema-form.png',
      href: 'https://rsuite.github.io/schema-form/'
    },
    {
      name: '@rsuite/responsive-nav',

      sourceUrl: 'https://github.com/rsuite/responsive-nav',
      imgUrl: '/images/extensions/responsive-nav.png',
      href: 'https://rsuite.github.io/responsive-nav/'
    },
    {
      name: '@rsuite/react-frame',

      sourceUrl: 'https://github.com/rsuite/react-frame',
      imgUrl: '/images/extensions/rsuite-frame.png',
      href: 'https://rsuite.github.io/react-frame/'
    },
    {
      name: '@rsuite/multi-date-picker',

      sourceUrl: 'https://github.com/rsuite/multi-date-picker',
      imgUrl: '/images/extensions/multi-date-picker.png',
      href: 'https://rsuite.github.io/multi-date-picker'
    },
    {
      name: '@rsuite/document-nav',

      sourceUrl: 'https://github.com/rsuite/document-nav',
      imgUrl: '/images/extensions/document-nav.png',
      href: 'https://rsuite.github.io/document-nav/'
    },
    {
      name: '@rsuite/timezone-picker',

      sourceUrl: 'https://github.com/rsuite/timezone-picker',
      imgUrl: '/images/extensions/timezone-picker.png',
      href: 'https://rsuite.github.io/timezone-picker/assets/'
    },
    {
      name: 'rsuite-color-picker',
      description: (
        <a href="https://github.com/cXiaof" target="_blank" rel="noreferrer">
          @cXiaof
        </a>
      ),
      sourceUrl: 'https://github.com/cXiaof/rsuite-color-picker',
      imgUrl: '/images/extensions/rsuite-color-picker.png',
      href: 'https://cxiaof.github.io/rsuite-color-picker/assets/'
    },
    {
      name: '@rsuite/formik',
      sourceUrl: 'https://github.com/rsuite/formik',
      imgUrl: '/images/extensions/rsuite-formik.png',
      href: 'https://github.com/rsuite/formik#rsuiteformik'
    }
  ];

  return (
    <Page hidePageNav>
      <div className={styles.grid}>
        {resources.map((item, index) => {
          return <Card {...item} key={index}>{locales.extensions[item.name]}</Card>;
        })}
      </div>
    </Page>
  );
}
