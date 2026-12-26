import React, { useCallback, useMemo, useState, useRef } from 'react';
import {
  CodeEditor,
  CodeIcon,
  ErrorBoundary,
  parseHTML,
  useCodeExecution
} from '@react-code-view/react';
import classNames from 'classnames';
import canUseDOM from 'dom-lib/canUseDOM';
import toggleClass from 'dom-lib/toggleClass';
import GithubIcon from '@rsuite/icons/legacy/Github';
import Icon from '@rsuite/icons/Icon';
import stackBlitzSDK, { Project } from '@stackblitz/sdk';
import PreviewTools, { PreviewSize } from '../resources/PreviewTools';
import type { Mode } from '../resources/PreviewFrame';
import { ExampleFrame, useExampleEditor } from './ExampleFrame';
import { LuLink } from 'react-icons/lu';
import CopyButton from '../resources/CopyButton';
import Paragraph from './Paragraph';
import HTMLRenderer from './HTMLRenderer';
import CopyCodeButton from './CopyCodeButton';
import CodeSandbox from './CodeSandbox';
import AdCarbonInline from '../AdCarbon/AdCarbonInline';
import { Divider, IconButton, Tooltip, Whisper, Placeholder } from 'rsuite';
import { TransparentIcon, CodesandboxIcon, StackBlitzIcon } from '@/components/icons';
import { useApp } from '@/hooks/useApp';
import { viteHtml, css, dependencies as codeDependencies, createVitePackageJson } from './utils';

export interface CustomCodeViewProps {
  className?: string;
  height?: number;
  dependencies?: any;
  source?: { default: string };
  path?: string;
  example?: string;
  standalone?: boolean;
  part?: number;
  sandboxFiles?: { name: string; content: string; import?: boolean }[];
  sandboxDependencies?: any;
}

const CircleIconButton = React.forwardRef(({ icon, ...rest }: any, ref: React.Ref<any>) => (
  <IconButton
    {...rest}
    ref={ref}
    appearance="subtle"
    circle
    size="sm"
    type="submit"
    icon={<Icon as={icon} />}
  />
));

CircleIconButton.displayName = 'CircleIconButton';

type LiveExampleProps = Omit<CustomCodeViewProps, 'source'> & { source: string };

class ExampleErrorBoundary extends ErrorBoundary {
  componentDidUpdate(previous: React.ComponentProps<typeof ErrorBoundary>) {
    if (this.state.hasError && previous.children !== this.props.children) {
      this.setState({ hasError: false, error: null });
    }
  }
}

