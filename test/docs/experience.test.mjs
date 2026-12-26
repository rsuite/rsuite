// Start the built docs with npm --prefix docs run start, then set DOCS_URL if needed.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright';
import { compileString } from 'sass';

const baseURL = process.env.DOCS_URL || 'http://localhost:3000';
const recipes = JSON.parse(
  readFileSync(new URL('../../docs/public/react/recipes/index.json', import.meta.url))
);
const blocks = JSON.parse(
  readFileSync(new URL('../../docs/public/react/blocks/index.json', import.meta.url))
);
const button = (p, name) => p.getByRole('button', { name, exact: true });
const preview = p => p.frameLocator('iframe[title]').first();

// Compile exactly the code offered to the clipboard, with the installed RSuite package.
function checkExamples(files) {
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    jsx: ts.JsxEmit.ReactJSX,
    types: []
  };
  const host = ts.createCompilerHost(options);
  const read = host.readFile;
  const source = new Map(
    Object.entries(files).map(([file, content]) => [
      fileURLToPath(new URL('../../docs/public/react/blocks/' + file, import.meta.url)),
      content
    ])
  );
  host.readFile = path => source.get(path) ?? read(path);
  const program = ts.createProgram([...source.keys()], options, host);
  const errors = ts.getPreEmitDiagnostics(program);
  assert.equal(ts.formatDiagnostics(errors, host), '');
}

