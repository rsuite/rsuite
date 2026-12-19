import React from 'react';
import Page from '@/components/layout/Page';
import SectionOverview from '@/components/layout/SectionOverview';

export default function ResourcesOverview() {
  return <Page inDocsComponents={{ 'section-overview': () => <SectionOverview sectionId="resources" /> }} />;
}
