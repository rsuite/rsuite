import ts from 'typescript';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root } from './tasks.mjs';
import { snapshot } from './snapshot.mjs';

const aliases = {
  'Dropdown.Item': 'DropdownMenuItem',
  'Form.Label': 'FormControlLabel',
  'Form.Text': 'FormHelpText',
  'Steps.Item': 'StepItem',
  'Tabs.Tab': 'Tab'
};
const callbacks = new Set(['onChange', 'onCascadeChange', 'formatter']);

// Only compare types with a shared vocabulary. Avoid guessing how a prose
// type, an unbound generic or a React component maps to the public SDK.
function documentedType(name, text) {
  text = text.replaceAll('〡', '|');
  if (callbacks.has(name)) {
    const file = ts.createSourceFile('callback.ts', 'type Fn = ' + text, ts.ScriptTarget.Latest);
    const fn = file.statements[0]?.type;
    if (file.parseDiagnostics.length || !fn || !ts.isFunctionTypeNode(fn)) return;
    const first = fn.parameters[0];
    text = first?.type?.getText(file);
    if (text && first.questionToken) text += ' | undefined';
  }
  if (!text || !/^(?:string|number|boolean|Date|null|undefined|readonly|[\s|,[\]()])+$/.test(text))
    return;
  const file = ts.createSourceFile('prop.ts', 'type Prop = ' + text, ts.ScriptTarget.Latest);
  if (!file.parseDiagnostics.length && file.statements.length === 1) return text;
}

function supported(checker, type) {
  if (type.isUnion()) return type.types.every(t => supported(checker, t));
  if (checker.isArrayType(type) || checker.isTupleType(type)) {
    return checker.getTypeArguments(type).every(t => supported(checker, t));
  }
  return (
    !!(
      type.flags &
      (ts.TypeFlags.String |
        ts.TypeFlags.Number |
        ts.TypeFlags.BooleanLike |
        ts.TypeFlags.Null |
        ts.TypeFlags.Undefined)
    ) || type.getSymbol()?.name === 'Date'
  );
}

export function auditTypes(docs) {
  const names = JSON.parse(docs.get('/api/types/index')).components;
  const records = [];
  const declarations = ['import type * as SDK from "./src/index";'];
  let definitions = 0;
  for (const id of names) {
    const components = JSON.parse(docs.get('/api/types/' + id));
    for (const [name, { props }] of Object.entries(components)) {
      const propsName =
        (aliases[name] ?? name.replace(/^(Animation|Table)\./, '').replaceAll('.', '')) + 'Props';
      const owner = declarations.length;
      declarations.push('type P' + definitions++ + ' = SDK.' + propsName + ';');
      for (const [prop, detail] of Object.entries(props)) {
        const expected = documentedType(prop, detail.type);
        const index = declarations.length;
        records.push({ id, name, prop, owner, index, expected });
        if (expected) declarations.push('type D' + index + ' = ' + expected + ';');
      }
    }
  }

  // Instantiate the exported props interfaces with their public defaults.
  // The virtual source stays in memory and uses this checkout's tsconfig.
  const file = join(root, '__rsuite_api_audit.ts');
  const config = ts.getParsedCommandLineOfConfigFile(
    join(root, 'tsconfig.json'),
    { noEmit: true },
    ts.sys
  );
  const host = ts.createCompilerHost(config.options);
  const read = host.readFile;
  host.readFile = path => (path === file ? declarations.join('\n') : read(path));
  const program = ts.createProgram([file, join(root, 'src/global.d.ts')], config.options, host);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(file);
  if (source.statements.length !== declarations.length)
    throw new Error('Invalid audit declarations');
  const typeAt = index => checker.getTypeFromTypeNode(source.statements[index].type);
  const issues = [];
  const skipped = { document: 0, component: 0, property: 0, unsupported: 0 };
  let checked = 0;
  for (const { name, prop, id, owner, index, expected } of records) {
    const props = typeAt(owner);
    if (props.flags & ts.TypeFlags.Any) {
      skipped.component++;
      continue;
    }
    const member = props.getProperty(prop);
    if (!member) {
      skipped.property++;
      continue;
    }
    if (!expected) {
      skipped.document++;
      continue;
    }
    let actual = checker.getTypeOfSymbolAtLocation(member, source);
    if (callbacks.has(prop)) {
      const signatures = checker.getNonNullableType(actual).getCallSignatures();
      const param = signatures.length === 1 && signatures[0].parameters[0];
      if (!param) {
        skipped.unsupported++;
        continue;
      }
      actual = checker.getTypeOfSymbolAtLocation(param, source);
    } else if (member.flags & ts.SymbolFlags.Optional) {
      actual = checker.getNonOptionalType(actual);
    }
    const doc = typeAt(index);
    if (!supported(checker, actual) || !supported(checker, doc)) {
      skipped.unsupported++;
      continue;
    }
    const parts = actual.isUnion() ? actual.types : [actual];
    const relevant = parts.filter(
      t =>
        callbacks.has(prop) ||
        !(member.flags & ts.SymbolFlags.Optional) ||
        !(t.flags & ts.TypeFlags.Undefined)
    );
    checked++;
    if (
      !checker.isTypeAssignableTo(doc, actual) ||
      !relevant.every(t => checker.isTypeAssignableTo(t, doc))
    ) {
      const format = t =>
        checker.typeToString(
          t,
          undefined,
          ts.TypeFormatFlags.InTypeAlias | ts.TypeFormatFlags.NoTruncation
        );
      issues.push({ id, name, prop, document: expected, sdk: relevant.map(format).join(' | ') });
    }
  }
  if (!checked) throw new Error('No comparable SDK props');
  return { documents: names.length, definitions, props: records.length, checked, skipped, issues };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = auditTypes(snapshot().docs);
  if (process.argv.includes('--json')) console.log(JSON.stringify(result, null, 2));
  else {
    console.log(
      'Compared',
      result.checked,
      'of',
      result.props,
      'documented props across',
      result.documents,
      'documents. Skipped:',
      result.skipped
    );
    for (const issue of result.issues)
      console.log(issue.name + '.' + issue.prop, issue.document, '->', issue.sdk);
    console.log(result.issues.length, 'type differences');
  }
  if (result.issues.length) process.exitCode = 1;
}
