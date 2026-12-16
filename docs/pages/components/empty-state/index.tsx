import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { EmptyState, Button } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['EmptyState']} />
};

export default function Page() {
  return <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ EmptyState, Button }} />;
}