function stripImports(code: string) {
  return code.replace(/import [*\w,{} \n]+ from ?[."\x27@/\w-]+;/gi, '');
}

const LiveExample = (props: LiveExampleProps) => {
  const {
    dependencies,
    source,
    height = 100,
    path,
    example,
    standalone,
    part,
    sandboxFiles,
    sandboxDependencies,
    ...rest
  } = props;
  const { locales, theme, language } = useApp();
  const zh = language === 'zh';
  const [override, setMode] = useState<Mode>();
  const mode = override || (theme[0] as Mode);
  const [width, setWidth] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const [revision, reset] = useState(0);
  const href =
    example &&
    location.origin +
      location.pathname +
      '?' +
      new URLSearchParams({ demo: example, part: String(part), mode });
  const [showEditor, setShowEditor] = useState(false);
  const viewRef = useRef<HTMLDivElement>(null);

  const deps = useMemo(() => ({ ...dependencies, Paragraph, Divider }), [dependencies]);
  const {
    code: sourceCode,
    updateCode,
    element,
    error
  } = useCodeExecution(source, {
    dependencies: deps,
    transformOptions: { transforms: ['jsx', 'typescript'] },
    afterCompile: stripImports
  });
  useExampleEditor(standalone, updateCode);
  const code = useMemo(() => {
    const imports = [
      "import React from 'react';",
      "import ReactDOM from 'react-dom';",
      "import './styles.css';"
    ];

    sandboxFiles?.forEach(file => {
      if (file.import) {
        imports.push(`import './${file.name}';`);
      }
    });

    return [...imports, sourceCode].join('\n');
  }, [sandboxFiles, sourceCode]);

  const changeTransparent = useCallback(() => {
    toggleClass(viewRef.current, 'rs-code-transparent');
  }, []);

  const openStackBlitz = useCallback(() => {
    const depsFiles = {};
    const projectDependencies = { ...codeDependencies, ...sandboxDependencies };

    sandboxFiles?.forEach(file => {
      depsFiles[`src/${file.name}`] = file.content;
    });

    const project: Project = {
      title: 'rsuite example',
      description: 'Example from rsuitejs.com',
      template: 'node',
      files: {
        'package.json': createVitePackageJson(projectDependencies),
        'index.html': viteHtml,
        'src/index.jsx': code,
        'src/styles.css': css,
        ...depsFiles
      }
    };

    stackBlitzSDK.openProject(project, {
      openFile: 'src/index.jsx',
      startScript: 'dev'
    });
  }, [code, sandboxFiles, sandboxDependencies]);

  const withWhisper = useCallback(
    ({ children, i18nKey }) => (
      <Whisper
        key={i18nKey}
        placement="top"
        speaker={<Tooltip>{locales.common?.[i18nKey]}</Tooltip>}
      >
        {children}
      </Whisper>
    ),
    [locales.common]
  );

  const tools = useMemo(
    () => [
      { i18nKey: 'showTheSource' },
      {
        children: (
          <CodeSandbox
            key="codeSandbox"
            code={code}
            sandboxFiles={sandboxFiles}
            sandboxDependencies={sandboxDependencies}
          >
            {withWhisper({
              children: (
                <CircleIconButton
                  aria-label={locales.common.openCodeSandbox}
                  icon={CodesandboxIcon}
                />
              ),
              i18nKey: 'openCodeSandbox'
            })}
          </CodeSandbox>
        )
      },
      {
        icon: <Icon as={StackBlitzIcon} />,
        i18nKey: 'openStackBlitz',
        onClick: openStackBlitz
      },
      {
        icon: <Icon as={TransparentIcon} style={{ fontSize: 15 }} />,
        i18nKey: 'transparentBackground',
        onClick: changeTransparent
      },
      {
        icon: <Icon as={GithubIcon} />,
        i18nKey: 'seeTheSourceOnGitHub',
        href: path,
        target: '_blank'
      }
    ],
    [
      changeTransparent,
      code,
      openStackBlitz,
      path,
      sandboxDependencies,
      sandboxFiles,
      locales.common,
      withWhisper
    ]
  );

  const renderToolbar = useCallback(
    (showCodeButton: React.ReactElement) => {
      return (
        <>
          {tools.map((item, index) => {
            const { i18nKey, children, ...rest } = item;

            // Wait for code to import before showing CodeSandbox and StackBlitz buttons
            if ((index === 1 || index === 2) && !code) {
              return null;
            }

            if (children) {
              return children;
            } else if (index === 0) {
              return React.cloneElement(showCodeButton, {
                key: i18nKey,
                className: 'docs-code-toggle',
                'aria-label': showEditor ? locales.docs.hideCode : locales.common.showTheSource,
                children: (
                  <>
                    {showCodeButton.props.children}
                    {showEditor ? locales.docs.hideCode : locales.common.code}
                  </>
                )
              });
            }
            return withWhisper({
              children: (
                <IconButton
                  aria-label={locales.common[i18nKey]}
                  appearance="subtle"
                  circle
                  size="sm"
                  {...rest}
                />
              ),
              i18nKey
            });
          })}
        </>
      );
    },
    [code, tools, withWhisper, locales, showEditor]
  );

  const preview = (
    <div key={revision} className="rcv-render">
      {error ? (
        <pre className="rcv-render-error" role="alert">
          {error.message}
        </pre>
      ) : (
        <ExampleErrorBoundary>{element}</ExampleErrorBoundary>
      )}
    </div>
  );
  if (standalone) return preview;

  return (
    <div
      ref={viewRef}
      style={{ minHeight: height }}
      className={classNames('rcv-container', rest.className, { 'rs-show-editor': showEditor })}
    >
      <PreviewSize width={width} setWidth={setWidth}>
        {/* Portals must stay inside the fullscreen element, including dialogs and picker menus. */}
        {example && (fullscreen || width || mode !== theme[0]) ? (
          <ExampleFrame
            key={revision}
            title={(zh ? '示例预览 ' : 'Example preview ') + example}
            src={href}
            width={width}
            code={sourceCode}
          />
        ) : (
          preview
        )}
      </PreviewSize>
      <div className="rcv-toolbar">
        {renderToolbar(
          <button
            type="button"
            role="switch"
            className="rs-btn rs-btn-icon"
            aria-checked={showEditor}
            aria-label={locales.common.showTheSource}
            onClick={() => setShowEditor(open => !open)}
          >
            <CodeIcon className="rs-icon" />
          </button>
        )}
        {example && (
          <PreviewTools
            target={viewRef}
            onFullscreenChange={setFullscreen}
            mode={mode}
            setMode={setMode}
            width={width}
            setWidth={setWidth}
            href={href}
            onReset={() => {
              updateCode(source);
              reset(v => v + 1);
            }}
          >
            <CopyButton iconOnly label={zh ? '复制示例链接' : 'Copy example link'} value={href}>
              <LuLink />
            </CopyButton>
          </PreviewTools>
        )}
      </div>
      {showEditor && (
        <>
          <div className="rcv-editor" dir="ltr">
            <CodeEditor
              code={sourceCode}
              onChange={updateCode}
              language="jsx"
              theme={theme?.[0] === 'light' ? 'light' : 'dark'}
            />
            <CopyCodeButton aria-label="Copy code" code={sourceCode} />
          </div>
          <AdCarbonInline />
        </>
      )}
    </div>
  );
};

const CodeView = ({ source, height = 100, standalone, part, ...props }: CustomCodeViewProps) => {
  const { styleLoaded } = useApp();

  if (!canUseDOM || !source || !styleLoaded) {
    return <Placeholder.Graph height={height} />;
  }

  const fragments = parseHTML(source.default);
  if (standalone) {
    const selected =
      fragments?.[part]?.type === 'code'
        ? fragments[part]
        : fragments?.find(f => f.type === 'code');
    if (selected?.type !== 'code') return null;
    return <LiveExample source={selected.content} standalone {...props} />;
  }
  return (
    <>
      {fragments?.map((fragment, index) =>
        fragment.type === 'code' ? (
          <LiveExample
            key={fragment.key}
            part={index}
            source={fragment.content}
            height={height}
            {...props}
          />
        ) : (
          <HTMLRenderer key={fragment.key}>{fragment.content}</HTMLRenderer>
        )
      )}
    </>
  );
};

CodeView.displayName = 'CodeView';

export default CodeView;
