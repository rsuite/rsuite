import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { Splitter, Button } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['Splitter']} />
};

export default function Page() {
  return <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ Splitter, Button }} />;
}
