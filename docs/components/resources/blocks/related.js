/* eslint-disable @typescript-eslint/no-require-imports -- Shared by Next.js and the CommonJS documentation generators. */
const kebabCase = require('lodash/kebabCase');
const catalog = require('../../../public/react/blocks/index.json');

function componentPath(name) {
  if (name === 'Schema') return 'form';
  if (name === 'RadioGroup') return 'radio';
  return kebabCase(name);
}

// Prefer examples in which the component is central to the workflow.
function relatedBlocks(page) {
  const rank = b => b.components.findIndex(c => componentPath(c) === page);
  return catalog.filter(b => rank(b) >= 0).sort((a, b) => rank(a) - rank(b));
}
module.exports = { componentPath, relatedBlocks };
