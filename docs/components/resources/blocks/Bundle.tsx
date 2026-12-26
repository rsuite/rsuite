import { useState } from 'react';
import { LuDownload } from 'react-icons/lu';
import { readBlock } from './samples';
import { themeFiles, type ThemeConfig } from '../theme/model';
import s from '../Tools.module.scss';

export default function Bundle({
  id,
  zh,
  config
}: {
  id: string;
  zh: boolean;
  config: ThemeConfig;
}) {
  const [status, set] = useState<'idle' | 'busy' | 'error'>('idle');
  async function download() {
    set('busy');
    try {
      const [{ strToU8, zipSync }, source] = await Promise.all([import('fflate'), readBlock(id)]);
      const files = themeFiles(config, zh);
      const brand = id === 'onboarding' ? ` brandColor="${config.colors.brand}"` : '';
      const demo = `import AppTheme from './theme';
import Block from './${id}';

export default function Example() {
  return <AppTheme><Block${zh ? ' zh' : ''}${brand} /></AppTheme>;
}
`;
      const archive = zipSync({
        [id + '.tsx']: strToU8(source),
        'Example.tsx': strToU8(demo),
        'theme.tsx': strToU8(files.tsx),
        'theme.json': strToU8(files.json),
        'theme.css': strToU8(files.css),
        'README.md': strToU8(
          [
            '# RSuite · ' + id,
            '',
            'npm install rsuite@^' +
              process.env.VERSION +
              (source.includes("from 'react-icons/") ? ' react-icons@^5' : ''),
            '',
            zh
              ? '在 React TSX 项目中保留这些文件的相对位置，渲染 Example。已有主题时，只需引入模块并使用已有的 Provider。请替换示例数据与回调。'
              : 'Keep these files together in your React TSX project and render Example. If your app already has a theme provider, import the block directly. Replace the mock data and callbacks.',
            '',
            zh
              ? '可以将 theme.json 导入主题编辑器继续调整。'
              : 'Import theme.json in the theme builder to keep editing.',
            'https://rsuitejs.com/resources/theme-builder/?block=' + id
          ].join('\n')
        )
      });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(
        new Blob([new Uint8Array(archive)], { type: 'application/zip' })
      );
      link.download = id + '-theme.zip';
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      set('idle');
    } catch {
      set('error');
    }
  }
  return (
    <>
      <button className={s.action} type="button" onClick={download} disabled={status === 'busy'}>
        <LuDownload /> {zh ? '模块与主题 ZIP' : 'Block + theme ZIP'}
      </button>
      {status === 'error' && (
        <span role="alert">{zh ? '下载失败，请重试。' : 'Download failed. Try again.'}</span>
      )}
    </>
  );
}