for (const engine of [chromium, firefox, webkit]) {
  test(engine.name() + ' documentation workflows', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const p = await browser.newPage({ baseURL, viewport: { width: 1440, height: 950 } });
    const errors = [];
    const sources = {};
    p.on('pageerror', error => errors.push(error.message));
    p.setDefaultTimeout(15000);
    await p.route('**/*', route =>
      route.request().url().startsWith(baseURL) ? route.continue() : route.abort()
    );
    const open = async path => {
      const r = await p.goto(path, { waitUntil: 'domcontentloaded' });
      assert.equal(r.status(), 200, path);
      await p.locator('article h1').first().waitFor();
      await p.waitForFunction(() => document.querySelector('html').hasAttribute('dir'));
    };
    const fits = async () =>
      assert.ok(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
        p.url()
      );
    await t.test('home and resource navigation', async () => {
      const response = await p.goto('/', { waitUntil: 'domcontentloaded' });
      assert.equal(response.status(), 200);
      await p.locator('#hero h1').waitFor();
      assert.match(await p.locator('#hero h1').textContent(), /enterprise apps/i);
      await open('/resources/overview/');
      assert.equal(
        await p.locator('article [data-art]').first().getAttribute('data-art'),
        'templates'
      );
      await p.locator('article [data-art="blocks"] svg').waitFor();
      for (const id of ['blocks', 'theme-builder']) {
        await p
          .locator('article a[href*="/resources/' + id + '"]')
          .first()
          .waitFor();
      }
      await open('/zh/guide/overview/');
      for (const id of ['design-principles', 'connect-ai']) {
        await p
          .locator('article a[href*="/guide/' + id + '"]')
          .first()
          .waitFor();
      }
    });
    await t.test('block discovery, preview and failed save', async () => {
      await open('/resources/blocks/');
      assert.equal(await p.locator('article article').count(), blocks.length);
      await button(p, 'Table').first().click();
      assert.equal(
        await p.locator('article article').count(),
        blocks.filter(b => b.components.includes('Table')).length
      );
      await button(p, 'Table').first().click();
      await button(p, 'Finance').click();
      assert.equal(
        await p.locator('article article').count(),
        blocks.filter(b => b.group === 'finance').length
      );
      await button(p, 'Save Invoice editor').click();
      await open('/resources/blocks/');
      await button(p, 'Saved 1').click();
      assert.equal(await p.locator('article article').count(), 1);
      await button(p, 'Unsave Invoice editor').click();
      await button(p, 'All blocks').click();
      const search = p.getByRole('searchbox');
      await search.fill('权限');
      assert.equal(await p.locator('article article').count(), 1);
      await search.fill('SelectPicker');
      await button(p, 'Remote search').waitFor();
      await search.clear();
      await button(p, 'Member editor').click();
      const f = preview(p);
      await f.locator('main .rs-table').waitFor();
      assert.ok(await f.locator('.rs-table').evaluate(e => e.offsetWidth > 300));
      await f.getByText('2', { exact: true }).click();
      await f.locator('.rs-toggle-track').click();
      await button(f, 'Edit').first().click();
      const email = f.getByLabel('Email', { exact: true });
      await email.fill('updated@example.org');
      await button(f, 'Save').click();
      await f.getByRole('alert').waitFor();
      assert.equal(await email.inputValue(), 'updated@example.org');
      await button(f, 'Save').click();
      await f.getByText('updated@example.org').waitFor();
      await p.getByLabel('Device').selectOption('375');
      await p.getByLabel('Preview theme').selectOption('dark');
      await f.locator('body.rs-theme-dark').waitFor();
      assert.equal(await f.locator('body').evaluate(() => innerWidth), 375);
      assert.equal(await p.locator('body.rs-theme-dark').count(), 0);
      await button(p, 'Code').click();
      await button(p, 'Copy TSX').waitFor();
      assert.match(
        await p.locator('article pre').first().textContent(),
        /export default function MemberEditor/
      );
    });
    await t.test('block deep links, mobile previews and portable downloads', async () => {
      for (const { id } of engine === chromium ? blocks : recipes) {
        await open('/zh/resources/blocks/?block=' + id);
        const frame = preview(p);
        await frame.locator('.rb-frame').waitFor();
        await button(p, '复制提示词').waitFor();
        await p.getByLabel('设备').selectOption('375');
        assert.equal(await frame.locator('body').evaluate(() => innerWidth), 375);
        assert.ok(
          await frame
            .locator('body')
            .evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1),
          id
        );
        if (engine === chromium) {
          sources[id + '.example.tsx'] = await p.locator('article details code').textContent();
          await button(p, '源码').click();
          const link = p.locator('article a[download="' + id + '.tsx"]').first();
          const file = decodeURIComponent((await link.getAttribute('href')).split(',')[1]);
          assert.doesNotMatch(file, /from ['"]\.\//);
          assert.match(file, /function Block\(/);
          const imports = file.match(/import\s*\{([^}]+)\}\s*from 'rsuite'/)[1];
          assert.deepEqual(
            imports
              .split(',')
              .map(x => x.trim())
              .sort(),
            [...blocks.find(b => b.id === id).components].sort(),
            id
          );
          assert.doesNotMatch(file, /<(button|table)\b/);
          sources[id + '.tsx'] = file;
        }
        await fits();
      }
    });
    await t.test(
      'component examples link to matching blocks and isolate preview settings',
      async () => {
        await open('/components/table/');
        const related = p.getByRole('region', { name: 'In practice' });
        const tables = blocks.filter(b => b.components.includes('Table'));
        assert.equal(
          await related.locator('a[href*="?block="]').count(),
          Math.min(4, tables.length)
        );
        await related.getByRole('link', { name: /Explore blocks/ }).click();
        await p.locator('input[type="search"]').waitFor();
        await p.waitForFunction(
          () => document.querySelector('article input[type=search]')?.value === 'Table'
        );
        assert.equal(await p.locator('article article').count(), tables.length);

        await open('/components/timeline/');
        const demo = p.locator('.rcv-container').first();
        await demo.getByLabel('Preview theme').selectOption('dark');
        await demo.getByLabel('Device').selectOption('375');
        const frame = demo.frameLocator('iframe');
        await frame.locator('body.rs-theme-dark .rs-timeline').waitFor();
        assert.equal(await frame.locator('body').evaluate(() => innerWidth), 375);
        await demo.getByRole('slider').press('End');
        assert.equal(await frame.locator('body').evaluate(() => innerWidth), 1280);
        await fits();
        assert.equal(await p.locator('body.rs-theme-dark').count(), 0);
        const link = await demo.getByRole('link', { name: 'Open in new tab' }).getAttribute('href');
        if (engine === chromium) {
          await demo.getByRole('switch').first().click();
          await demo.locator('.cm-content').click();
          await p.keyboard.press('ControlOrMeta+a');
          await p.keyboard.insertText(
            "const App = () => <b>Live edit</b>; ReactDOM.render(<App />, document.getElementById('root'));"
          );
          await frame.getByText('Live edit').waitFor();
        }
        await button(demo, 'Reset example').click();
        await frame.locator('body.rs-theme-dark .rs-timeline').waitFor();
        await p.goto(link, { waitUntil: 'domcontentloaded' });
        await p.locator('body.rs-theme-dark main.rcv-standalone .rs-timeline').waitFor();
        assert.equal(await p.evaluate(() => localStorage.getItem('theme')), 'light');
      }
    );
    if (engine === chromium) {
      await t.test('fullscreen previews keep portalled dialogs visible', async () => {
        await open('/components/modal/');
        const demo = p.locator('.rcv-container').first();
        await button(demo, 'Fullscreen preview').click();
        const frame = demo.frameLocator('iframe');
        await button(frame, 'Open').click();
        await frame.getByRole('dialog').waitFor();
        await button(frame, 'Cancel').click();
        await button(demo, 'Exit fullscreen').click();
        await button(demo, 'Fullscreen preview').waitFor();
      });
      await t.test(
        'registry uses the same portable source as the individual downloads',
        async () => {
          const index = await (await p.request.get('/r/registry.json')).json();
          assert.deepEqual(
            index.items.map(x => x.name),
            blocks.map(x => x.id)
          );
          for (const { id } of blocks) {
            const item = await (await p.request.get('/r/' + id + '.json')).json();
            assert.equal(item.type, 'registry:block');
            assert.ok(item.dependencies.some(d => d.startsWith('rsuite@')));
            assert.equal(item.files.length, 1);
            assert.equal(
              item.files[0].content.replace(
                "\n\nimport 'rsuite/dist/rsuite-no-reset.min.css';",
                ''
              ),
              sources[id + '.tsx']
            );
          }
        }
      );
      await t.test(
        'theme builder shares a block, exports it and preserves its theme in code view',
        async () => {
          await open('/resources/theme-builder/?block=shipment');
          const picker = p.getByLabel('Choose block');
          await picker.waitFor();
          assert.equal(await picker.locator('option').count(), blocks.length);
          await picker.selectOption('invoice');
          await preview(p).locator('.rb .rs-table').first().waitFor();
          const scenes = p.getByRole('group', { name: 'Preview scene' });
          await button(scenes, 'Tables').click();
          await button(scenes, 'Blocks').click();
          assert.equal(await picker.inputValue(), 'invoice');
          await picker.selectOption('shipment');
          await preview(p).locator('.rb .rs-tag').waitFor();
          await button(p, '#D03F87').click();
          await p
            .frame({ url: /\/resources\/preview\// })
            .waitForFunction(
              () =>
                getComputedStyle(document.querySelector('.rb .rs-tag')).backgroundColor ===
                'rgb(208, 63, 135)'
            );
          await button(p, 'Iris').click();
          await p.getByRole('link', { name: 'Use in block' }).click();
          await preview(p).locator('.rb .rs-timeline').waitFor();
          assert.equal(
            await preview(p)
              .locator('.rb .rs-tag')
              .evaluate(el => getComputedStyle(el).backgroundColor),
            'rgb(121, 81, 223)'
          );
          assert.ok(p.url().includes('block=shipment#theme='));
          const mode = p.getByLabel('Preview theme');
          assert.equal(await mode.inputValue(), 'custom');
          await button(p, 'Code').click();
          await button(p, 'Copy TSX').waitFor();
          await button(p, 'Preview').click();
          assert.equal(await mode.inputValue(), 'custom');
          const pending = p.waitForEvent('download');
          await button(p, 'Block + theme ZIP').click();
          const archive = await pending;
          const { unzipSync, strFromU8 } = createRequire(
            new URL('../../docs/package.json', import.meta.url)
          )('fflate');
          const files = unzipSync(readFileSync(await archive.path()));
          assert.equal(strFromU8(files['shipment.tsx']), sources['shipment.tsx']);
          const theme = JSON.parse(strFromU8(files['theme.json']));
          assert.equal(theme.colors.brand, '#7951DF');
          assert.ok(strFromU8(files['theme.css']).includes(theme.colors.brand));
          assert.match(strFromU8(files['Example.tsx']), /import Block from '.\/shipment'/);
          await button(p, 'pnpm').click();
          await p
            .getByText('pnpm dlx shadcn@latest add ' + new URL('/r/shipment.json', baseURL).href)
            .waitFor();
          await open('/resources/blocks/?block=invoice');
          await p.getByLabel('Preview theme').selectOption('custom');
          await button(p, 'Block + theme ZIP').waitFor();
        }
      );
    }
    await t.test('theme round trip, density, dark and high contrast', async () => {
      await open('/resources/theme-builder/');
      const brand = p.getByLabel('Brand HEX');
      const panel = preview(p);
      assert.equal(
        await p.getByRole('group', { name: 'Theme presets' }).getByRole('button').count(),
        6
      );
      await button(p, 'Iris').click();
      await panel.locator('main [data-size="lg"]').first().waitFor();
      assert.equal(await brand.inputValue(), '#7951DF');
      await button(p, 'Undo').click();
      assert.equal(await brand.inputValue(), '#3498FF');
      await button(p, 'Redo').click();
      assert.equal(await brand.inputValue(), '#7951DF');
      await button(panel, 'Orders').click();
      await panel.getByText('Total orders', { exact: true }).waitFor();
      await button(p, 'Mobile preview').click();
      assert.equal(
        await p.locator('iframe[title="Theme preview"]').evaluate(el => el.offsetWidth),
        375
      );
      await button(panel, 'View all 5 transactions').click();
      await panel.getByText('Kai Lopez').waitFor();
      await button(p, 'Mobile preview').click();
      await button(p, 'Default').click();
      await panel.getByText('Kai Lopez').waitFor();
      await button(p, 'Export').click();
      assert.ok(await p.locator('#theme-export').evaluate(el => el === document.activeElement));
      await brand.fill('673ab7');
      await brand.press('Enter');
      await p.waitForFunction(() =>
        document
          .querySelector('#theme-export pre')
          .textContent.includes('--rs-primary-500: #673AB7')
      );
      await button(p, 'Reset Brand').click();
      await button(p, 'Compact').click();
      await button(p, 'Tables').click();
      const f = preview(p);
      await f.locator('main .rs-table').waitFor();
      await f.locator('main input[data-size="sm"]').waitFor();
      assert.equal(
        await f
          .locator('.rs-table-row:not(.rs-table-row-header)')
          .first()
          .evaluate(e => e.offsetHeight),
        36
      );
      await p.getByLabel('Color mode').selectOption('high-contrast');
      await f.locator('body.rs-theme-high-contrast').waitFor();
      assert.ok(await p.getByLabel('Brand', { exact: true }).isDisabled());
      assert.doesNotMatch(await p.locator('#theme-export pre').innerText(), /--rs-primary-/);
      await p.getByLabel('Color mode').selectOption('dark');
      await f.locator('body.rs-theme-dark').waitFor();
      await button(p, 'Forms').click();
      await f.locator('main form').waitFor();
      await f.locator('main input[type="email"]').fill('alex@example.com');
      await button(f, 'Save invitation').click();
      await f.locator('.rs-message-success').waitFor();
      await button(p, 'UI kit').click();
      const success = f.locator('.rs-message-success .rs-message-container');
      const background = await success.evaluate(el => getComputedStyle(el).backgroundColor);
      const successColor = p.getByLabel('Success HEX');
      await successColor.fill('#000000');
      await successColor.press('Enter');
      await p
        .frame({ url: /\/resources\/preview\// })
        .waitForFunction(
          () =>
            getComputedStyle(document.body).getPropertyValue('--rs-state-success').trim() ===
            '#000000'
        );
      assert.notEqual(
        await success.evaluate(el => getComputedStyle(el).backgroundColor),
        background
      );
      await button(p, 'Reset Success').click();
      await button(f, 'Open dialog').click();
      await f.getByRole('dialog').waitFor();
      await button(f, 'OK').click();
      await p.locator('[role=status] strong').first().waitFor();
      assert.equal(await p.locator('[role=status] strong').count(), 4);
      const exports = {};
      for (const format of ['CSS', 'SCSS', 'TSX', 'JSON']) {
        await button(p, format).click();
        exports[format] = await p.locator('#theme-export pre').textContent();
        assert.equal(
          await p.locator('#theme-export a[download]').getAttribute('download'),
          'theme.' + format.toLowerCase()
        );
      }
      assert.match(exports.TSX, /"rowHeight": 36/);
      assert.equal(compileString(exports.SCSS).css, compileString(exports.CSS).css);
      const config = JSON.parse(exports.JSON);
      assert.equal(config.mode, 'dark');
      const upload = data =>
        p.locator('input[type=file]').setInputFiles({
          name: 'theme.json',
          mimeType: 'application/json',
          buffer: Buffer.from(JSON.stringify(data))
        });
      for (const bad of [
        { version: 2 },
        { radius: -1 },
        { colors: { ...config.colors, brand: 'invalid' } },
        { font: 'constructor' }
      ]) {
        await upload({ ...config, ...bad });
        await p.locator('article [role=alert]').waitFor();
        assert.equal(await p.locator('#theme-export pre').textContent(), exports.JSON);
        await button(p, 'Compact').click();
      }
      await button(p, 'Reset').click();
      await f.locator('body.rs-theme-light').waitFor();
      await upload(config);
      await f.locator('body.rs-theme-dark').waitFor();
      assert.equal(await p.locator('#theme-export pre').textContent(), exports.JSON);
      if (engine === chromium) {
        checkExamples({ ...sources, 'theme.tsx': exports.TSX });
        await p.evaluate(() =>
          Object.defineProperty(navigator, 'clipboard', {
            value: {
              writeText: async value => {
                window.copied = value;
              }
            }
          })
        );
        await button(p, 'Copy share link').click();
        const link = await p.evaluate(() => window.copied);
        assert.ok(link.includes('#theme='));
        await open('/guide/connect-ai/');
        await open('/resources/theme-builder/#theme=invalid');
        await p.locator('article [role=alert]').waitFor();
        await p.goto(link);
        await f.locator('body.rs-theme-dark').waitFor();
        await button(p, 'JSON').click();
        assert.deepEqual(JSON.parse(await p.locator('#theme-export pre').textContent()), config);
      }
    });
    await t.test(
      'design principles compare metrics, scope grants and distinguish reviewers',
      async () => {
        await open('/guide/design-principles/');
        const comparison = p.getByRole('region', { name: 'Members awaiting review' });
        const result = comparison.getByRole('status');
        assert.match(await result.innerText(), /Engineering/);
        await comparison.getByRole('radiogroup').getByText('Share').click();
        await result.filter({ hasText: /Design has/ }).waitFor();
        assert.match(
          await comparison.getByRole('row').filter({ hasText: 'Design' }).innerText(),
          /37\.5%/
        );

        const scope = p.getByRole('region', { name: 'Grant access to reports' });
        const members = scope.getByRole('combobox');
        await members.click();
        const tree = p.getByRole('tree');
        assert.ok(await tree.getByRole('checkbox', { name: /inactive/ }).isDisabled());
        await tree.getByText('Design', { exact: true }).click();
        await scope
          .getByRole('status')
          .filter({ hasText: /Lin Ran, Zhou Ming/ })
          .waitFor();
        assert.doesNotMatch(await members.innerText(), /Fang Wen/);
        await tree.getByText('Zhou Ming', { exact: true }).click();
        assert.match(await scope.getByRole('status').innerText(), /\(1\).*Lin Ran$/);
        await p.keyboard.press('Escape');
        await scope.getByRole('button', { name: 'Clear' }).click();
        assert.match(await scope.getByRole('status').innerText(), /\(0\)/);

        const reviewer = p.getByRole('region', { name: 'Assign a reviewer' });
        await reviewer.getByRole('combobox').click();
        await p.getByRole('searchbox').fill('design');
        await p.getByRole('option', { name: /lin@ops/ }).waitFor({ state: 'hidden' });
        await p.keyboard.press('ArrowDown');
        assert.match(await reviewer.getByRole('status').innerText(), /reviewerId = null/);
        await p.keyboard.press('Enter');
        await reviewer.getByText('reviewerId = 0').waitFor();
        await reviewer.getByRole('button', { name: 'Clear' }).click();
        await reviewer.getByText('reviewerId = null').waitFor();
      }
    );
    await t.test('component prompt and connection guide', async () => {
      await open('/components/select-picker/');
      await p.evaluate(() => {
        document.execCommand = () => {
          window.promptText = getSelection().toString();
          return true;
        };
      });
      await button(p, 'Page actions').click();
      await p.getByText('Copy prompt', { exact: true }).click();
      const prompt = await p.evaluate(() => window.promptText);
      assert.match(prompt, /SelectPicker/);
      assert.match(prompt, /rsuite@6\./);
      assert.match(prompt, /components\/select-picker/);
      await open('/zh/guide/connect-ai/');
      assert.equal(await p.locator('a[download="DESIGN.md"]').count(), 1);
    });
    await t.test('bilingual component names and badges fit the sidebar and drawer', async () => {
      await p.setViewportSize({ width: 941, height: 850 });
      await open('/zh/components/overview/');
      const nav = p.locator('#docs-sidebar nav');
      const checkLabels = async () => {
        await nav.getByText('分段器', { exact: true }).waitFor();
        await p.evaluate(() => document.fonts.ready);
        const broken = await nav.locator('a').evaluateAll(links =>
          links
            .filter(link => {
              const range = document.createRange();
              range.selectNodeContents(link);
              const lineHeight = parseFloat(getComputedStyle(link).lineHeight);
              return (
                link.scrollWidth > link.clientWidth + 1 ||
                range.getBoundingClientRect().height > lineHeight * 1.5
              );
            })
            .map(link => link.innerText)
        );
        assert.deepEqual(broken, []);
        await fits();
      };
      await checkLabels();
      await p.setViewportSize({ width: 320, height: 700 });
      await p.locator('dialog#docs-sidebar').waitFor({ state: 'attached' });
      await p.locator('button[aria-controls="docs-sidebar"]').click();
      await checkLabels();
      await p.keyboard.press('Escape');
    });
    await t.test('localization, responsive layout and keyboard access', async () => {
      await p.evaluate(() => {
        localStorage.setItem('direction', 'rtl');
        localStorage.setItem('theme', 'dark');
      });
      await p.setViewportSize({ width: 375, height: 800 });
      await open('/zh/resources/blocks/');
      await p.locator('article img[src*="/blocks/zh-dark/revenue.webp"]').waitFor();
      await p.waitForFunction(() => document.querySelector('article article img').naturalWidth > 0);
      await fits();
      await open('/zh/resources/theme-builder/');
      await button(p, '配置').click();
      await p.getByRole('dialog').waitFor();
      await p.keyboard.press('Escape');
      await p.getByRole('dialog').waitFor({ state: 'hidden' });
      await preview(p).locator('html[dir=rtl] main').waitFor();
      await fits();
      await open('/zh/guide/design-principles/');
      assert.equal(await p.locator('article h2').count(), 7);
      const metric = p.getByRole('radiogroup', { name: '比较方式' });
      await metric.getByText('占比', { exact: true }).click();
      assert.ok(await metric.getByRole('radio', { name: '占比' }).isChecked());
      assert.ok(!(await metric.getByRole('radio', { name: '人数' }).isChecked()));
      await p.getByRole('cell', { name: '37.5%' }).waitFor();
      await fits();
      await p.setViewportSize({ width: 768, height: 960 });
      await fits();
      await open('/guide/connect-ai/');
      for (const client of ['Cursor', 'Claude Code', 'Windsurf', 'Codex']) {
        await button(p, client).click();
        assert.match(await p.locator('article pre').first().textContent(), /@rsuite\/mcp/);
      }
      await fits();
    });
    assert.deepEqual(errors, []);
  });
}
