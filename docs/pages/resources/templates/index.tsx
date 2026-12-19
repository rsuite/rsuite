import Page from '@/components/layout/Page';
import GitHubIcon from '@rsuite/icons/legacy/Github';
import { LuArrowUpRight } from 'react-icons/lu';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

interface CardProps {
  name: string;
  imgUrl: string;
  viewUrl: string;
  sourceUrl: string;
}

const Card = (props: CardProps) => {
  const { viewUrl, sourceUrl, imgUrl, name } = props;

  const {
    locales: { docs }
  } = useApp();
  return (
    <div className={styles.card}>
      <a href={viewUrl} target="_blank" rel="noreferrer">
        <img src={imgUrl} alt="" />
        <strong>{name}</strong>
        <span>
          {docs.viewTemplate} <LuArrowUpRight />
        </span>
      </a>
      <a href={sourceUrl} target="_blank" rel="noreferrer">
        <GitHubIcon /> {docs.sourceCode}
      </a>
    </div>
  );
};

const resources = [
  {
    name: 'Admin Template',
    imgUrl: '/images/templates/admin-template-1.png',
    viewUrl: 'https://stackblitz.com/github/rsuite/rsuite-admin-template',
    sourceUrl: 'https://github.com/rsuite/rsuite-admin-template'
  },
  {
    name: 'PMP Template',
    imgUrl: '/images/templates/project-management-template.png',
    viewUrl: 'https://stackblitz.com/github/rsuite/rsuite-project-template',
    sourceUrl: 'https://github.com/rsuite/rsuite-project-template'
  }
];

export default function Index() {
  return (
    <Page hidePageNav>
      <div className={styles.grid}>
        {resources.map(item => (
          <Card key={item.name} {...item} />
        ))}
      </div>
    </Page>
  );
}
