import { LuArrowUp, LuScale } from 'react-icons/lu';
import Link from '@/components/Link';
import { chartsUrl } from '@/utils/charts';
import Logo from '@/components/Logo';
import { useApp } from '@/hooks/useApp';
import styles from './PageFooter.module.scss';

const repo = 'https://github.com/rsuite/rsuite';

export const PageFooter = () => {
  const {
    locales: { common, home, footer }
  } = useApp();

  const groups = [
    {
      title: home.docs,
      links: [
        { href: '/guide/usage', label: home.ecosystemQuickStart },
        { href: '/components/overview', label: common.components },
        { href: '/resources/design', label: home.ecosystemDesignResources },
        { href: '/guide/mcp-server', label: home.ecosystemMcpServer }
      ]
    },
    {
      title: footer.ecosystem,
      links: [
        { href: chartsUrl, label: 'React Suite Charts' },
        { href: 'https://table.rsuitejs.com/', label: 'React Suite Table' },
        { href: '/resources/icons', label: 'React Suite Icons' },
        { href: 'https://github.com/rsuite/schema-typed', label: 'Schema Typed' },
        { href: '/resources/templates', label: footer.starters }
      ]
    },
    {
      title: common.about,
      links: [
        { href: repo + '/releases', label: footer.releases },
        { href: repo + '/graphs/contributors', label: footer.contributors },
        { href: 'https://opencollective.com/rsuite', label: 'Open Collective' },
        { href: 'https://deepwiki.com/rsuite/rsuite', label: 'DeepWiki' }
      ]
    },
    {
      title: common.community,
      links: [
        { href: repo, label: 'GitHub' },
        { href: 'https://discord.gg/R8mnjwh', label: 'Discord' },
        { href: 'https://x.com/reactsuite', label: 'X (Twitter)' },
        { href: 'https://medium.com/rsuite', label: 'Medium' }
      ]
    },
    {
      title: common.help,
      links: [
        { href: repo + '/issues?q=is%3Aissue%20label%3AFAQ', label: footer.faq },
        { href: repo + '/discussions', label: footer.discussions },
        { href: repo + '/issues/new?template=bug-report.yml', label: footer.reportBug },
        { href: repo + '/issues/new?template=2.feature_request.md', label: footer.requestFeature }
      ]
    }
  ];

  return (
    <footer id="footer" className={styles.footer}>
      <div className={styles.grid}>
        <div className={styles.identity}>
          <Link href="/" className={styles.brand}>
            <span className={styles.mark} aria-hidden="true">
              <Logo width={27} height={31} />
            </span>
            React Suite
          </Link>
          <p>{common.bio}</p>
          <a
            className={styles.license}
            href={repo + '/blob/main/LICENSE'}
            target="_blank"
            rel="noopener noreferrer"
          >
            <LuScale aria-hidden /> {footer.license}
          </a>
        </div>
        {groups.map(({ title, links }) => (
          <div className={styles.group} key={title}>
            <h2>{title}</h2>
            <ul>
              {links.map(({ href, label }) => (
                <li key={href}>
                  {href.startsWith('/') ? (
                    <Link href={href}>{label}</Link>
                  ) : (
                    <a href={href} target="_blank" rel="noopener noreferrer">
                      {label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className={styles.bottom}>
        <span>{home.ctaFooter}</span>
        <a href="https://www.netlify.com/" target="_blank" rel="noopener noreferrer">
          <img src="/images/netlify-badge-dark.svg" width={134} height={32} alt={footer.hosting} />
        </a>
        <a href="#top">
          {footer.backToTop} <LuArrowUp aria-hidden />
        </a>
      </div>
    </footer>
  );
};
