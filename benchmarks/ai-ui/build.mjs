import { join } from 'node:path';
import { directory, root } from './tasks.mjs';
import { build } from 'vite';

// Use this checkout for both the types and the runtime, even with a stale lib/.
export default async function buildPage(task, code) {
  const source = join(root, 'src');
  const path = join(directory, task);
  const result = await build({
    configFile: false,
    envFile: false,
    root,
    publicDir: false,
    plugins: [
      {
        name: 'in-memory-answer',
        enforce: 'pre',
        load(id) {
          if (id === join(path, 'App.tsx')) return code;
        }
      }
    ],
    logLevel: 'error',
    define: { __DEV__: false },
    resolve: { alias: { rsuite: join(source, 'index.tsx'), '@': source } },
    css: { preprocessorOptions: { scss: { api: 'modern' } } },
    build: {
      write: false,
      minify: false,
      target: 'esnext',
      cssCodeSplit: false,
      rollupOptions: {
        input: join(path, 'host.tsx'),
        output: { format: 'iife', inlineDynamicImports: true }
      }
    }
  });
  const js = result.output.find(file => file.type === 'chunk' && file.isEntry).code;
  const css = result.output.find(file => file.fileName.endsWith('.css')).source;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">
    <title>${task} · RSuite AI UI</title><style>${css}</style></head>
    <body><div id="root"></div><script>${js.replaceAll(/<\/script/gi, '<\\/script')}</script></body></html>`;
}
