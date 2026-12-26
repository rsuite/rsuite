// With docs running, use DOCS_URL=http://localhost:3000 node docs/scripts/capture-blocks.mjs
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const data = JSON.parse(
  await readFile(new URL('../public/react/blocks/index.json', import.meta.url))
);
const targets = data.filter(b => process.argv.length === 2 || process.argv.slice(2).includes(b.id));
const root = new URL('../public/images/blocks/', import.meta.url);
const browser = await chromium.launch();
try {
  for (const lang of ['en', 'zh']) {
    const page = await browser.newPage({
      viewport: { width: 850, height: 840 },
      reducedMotion: 'reduce'
    });
    page.on('pageerror', error => {
      throw error;
    });
    await page.addInitScript(() => {
      window.addEventListener('message', event => {
        if (event.data === 'rs-ready') window.ready = true;
      });
    });
    await page.goto(
      (process.env.DOCS_URL || 'http://localhost:3000') +
        (lang === 'zh' ? '/zh' : '') +
        '/resources/preview/'
    );
    await page.waitForFunction(() => window.ready);
    await page.addStyleTag({
      content:
        'nextjs-portal { display:none } main { background: transparent!important } body { background:transparent!important }'
    });
    for (const mode of ['light', 'dark']) {
      const dir = new URL(lang + '-' + mode + '/', root);
      await mkdir(dir, { recursive: true });
      for (const { id } of targets) {
        const old = await page.locator('.rb-frame').elementHandles();
        await page.evaluate(
          ({ scene, mode }) =>
            window.postMessage({ kind: 'rs-preview', mode, scene, dir: 'ltr' }, location.origin),
          { scene: id, mode }
        );
        if (old.length && targets.length > 1) await old[0].waitForElementState('hidden');
        const block = page.locator('body.rs-theme-' + mode + ' .rb-frame');
        await block.waitFor();
        if (id === 'remote-select') await block.getByText('Ana Chen', { exact: true }).waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(120);
        const image = await block.screenshot({ animations: 'disabled', omitBackground: true });
        await sharp(image)
          .webp({ quality: 91 })
          .toFile(fileURLToPath(new URL(id + '.webp', dir)));
        console.log(lang, mode, id, await block.evaluate(el => el.offsetHeight));
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}
