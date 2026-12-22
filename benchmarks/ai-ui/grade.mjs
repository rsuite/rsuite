import ts from 'typescript';
import { join } from 'node:path';
import { directory, tasks } from './tasks.mjs';
import buildPage from './build.mjs';

const config = ts.getParsedCommandLineOfConfigFile(
  join(directory, 'tsconfig.json'),
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: d => {
      throw new Error(String(d.messageText));
    }
  }
);
if (config.errors.length) throw new Error(String(config.errors[0].messageText));

export function validateSource(task, code) {
  if (typeof code !== 'string' || !code.trim() || code.length > 100000)
    throw new Error('Expected one App.tsx file');
  if (/@ts-(?:ignore|nocheck|expect-error)|@jsxImportSource|\/\/\/\s*<reference/i.test(code))
    throw new Error('Type checking directives are not allowed');
  const ast = ts.createSourceFile('App.tsx', code, ts.ScriptTarget.Latest, true);
  const components = new Set();
  function visit(node) {
    if (ts.isImportDeclaration(node)) {
      const name = node.moduleSpecifier.text;
      if (!['./types', 'rsuite', 'react'].includes(name))
        throw new Error('Unsupported import ' + name);
      const bindings = node.importClause?.namedBindings;
      if (name === 'rsuite' && !node.importClause?.isTypeOnly && bindings) {
        if (ts.isNamespaceImport(bindings)) {
          for (const key of tasks[task].requires)
            if (code.includes(bindings.name.text + '.' + key)) components.add(key);
        } else
          for (const spec of bindings.elements)
            if (!spec.isTypeOnly) components.add((spec.propertyName || spec.name).text);
      }
    }
    if (
      ts.isImportEqualsDeclaration(node) ||
      ts.isMetaProperty(node) ||
      ts.isImportTypeNode(node) ||
      (ts.isExportDeclaration(node) && node.moduleSpecifier) ||
      node.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isCallExpression(node) && node.expression.getText(ast) === 'require')
    ) {
      throw new Error('Only static imports are supported');
    }
    ts.forEachChild(node, visit);
  }
  visit(ast);
  for (const key of tasks[task].requires)
    if (!components.has(key)) throw new Error('Missing RSuite import ' + key);
}

export function typecheck(task, code) {
  const host = ts.createCompilerHost(config.options);
  const read = host.readFile;
  const path = join(directory, task, 'App.tsx');
  host.readFile = file => (file === path ? code : read(file));
  const program = ts.createProgram(
    [join(directory, task, 'host.tsx'), join(directory, '../../src/global.d.ts')],
    config.options,
    host
  );
  if (program.getSourceFile(path)?.text !== code)
    throw new Error('Candidate was not loaded by TypeScript');
  const errors = ts.getPreEmitDiagnostics(program);
  return errors
    .slice(0, 6)
    .map(d => ({ code: d.code, message: ts.flattenDiagnosticMessageText(d.messageText, ' ') }));
}

export async function prepare(task, code) {
  try {
    validateSource(task, code);
  } catch (error) {
    return { stage: 'format', error: error.message };
  }
  const diagnostics = typecheck(task, code);
  if (diagnostics.length) return { stage: 'types', diagnostics, error: diagnostics[0].message };
  try {
    return { html: await buildPage(task, code) };
  } catch (error) {
    return { stage: 'build', error: error.message.slice(0, 800) };
  }
}

export async function assess(browser, html) {
  const context = await browser.newContext({
    offline: true,
    serviceWorkers: 'block',
    acceptDownloads: false,
    locale: 'en-US',
    timezoneId: 'Asia/Shanghai'
  });
  try {
    await context.route('**/*', route => route.abort());
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', error => faults.push(error.message));
    context.on('page', popup => {
      faults.push('Unexpected popup');
      void popup.close();
    });
    await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const report = page.locator('#report[data-result]');
    await report.waitFor({ state: 'attached', timeout: 20000 });
    const checks = (await report.textContent()).trim().split('\n');
    const failed = checks.find(line => line.startsWith('FAIL '));
    if (
      !faults.length &&
      !failed &&
      checks.every(line => line.startsWith('PASS ')) &&
      (await report.getAttribute('data-result')) === 'pass'
    )
      return { stage: 'pass', checks };
    return { stage: 'workflow', checks, error: faults[0] || failed || 'Incomplete report' };
  } catch (error) {
    if (!browser.isConnected()) throw error;
    return { stage: 'workflow', error: error.message.slice(0, 800) };
  } finally {
    await context.close();
  }
}

export async function grade(browser, task, code) {
  const result = await prepare(task, code);
  return result.html ? assess(browser, result.html) : result;
}

export function matches(result, expected) {
  return expected
    ? result.stage === 'workflow' && result.error.startsWith('FAIL ' + expected)
    : result.stage === 'pass';
}
