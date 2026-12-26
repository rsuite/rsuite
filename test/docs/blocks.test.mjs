// DOCS_URL=http://localhost:3000 node --test test/docs/blocks.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { chromium, firefox, webkit } from 'playwright';

const catalog = JSON.parse(
  readFileSync(new URL('../../docs/public/react/blocks/index.json', import.meta.url))
);
const baseURL = process.env.DOCS_URL || 'http://localhost:3000';

test('business workflows in the gallery', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const p = await browser.newPage({ baseURL, viewport: { width: 1440, height: 950 } });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  p.setDefaultTimeout(6000);
  await p.route('**/*', r => (r.request().url().startsWith(baseURL) ? r.continue() : r.abort()));
  const f = p.frameLocator('article iframe[title]').first();
  const button = name => f.getByRole('button', { name, exact: typeof name === 'string' }).first();
  const click = name => button(name).click();
  const see = text =>
    f
      .getByText(text, { exact: typeof text === 'string' })
      .first()
      .waitFor();
  const status = async pattern =>
    assert.match(await f.locator('.rb').getByRole('status').last().innerText(), pattern);
  const workflows = {
    revenue: async () => {
      await click(/New customers/);
      const chart = f.getByRole('slider');
      await chart.focus();
      await p.keyboard.press('ArrowLeft');
      assert.match(await chart.getAttribute('aria-valuetext'), /Day 29/);
      await p.getByRole('button', { name: 'Code', exact: true }).click();
      await p.getByRole('button', { name: 'Preview', exact: true }).click();
      assert.equal(await button(/New customers/).getAttribute('aria-pressed'), 'true');
    },
    wallet: async () => {
      await f.getByText('Income', { exact: true }).click();
      assert.ok(await f.getByRole('radio', { name: 'Income' }).isChecked());
      await f.locator('.rs-toggle-track').click();
      await see('Card frozen');
      assert.equal(await f.getByText('Vercel').count(), 0);
    },
    'project-board': async () => {
      await click('New task');
      await f.getByLabel('Task name').fill('Review motion');
      await click('Create');
      await click(/Review motion.*In progress/);
      await see('Review motion');
      await click(/Review motion.*Done/);
      await see('3 / 7 tasks completed');
    },
    cart: async () => {
      await f.getByLabel('Promo code').fill('STUDIO10');
      await see('$439.20');
      await f.getByLabel('Loop tote', { exact: true }).press('ArrowUp');
      await see('$461.70');
      await click('Place demo order');
      await see(/Order confirmed/);
    },
    traffic: async () => {
      await f.getByText('Conversions', { exact: true }).click();
      assert.ok(await f.getByRole('radio', { name: 'Conversions' }).isChecked());
      await click(/Direct/);
      await status(/356/);
    },
    schedule: async () => {
      await click('09:00');
      await click(/Book meeting/);
      await see('Your meeting');
      await click('Cancel');
      assert.ok(await button('09:00').isEnabled());
    },
    'order-filters': async () => {
      await f.getByRole('combobox', { name: 'Status' }).click();
      await f.getByRole('listbox').getByText('Paid', { exact: true }).click();
      await p.keyboard.press('Escape');
      await see('3 results');
      await click('Reset');
      await see('6 results');
      await click('#8246');
      await f.getByRole('dialog').waitFor();
    },
    'registration-form': async () => {
      await f.getByLabel('Full name').fill('Ana');
      const email = f.getByLabel('Email');
      await email.fill('taken@example.com');
      await click('Create account');
      await see(/already in use/);
      await email.fill('new@example.com');
      await click('Create account');
      await see('Welcome, Ana');
    },
    shipment: async () => {
      const items = f.locator('.rs-timeline-item');
      assert.equal(await items.count(), 4);
      for (const item of await items.all()) {
        await item.evaluate(el => {
          const rect = selector => el.querySelector(selector).getBoundingClientRect();
          const dot = rect('.rs-timeline-item-dot');
          const tail = rect('.rs-timeline-item-tail');
          const row = rect('button');
          if (
            !dot.width ||
            Math.abs(dot.x + dot.width / 2 - tail.x - tail.width / 2) > 1 ||
            Math.abs(dot.y + dot.height / 2 - row.y - row.height / 2) > 1
          )
            throw Error('Timeline marker is off center');
        });
      }
      await click(/Sorting hub/);
      await status(/Sorting hub/);
      assert.match(await f.locator('.rs-timeline-item-active').innerText(), /Out for delivery/);
      await f.getByRole('combobox', { name: 'Parcel' }).click();
      await f.getByRole('option', { name: 'NL-48203' }).click();
      await status(/Delivered/);
      assert.match(await f.locator('.rs-timeline-item-active').innerText(), /Delivered/);
    },
    inbox: async () => {
      await f.getByLabel('Reply').fill('Thanks, Maya');
      await click('Send');
      await see('Thanks, Maya');
      await click('Resolve');
      await click('Reopen');
      await see('Thanks, Maya');
    },
    files: async () => {
      await click('Star Dune');
      await f.getByText('Starred', { exact: true }).click();
      assert.ok(await f.getByRole('radio', { name: 'Starred' }).isChecked());
      await click('Dune');
      await f.getByRole('dialog').waitFor();
    },
    'member-editor': async () => {
      await f.getByLabel('Search members').fill('Maya');
      await see('Maya Kim');
      assert.equal(await f.getByText('Ana Chen').count(), 0);
    },
    retention: async () => {
      await click(/May 1 · Week 0/);
      await status(/740 \/ 740/);
    },
    plans: async () => {
      await click('Choose Studio');
      await see(/240\.00/);
      await click('Confirm');
      await see(/Current plan: Studio/);
    },
    expenses: async () => {
      assert.ok(await button('Return').isDisabled());
      await f.getByLabel('Review note').fill('Missing receipt');
      await click('Return');
      await status(/Returned.*Missing receipt/);
      await click('Undo decision');
      await click('Approve');
      await status(/Approved/);
    },
    hiring: async () => {
      await click(/Ben Chen/);
      await click('Advance');
      await see(/Advance/);
      assert.ok(await button('Advance').isDisabled());
    },
    uptime: async () => {
      await click(/File storage/);
      await status(/Delayed sync/);
    },
    onboarding: async () => {
      await click('Continue');
      await f.getByLabel(/Email/).fill('alex@example.org');
      await click('Continue');
      await see(/alex@example\.org/);
      await click('Create workspace');
      await see('Workspace created');
    },
    deals: async () => {
      await f.getByRole('combobox', { name: 'Northwind' }).click();
      await f.getByRole('option', { name: 'Won' }).click();
      await status(/51,400/);
    },
    invoice: async () => {
      await f.getByLabel('Design direction', { exact: true }).press('ArrowUp');
      await status(/3,115\.80/);
      const download = p.waitForEvent('download');
      await click('CSV');
      assert.equal((await download).suggestedFilename(), 'INV-0184.csv');
    },
    'remote-select': async () => {
      const input = f.getByLabel('Find by name');
      await input.fill('retry');
      await click('Retry');
      await click(/Ana Chen/);
      await status(/ID 0/);
      await click('Clear');
      await see('Unassigned');
    },
    notifications: async () => {
      await f.locator('.rs-toggle-track').first().click();
      await status(/Unsaved/);
      await click('Save changes');
      await status(/All changes saved/);
    },
    'tree-permissions': async () => {
      await f.getByRole('combobox', { name: 'Departments' }).click();
      await f.getByRole('tree').getByText('Engineering', { exact: true }).click();
      await p.keyboard.press('Escape');
      await click('Save access');
      await status(/web.*data/);
      assert.doesNotMatch(await f.getByRole('status').innerText(), /infra/);
    },
    connections: async () => {
      await click('Connect');
      await click('Confirm');
      await see('3 connected');
    }
  };
  for (const item of catalog) {
    await t.test(item.id, async () => {
      await p.goto('/resources/blocks/?block=' + item.id, { waitUntil: 'domcontentloaded' });
      await f.locator('.rb-frame').waitFor();
      await workflows[item.id]();
      assert.deepEqual(errors.splice(0), []);
    });
  }
});

