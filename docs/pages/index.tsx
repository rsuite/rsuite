import Head from '@/components/layout/Head';
import { PageFooter } from '@/components/layout/PageFooter';
import MainNav from '@/components/layout/MainNav';
import HeroSection from '@/components/home/HeroSection';
import FeaturesSection from '@/components/home/FeaturesSection';
import CodeSection from '@/components/home/CodeSection';
import ThemeSection from '@/components/home/ThemeSection';
import ChartsSection from '@/components/home/ChartsSection';
import EcosystemSection from '@/components/home/EcosystemSection';
import CTASection from '@/components/home/CTASection';
import { useApp } from '@/hooks/useApp';
import styles from './index.module.scss';

export default function HomePage() {
  const { locales } = useApp();

  return (
    <>
      <Head title={locales.common.homeTitle} description={locales.common.homeDescription} />
      <div className={styles.home}>
        <MainNav />
        <main>
          <HeroSection />
          <FeaturesSection />
          <ThemeSection />
          <CodeSection />
          <ChartsSection />
          <EcosystemSection />
          <CTASection />
        </main>
        <PageFooter />
      </div>
    </>
  );
}
