const fs = require('node:fs');
const path = require('node:path');
const { portableBlock } = require('../components/resources/blocks/portable');
const catalog = require('../public/react/blocks/index.json');
const { dependencies } = require('../package.json');

const source = path.join(__dirname, '../public/react/blocks');
const read = id => fs.readFileSync(path.join(source, id + '.tsx'), 'utf8');
const kit = read('kit');

function itemFor({ id, title, description, group }) {
  const tsx = portableBlock(read(id), kit);
  const packages = ['rsuite', ...(tsx.includes("from 'react-icons/") ? ['react-icons'] : [])];
  return {
    $schema: 'https://ui.shadcn.com/schema/registry-item.json',
    name: id,
    type: 'registry:block',
    title,
    description,
    categories: [group],
    dependencies: packages.map(name => name + '@' + dependencies[name]),
    files: [
      {
        path: 'registry/rsuite/' + id + '.tsx',
        type: 'registry:component',
        content: tsx.replace(
          "'use client';",
          "'use client';\n\nimport 'rsuite/dist/rsuite-no-reset.min.css';"
        )
      }
    ],
    docs: 'https://rsuitejs.com/resources/blocks/?block=' + id
  };
}

function generateRegistry(out) {
  fs.mkdirSync(out, { recursive: true });
  const write = (name, data) =>
    fs.writeFileSync(path.join(out, name + '.json'), JSON.stringify(data, null, 2) + '\n');
  const items = catalog.map(block => {
    const { $schema, ...item } = itemFor(block);
    write(item.name, { $schema, ...item });
    return { ...item, files: item.files.map(({ path, type }) => ({ path, type })) };
  });
  write('registry', {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'rsuite',
    homepage: 'https://rsuitejs.com',
    items
  });
}

if (require.main === module) generateRegistry(path.join(__dirname, '../public/r'));
module.exports = { generateRegistry };
