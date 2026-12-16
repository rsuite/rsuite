import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { useLocaleSearch, Input } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['useLocaleSearch']} hasCssComponents={[]} />
};

export default function Page() {
  return (
    <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ useLocaleSearch, Input }} />
  );
}
