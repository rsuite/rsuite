/* eslint-disable @typescript-eslint/no-require-imports */
import React, { useEffect } from 'react';
import InPractice from '@/components/resources/blocks/InPractice';
import Head from './Head';
import Frame from './Frame';
import components from '@/component.config.json';
import scrollIntoView from '@/utils/scrollIntoView';
import CustomCodeView, { CustomCodeViewProps } from '@/components/CodeView';
import InstallGuide from '@/components/InstallGuide';
import { useRouter } from 'next/router';
import { HTMLRenderer } from '@/components/CodeView/HTMLRenderer';
import { useApp } from '@/hooks/useApp';
import { getTitle, getDescription } from '@/utils/parseHTML';
import { installCarbon, installBadges } from '@/components/scripts';
import type { MenuItem } from '@/hooks/usePages';
import {
  AccessibilityIllustration,
  CompositionIllustration,
  PerformanceIllustration,
  RtlIllustration,
  ThemeIllustration
} from './DocIllustration';

const defaultInDocsComponents = {
  'install-guide': InstallGuide,
  'composition-illustration': CompositionIllustration,
  'accessibility-illustration': AccessibilityIllustration,
  'performance-illustration': PerformanceIllustration,
  'rtl-illustration': RtlIllustration,
  'theme-illustration': ThemeIllustration
};

export interface PageContentProps extends CustomCodeViewProps {
  id?: string;
  category?: string;
  examples?: string[];
  tabExamples?: any[];
  children?: React.ReactNode;
  hidePageNav?: boolean;
  submenu?: boolean;
  inDocsComponents?: Record<string, React.ComponentType>;
}

const PageContent = (props: PageContentProps) => {
  const { pathname, query } = useRouter();
  const {
    category = pathname.split('/')[1],
    dependencies,
    children,
    hidePageNav,
    sandboxFiles,
    sandboxDependencies,
    inDocsComponents = defaultInDocsComponents
  } = props;

  const { localePath } = useApp();
  const id = pathname.split('/')[2];
  const component: MenuItem =
    category === 'components'
      ? components
          .flatMap<MenuItem>(group => group.children || [])
          .find(item => item.id === id || item.name === id)
      : undefined;

  const context = require(`../../pages${pathname}${localePath}/index.md`).default;
  const title = getTitle(context);
  const description = getDescription(context);

  // Generate breadcrumbs for component pages
  const breadcrumbs = component
    ? [
        { name: 'Home', url: 'https://rsuitejs.com' },
        { name: 'Components', url: 'https://rsuitejs.com/components/overview' },
        { name: component.name }
      ]
    : undefined;

  const pageHead = <Head title={title} description={description} breadcrumbs={breadcrumbs} />;

  const designHash = component?.designHash;
  const fragments = context.split(/<!--{(\S+)}-->/);

  const includes = fragments.map(item => item.match(/^include:`([^`]+)`(?:\|(\d+)\|)?/));
  const firstDemo = includes.findIndex(Boolean);
  const practice = component && <InPractice page={id} />;

  const standalone =
    typeof query.demo === 'string' && includes.find(match => match?.[1] === query.demo);
  useEffect(() => {
    if (standalone) return;
    scrollIntoView();
    installCarbon();

    installBadges({ minVersion: component?.minVersion, componentName: component?.name });
  }, [standalone]);

  if (standalone) {
    return (
      <main className="rcv-container rcv-standalone">
        {pageHead}
        <CustomCodeView
          standalone
          part={Number(query.part || 0)}
          source={require(`../../pages${pathname}/fragments/${standalone[1]}`)}
          dependencies={dependencies}
        />
      </main>
    );
  }

  return (
    <Frame submenu={props.submenu} designHash={designHash} hidePageNav={hidePageNav}>
      {pageHead}

      {fragments.map((item, index) => {
        const result = includes[index];

        // Import sample code
        const fileName = result?.[1];
        const height = result?.[2];

        if (fileName) {
          const path =
            'https://github.com/rsuite/rsuite/tree/master/docs/pages' +
            `${pathname}/fragments/${fileName}`;

          return (
            <React.Fragment key={index}>
              <CustomCodeView
                sandboxFiles={sandboxFiles}
                sandboxDependencies={sandboxDependencies}
                height={height ? parseInt(height) : undefined}
                source={require(`../../pages${pathname}/fragments/${fileName}`)}
                dependencies={dependencies}
                path={path}
                example={fileName}
              />
              {index === firstDemo && practice}
            </React.Fragment>
          );
        }

        // Import markdown documents
        const markdownFile = item.match(/include:\((\S+)\)/)?.[1];

        if (markdownFile) {
          return (
            <HTMLRenderer key={index}>
              {require(`../../pages/${markdownFile}`)?.default}
            </HTMLRenderer>
          );
        }

        // Render component
        const componentKey = item.match(/include:<([A-Za-z-]+)>/)?.[1];

        if (componentKey) {
          const Component = inDocsComponents[componentKey];

          if (Component) {
            return <Component key={index} />;
          }
        }

        return <HTMLRenderer key={index}>{item}</HTMLRenderer>;
      })}

      {firstDemo === -1 && practice}
      {children}
    </Frame>
  );
};

export default PageContent;
