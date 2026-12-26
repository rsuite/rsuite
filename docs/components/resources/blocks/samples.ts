export function usage(id: string, zh: boolean) {
  return `import Block from './${id}';
import 'rsuite/dist/rsuite.css';

export default function Example() {
  return <Block${zh ? ' zh' : ''} />;
}
`;
}

// The preview shares a small kit. Collapse that local import for a portable download.
export async function readBlock(id: string, signal: AbortSignal) {
  const [file, kit] = await Promise.all(
    [id, 'kit'].map(async name => {
      const response = await fetch('/react/blocks/' + name + '.tsx', { signal });
      if (!response.ok) throw Error(response.statusText);
      return response.text();
    })
  );
  const localImport = /import\s*\{[^}]+\}\s*from ['"]\.\/kit['"];?/;
  if (!localImport.test(file) || !kit.includes('function Block('))
    throw Error('Missing block source');
  // Both sources use RSuite layout primitives. Keep a single import in the copied file.
  const suiteImport = /import\s*\{([^}]+)\}\s*from ['"]rsuite['"];?/;
  const names = new Set(
    [file, kit].flatMap(
      source =>
        source
          .match(suiteImport)?.[1]
          .split(',')
          .map(name => name.trim())
          .filter(Boolean) || []
    )
  );
  const imports = [...names].sort().join(',\n  ');
  const shared = kit.slice(kit.indexOf('export type BlockProps'));
  const example = file
    .replace(localImport, '')
    .replace(suiteImport, 'import {\n  ' + imports + "\n} from 'rsuite';");
  return (
    "'use client';\n\nimport type { ReactNode } from 'react';\n" + example.trim() + '\n\n' + shared
  );
}
