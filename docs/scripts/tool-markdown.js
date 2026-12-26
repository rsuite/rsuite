const { relatedBlocks } = require('../components/resources/blocks/related');
const setup = require('../utils/agent-setup.json');
const stdio = [setup.stdio.command, ...setup.stdio.args].join(' ');
const blocks = require('../public/react/blocks/index.json');

// Static equivalents of the interactive panels for page Markdown and llms-full.txt.
module.exports = function toolMarkdown(name) {
  switch (name) {
    case 'compare-teams':
      return [
        '| Team | Pending / total | Share |',
        '| --- | ---: | ---: |',
        '| Engineering | 12 / 96 | 12.5% |',
        '| Design | 9 / 24 | 37.5% |',
        '| Operations | 5 / 50 | 10% |'
      ].join('\n');
    case 'access-scope':
      return 'Selecting Design grants access to Lin Ran and Zhou Ming. Fang Wen is inactive and excluded.';
    case 'assign-reviewer':
      return 'Lin Ran (lin@design.example) has ID 0. Lin Ran (lin@ops.example) has ID 27. Clearing the field sets reviewerId to null.';
    case 'block-library':
      return blocks
        .map(
          ({ id, title, description, implementation }) =>
            '- [' +
            title +
            '](https://rsuitejs.com/resources/blocks/?block=' +
            id +
            ') · [Registry](https://rsuitejs.com/r/' +
            id +
            '.json) · [TSX](https://rsuitejs.com/react/blocks/' +
            id +
            '.tsx) · [Shared UI](https://rsuitejs.com/react/blocks/kit.tsx) — ' +
            description +
            ' ' +
            implementation[0]
        )
        .join('\n');
    case 'ai-setup':
      return [
        '- Codex: `' + setup.codex + stdio + '`',
        '- Claude Code: `' + setup.claude + stdio + '`',
        '- Cursor (.cursor/mcp.json) and Windsurf (mcp_config.json): merge `' +
          JSON.stringify({ mcpServers: { rsuite: setup.stdio } }) +
          '`.',
        'Test find_recipe with “Debounce the search and cancel stale requests”. Expect remote-select.'
      ].join('\n');
    case 'ai-rules':
      return setup.rule;
    case 'theme-builder':
      return 'Open https://rsuitejs.com/resources/theme-builder/ to configure a theme. Save theme.css alongside theme.tsx and wrap your application in AppTheme. Import theme.json to resume editing. Choose Blocks to preview and download a themed example.';
  }
};

module.exports.practiceMarkdown = function practiceMarkdown(page) {
  const links = relatedBlocks(page).map(
    b => '- [' + b.title + '](https://rsuitejs.com/resources/blocks/?block=' + b.id + ')'
  );
  return links.length ? '\n\n## In practice\n\n' + links.join('\n') + '\n' : '';
};
