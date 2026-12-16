import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { useClipboard, Button } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['useClipboard']} hasCssComponents={[]} />
};

export default function Page() {
  return (
    <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ useClipboard, Button }} />
  );
}
