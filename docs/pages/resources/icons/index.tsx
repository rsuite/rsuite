import IconList from '@/components/resources/icons/IconList';
import DefaultPage from '@/components/layout/Page';

const components = { 'icon-library': IconList };

export default function Page() {
  return <DefaultPage hidePageNav inDocsComponents={components} />;
}
