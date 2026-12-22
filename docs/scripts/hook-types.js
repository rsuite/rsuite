const path = require('node:path');
const ts = require('typescript');

const root = path.resolve(__dirname, '../..');

// Keep examples independent of the benchmark prompts. The contract test compiles
// each one with the public export from this checkout.
const guides = {
  useAsyncSearch: {
    description:
      'Pass one options object. The search callback receives { query, signal }. Changing the query replaces the previous request. Debounce the query before passing it to the hook if needed.',
    related: ['AsyncSearchContext', 'UseAsyncSearchReturn'],
    example: `export function useCatalog<T>(query: string, load: (term: string, signal: AbortSignal) => Promise<T[]>) {
  const { items, loading, error, reload } = useAsyncSearch<T>({
    query,
    enabled: query.length > 0,
    search: ({ query, signal }) => load(query, signal)
  });
  return { items, loading, error, reload };
}`
  },
  useBreakpointValue: {
    description:
      'Return the value for the last matching breakpoint, or defaultValue if none match.',
    related: ['Query'],
    example: `export function useColumns() {
  return useBreakpointValue({ sm: 2, lg: 4 }, { defaultValue: 1 });
}`
  },
  useClipboard: {
    description:
      'Copy text in a secure browser context. Feedback resets after 2000 ms by default. Set timeout to 0 for a manual reset.',
    example: `export function useCopyLink(url: string) {
  const { copy, copied, error, reset } = useClipboard({ timeout: 1500 });
  return { copyLink: () => copy(url), copied, error, reset };
}`
  },
  useDialog: {
    description:
      'Use inside CustomProvider. Await confirm for a boolean or prompt for text or false on cancel. A missing dialog container can resolve to undefined.',
    related: ['AlertOptions', 'ConfirmOptions', 'PromptOptions', 'OpenOptions'],
    example: `export function useConfirmDiscard() {
  const dialog = useDialog();
  return async () => (await dialog.confirm('Discard changes?', { severity: 'warning' })) === true;
}`
  },
  useLocaleSearch: {
    description:
      'Filter local items with locale-aware text matching. The default match is contains. Supply dependencies for values captured by getText.',
    related: ['LocaleSearchMatch', 'UseLocaleSearchReturn', 'UseAsyncSearchReturn'],
    example: `export function useCityNames(items: readonly string[], query: string) {
  const result = useLocaleSearch({ items, query, getText: city => city, match: 'startsWith' });
  return result.items;
}`
  },
  useMediaQuery: {
    description:
      'Return one boolean per query in input order, even for a single query. Pass false as the second argument to disable subscriptions.',
    related: ['Query'],
    example: `export function useReducedMotion() {
  const [reduced] = useMediaQuery('(prefers-reduced-motion: reduce)');
  return reduced;
}`
  },
  useToaster: {
    description:
      'Use inside CustomProvider. Await push to obtain the toast key if a toast was added. Use remove with that key or clear all toasts.',
    related: ['ToastContainerProps', 'PlacementType'],
    imports: ['Message'],
    example: `export function useSavedNotice() {
  const toaster = useToaster();
  return () => toaster.push(<Message type="success">Saved</Message>, { duration: 3000 });
}`
  }
};

function createHookDocuments(hooks) {
  const entry = path.join(root, 'src/index.tsx');
  const program = ts.createProgram([entry], {
    noEmit: true,
    strict: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ESNext,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    jsx: ts.JsxEmit.React,
    esModuleInterop: true,
    types: [],
    baseUrl: root,
    // A docs-only install keeps React's type declarations under docs/.
    paths: {
      '@/*': ['src/*'],
      react: ['node_modules/@types/react', 'docs/node_modules/@types/react']
    }
  });
  const checker = program.getTypeChecker();
  const sdk = checker.getSymbolAtLocation(program.getSourceFile(entry));
  const exports = new Map(checker.getExportsOfModule(sdk).map(s => [s.name, s]));
  const flags = ts.TypeFormatFlags.NoTruncation;
  const documents = {};

  for (const { id, name } of hooks) {
    const guide = guides[name];
    const exported = exports.get(name);
    if (!guide || !exported) throw new Error('Missing guide or SDK export for ' + name);
    const symbol =
      exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
    const node = symbol.valueDeclaration;
    const signatures = checker.getTypeOfSymbolAtLocation(symbol, node).getCallSignatures();
    if (signatures.length !== 1) throw new Error('Expected one call signature for ' + name);
    const [signature] = signatures;
    const format = type => checker.typeToString(type, node, flags);

    function describe(type) {
      const result = { type: format(type) };
      if (type.flags & ts.TypeFlags.Any) throw new Error('Unresolved type for ' + name);
      if (checker.isArrayType(type) || !(type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Union)))
        return result;
      const fields = type
        .getProperties()
        .filter(field => field.valueDeclaration || field.declarations?.length);
      if (fields.length) {
        result.properties = Object.fromEntries(
          fields.map(field => {
            const declaration = field.valueDeclaration || field.declarations[0];
            return [
              field.name,
              {
                type:
                  field.declarations?.length === 1 && declaration.type
                    ? declaration.type.getText()
                    : format(checker.getTypeOfSymbolAtLocation(field, node)),
                isRequired: !(field.flags & ts.SymbolFlags.Optional),
                description: ts.displayPartsToString(field.getDocumentationComment(checker))
              }
            ];
          })
        );
      }
      return result;
    }

    const parameters = signature.parameters.map(param => {
      const decl = param.valueDeclaration;
      const type = checker.getTypeOfSymbolAtLocation(param, node);
      return {
        name: param.name,
        isRequired: !decl.questionToken && !decl.initializer,
        ...(param.name === 'options'
          ? describe(checker.getNonNullableType(type))
          : { type: format(type) })
      };
    });

    // Some related types are local to a parameter's module (e.g. PlacementType
    // in ToastContainerProps). Resolve those in the module that declares them.
    const definitions = {};
    const scopes = [node];
    for (const typeName of guide.related || []) {
      const ref =
        scopes
          .map(scope => checker.resolveName(typeName, scope, ts.SymbolFlags.Type, false))
          .find(Boolean) || exports.get(typeName);
      const target = ref?.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(ref) : ref;
      const decl = target?.declarations?.[0];
      if (!decl) throw new Error('Missing type ' + typeName + ' for ' + name);
      scopes.push(decl);
      definitions[typeName] = decl.getText().replace(/^export /, '');
    }
    const detail = {
      description: guide.description,
      signature: name + checker.signatureToString(signature, node, flags),
      parameters,
      returns: describe(signature.getReturnType()),
      definitions,
      example:
        'import { ' +
        [name, ...(guide.imports || [])].join(', ') +
        " } from 'rsuite';\n\n" +
        guide.example
    };
    if (JSON.stringify(detail).includes('import(')) throw new Error('Nonportable type in ' + name);
    documents[id] = { [name]: detail };
  }
  return documents;
}

module.exports = { createHookDocuments };
