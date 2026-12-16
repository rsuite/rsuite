import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { useAsyncSearch, Input, Button } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['useAsyncSearch']} hasCssComponents={[]} />
};

export default function Page() {
  return (
    <DefaultPage
      inDocsComponents={inDocsComponents}
      dependencies={{ useAsyncSearch, Input, Button }}
    />
  );
}