test('every block updates its tags, controls and illustrations when switching presets', async t => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const p = await browser.newPage({
    baseURL,
    viewport: { width: 1440, height: 950 },
    reducedMotion: 'reduce'
  });
  await p.route('**/*', r => (r.request().url().startsWith(baseURL) ? r.continue() : r.abort()));
  await p.goto('/resources/theme-builder/?block=shipment', { waitUntil: 'domcontentloaded' });
  const picker = p.getByLabel('Choose block');
  const block = p.frameLocator('article iframe').locator('.rb');
  await picker.waitFor();
  await block.waitFor();
  const preview = p.frame({ url: /\/resources\/preview\// });
  await preview.addStyleTag({ content: '* { transition: none !important }' });

  // Verify the colors painted by the block after each live preset change.
  const tag = ['.rs-tag'];
  const checks = {
    revenue: [tag, ['svg[role="img"] circle', 'fill']],
    wallet: [tag, ['.rb-bank', 'backgroundImage']],
    'project-board': [tag, ['.rs-badge']],
    cart: [tag],
    traffic: [['circle', 'stroke']],
    schedule: [tag],
    'order-filters': [tag],
    'registration-form': [['.rb-brand', 'backgroundImage']],
    shipment: [tag, ['polyline:last-of-type', 'stroke']],
    inbox: [tag, ['.rb-answer']],
    files: [['[aria-pressed="true"] svg', 'fill']],
    'member-editor': [tag],
    retention: [tag, ['.rb-cohort button']],
    plans: [tag, ['.rb-plan:nth-child(2)', 'borderTopColor']],
    expenses: [tag],
    hiring: [tag, ['.rs-rate', 'color']],
    uptime: [tag, ['.rs-stack > span[aria-hidden="true"]']],
    onboarding: [['.rs-avatar']],
    deals: [tag],
    invoice: [['.rs-toggle-track']],
    'remote-select': [tag],
    notifications: [['.rs-avatar svg', 'color'], ['.rs-toggle-track']],
    'tree-permissions': [tag],
    connections: [tag]
  };
  for (const { id } of catalog) {
    assert.ok(checks[id], 'Missing theme check for ' + id);
    const [old] = await block.elementHandles();
    await picker.selectOption(id);
    await old.waitForElementState('hidden');
    await block.waitFor();
    const sample = async name => {
      await p.getByRole('button', { name, exact: true }).click();
      const brand = await p.getByLabel('Brand HEX').inputValue();
      await preview.waitForFunction(
        hex => getComputedStyle(document.body).getPropertyValue('--rs-primary-500').trim() === hex,
        brand
      );
      return block.evaluate(
        (root, { id, probes }) =>
          probes.map(([selector, property = 'backgroundColor']) => {
            const element = root.querySelector(selector);
            if (!element) throw Error(`Missing ${selector} in ${id}`);
            return getComputedStyle(element)[property];
          }),
        { id, probes: checks[id] }
      );
    };
    const iris = await sample('Iris');
    const grove = await sample('Grove');
    checks[id].forEach(([selector], i) => assert.notEqual(iris[i], grove[i], id + ' ' + selector));
  }

  // Changing only the success color must leave pending and refunded orders alone.
  await picker.selectOption('order-filters');
  const tags = block.locator('.rs-tag');
  await tags.filter({ hasText: 'Refunded' }).first().waitFor();
  const payments = () =>
    tags.evaluateAll(nodes =>
      Object.fromEntries(
        nodes.map(node => [node.textContent, getComputedStyle(node).backgroundColor])
      )
    );
  const before = await payments();
  const success = p.getByLabel('Success HEX');
  await success.fill('#123456');
  await success.press('Enter');
  await preview.waitForFunction(
    () =>
      getComputedStyle(document.body).getPropertyValue('--rs-state-success').trim() === '#123456'
  );
  assert.deepEqual(await payments(), { ...before, Paid: 'rgb(18, 52, 86)' });
});

for (const engine of [chromium, firefox, webkit]) {
  test(engine.name() + ' narrow block previews keep content and table columns in view', async t => {
    const browser = await engine.launch();
    t.after(() => browser.close());
    const p = await browser.newPage({ baseURL, viewport: { width: 320, height: 900 } });
    await p.addInitScript(() => {
      window.addEventListener('message', e => {
        if (e.data === 'rs-ready') window.ready = true;
      });
    });
    await p.goto('/resources/preview/');
    await p.waitForFunction(() => window.ready);
    for (const { id } of catalog) {
      const old = await p.locator('.rb-frame').elementHandles();
      await p.evaluate(scene => {
        window.postMessage(
          { kind: 'rs-preview', scene, mode: 'dark', dir: 'ltr' },
          location.origin
        );
      }, id);
      if (old.length) await old[0].waitForElementState('hidden');
      const block = p.locator('.rb');
      await block.waitFor();
      if (id === 'remote-select') await block.getByText('Ana Chen').waitFor();
      const clipped = await block.evaluate(async root => {
        await document.fonts.ready;
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        const issues = [];
        for (const el of [root, ...root.querySelectorAll('.rb-scroll,.rs-stack,.rs-list')]) {
          if (el.scrollWidth > el.clientWidth + 1) issues.push(el.className);
        }
        for (const cell of root.querySelectorAll('[role="gridcell"]')) {
          const grid = cell.closest('[role="grid"]').getBoundingClientRect();
          const rect = cell.getBoundingClientRect();
          if (rect.left < grid.left - 1 || rect.right > grid.right + 1) issues.push(cell.innerText);
        }
        return issues;
      });
      assert.deepEqual(clipped, [], id);
    }
  });
}
