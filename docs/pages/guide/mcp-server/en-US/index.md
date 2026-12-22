# MCP Server

Access React Suite component information directly in your AI coding assistant.

## What is MCP?

The [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) is an open standard for connecting AI assistants to trusted sources of documentation and code. For React Suite users, this means you get answers that are accurate, up-to-date, and directly reference the official component APIs.

## Why use MCP?

AI coding assistants often hallucinate component props, provide outdated examples, or cite non-existent documentation. The React Suite MCP server solves these problems by:

- Providing real, direct access to component props and types
- Using official React Suite component definitions
- Offering accurate TypeScript information for better code completion
- Enabling intelligent component search and discovery

## Installation and setup

The sections below detail how to set up the React Suite MCP in popular agentic coding environments.

### Windsurf

1. Navigate to "Settings" > "Windsurf Settings" > "Cascade"
2. Click the "Manage MCPs" button, then click the "View raw config" button
3. Add the following to the MCP configuration file:

```json
{
  "mcpServers": {
    "rsuite": {
      "command": "npx",
      "args": ["-y", "@rsuite/mcp@latest"]
    }
  }
}
```

### Cursor

1. Navigate to "Settings" > "MCP"
2. Click "Add new global MCP server"
3. Add the following to the MCP configuration file:

```json
{
  "mcpServers": {
    "rsuite": {
      "command": "npx",
      "args": ["-y", "@rsuite/mcp@latest"]
    }
  }
}
```

### VS Code

1. Create a `.vscode/mcp.json` file in your workspace
2. Add the following to the MCP configuration file:

```json
{
  "servers": {
    "rsuite": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "@rsuite/mcp@latest"]
    }
  }
}
```

### JetBrains IDEs

Open the MCP configuration (Settings -> Tools -> AI Assistant -> Model Context Protocol (MCP)) and add the following:

- **Name**: React Suite MCP
- **Command**: `npx`
- **Arguments**: `-y @rsuite/mcp@latest`

Click OK and Apply.

### Zed

You can add the React Suite MCP server to Zed as a custom server:

Search for `agent: add context server` in the Command Palette and add the following:

```json
{
  "rsuite-mcp-server": {
    "command": {
      "path": "npx",
      "args": ["-y", "@rsuite/mcp@latest"]
    },
    "env": {}
  }
}
```

### Claude Code

Claude Code is Anthropic's agentic coding tool that runs in your terminal.

You can add the React Suite MCP server to Claude Code via the command line:

```bash
claude mcp add rsuite-mcp -- npx -y @rsuite/mcp@latest
```

By default, this installs the MCP server to local-scope of the project you are working on.

If you want the MCP server to always be available to all projects on your machine, you would install it to user-scope:

```bash
claude mcp add rsuite-mcp -s user -- npx -y @rsuite/mcp@latest
```

### Trae

1. Navigate to "AI Management" > "MCP"
2. Click "Add Manually"
3. Add the following to the MCP configuration file:

```json
{
  "mcpServers": {
    "rsuite": {
      "command": "npx",
      "args": ["-y", "@rsuite/mcp@latest"]
    }
  }
}
```

## Usage

Once configured, you can ask your AI assistant questions about React Suite components:

```
What props does the Button component accept?
Show me all input-related components
What's the appearance type for Button?
Find components with "picker" in the name
```

## Available Tools

| Tool Name               | Description                                        |
| ----------------------- | -------------------------------------------------- |
| **get_component_props** | Get detailed props for specific components         |
| **list_components**     | List all available components with optional search |
| **list_hooks**          | List all React Suite custom hooks                  |
| **get_hook**            | Read a hook signature, types and example           |
| **list_recipes**        | Rank workflows for an English or Chinese request  |
| **find_recipe**         | Get a unique workflow and its TSX in one call    |
| **get_recipe**          | Read a standalone TSX component for one workflow  |
| **search_components**   | Search components by name or functionality         |

To inspect a component's types, call `get_component_props` with
`{"componentId":"Table.Cell","compact":true}`. A compact result keeps
types, required flags, defaults and selected validation notes. Omit
`compact` for all descriptions. Component names such as `Col` resolve
through the documentation index.

Call `get_hook` with `{"hookId":"useAsyncSearch"}` or `{"hookId":"use-async-search"}`.
The tool and the `rsuite://hook/use-async-search` resource return the same
signature, parameters, return fields, related types and TypeScript example.

## Find a workflow

Call `find_recipe` with `{"query":"Debounce the search and cancel stale requests"}`
to read the matching workflow in one call. A unique result includes
the TSX in `code`. A broad request like `{"query":"Table"}` returns
candidate summaries in `matches` without loading source. If nothing
matches, the tool returns `{"matches":[]}`.

### Browse summaries and select an ID

Call `list_recipes` with
`{"query":"Debounce the search and cancel stale requests","limit":1}`.
The top summary includes `SelectPicker` and `useAsyncSearch`. You can also
search by API name. Omit `limit` for all matches or omit both parameters
for the [catalog](/react/recipes/index.json) without source code.

Call `get_recipe` with `{"recipeId":"remote-select"}` or pass the returned
`id` directly as `{"id":"remote-select"}`. Supply only one of these fields.
The resource `rsuite://recipe/remote-select` also returns the source in `code`.
Supply a search function that accepts a query and an `AbortSignal`, plus
a callback for the selected ID.

## Common issues

### I've installed the MCP but there are errors in connection

1. Ensure Node.js 18+ is installed
2. Verify the JSON syntax in your configuration file
3. Check that `@rsuite/mcp` is accessible via npx

### I've installed the MCP but it's not being used when I ask questions

1. Restart your AI client after configuration
2. Try asking specific questions about React Suite components
3. Check the MCP client logs for connection status
