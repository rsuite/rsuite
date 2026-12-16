import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { CommandPalette, Button } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['CommandPalette']} />
};

export default function Page() {
  return (
    <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ CommandPalette, Button }} />
  );
}
