import React from 'react';
import Page from '@/components/layout/Page';
import SectionOverview from '@/components/layout/SectionOverview';

export default function GuideOverview() {
  return <Page inDocsComponents={{ 'section-overview': () => <SectionOverview sectionId="guide" /> }} />;
}
