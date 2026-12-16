import DefaultPage from '@/components/layout/Page';
import ImportGuide from '@/components/ImportGuide';
import { ColorPicker } from 'rsuite';

const inDocsComponents = {
  'import-guide': () => <ImportGuide components={['ColorPicker']} />
};

export default function Page() {
  return <DefaultPage inDocsComponents={inDocsComponents} dependencies={{ ColorPicker }} />;
}
