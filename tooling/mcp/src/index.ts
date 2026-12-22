#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import { RSuiteService } from './rsuite-service.js';
import type { ComponentProp } from './types.js';

// Apply the projection at serialization time, leaving cached records intact.
function compactProp(key: string, value: ComponentProp) {
  if (typeof value?.isRequired !== 'boolean' || typeof value.type !== 'string') return value;
  const { type, defaultValue, isRequired, description } = value;
  return {
    type,
    defaultValue,
    isRequired: isRequired || undefined,
    description: ['model', 'onSubmit', 'value', 'onChange', 'onCascadeChange'].includes(key)
      ? description
      : undefined
  };
}

class RSuiteMCPServer {
  private server: Server;
  private rsuite: RSuiteService;

  constructor() {
    this.server = new Server(
      {
        name: '@rsuite/mcp',
        version: '1.0.0',
      },
      {
        capabilities: {
          resources: {},
          tools: {},
        },
      }
    );

    // Read configuration from environment variables
    const config = {
      baseUrl: process.env.RSUITE_MCP_BASE_URL,
      version: process.env.RSUITE_MCP_VERSION,
    };

    this.rsuite = new RSuiteService(config);
    this.setupHandlers();
  }

  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'get_component_props',
            description: 'Get props definition for a specific RSuite component',
            inputSchema: {
              type: 'object',
              properties: {
                componentId: {
                  type: 'string',
                  description: 'Component ID or name, e.g. "button", "Col", "Table.Cell"',
                },
                componentName: {
                  type: 'string',
                  description: 'Specific component name within the file (optional)',
                },
                compact: {
                  type: 'boolean',
                  description: 'Use true for types, required props, defaults and key validation notes. Omit for full descriptions.',
                },
              },
              required: ['componentId'],
            },
          },
          {
            name: 'list_components',
            description: 'List all available RSuite components',
            inputSchema: {
              type: 'object',
              properties: {
                search: {
                  type: 'string',
                  description: 'Search query to filter components (optional)',
                },
              },
            },
          },
          {
            name: 'list_hooks',
            description: 'List available RSuite hook IDs. Use get_hook to inspect a signature.',
            inputSchema: {
              type: 'object',
              properties: {},
            },
          },
          {
            name: 'get_hook',
            description: 'Get the call signature, parameters, return value, types and TypeScript example for an RSuite hook.',
            inputSchema: {
              type: 'object',
              properties: {
                hookId: { type: 'string', description: 'Hook name or ID, e.g. useAsyncSearch or use-async-search' },
              },
              required: ['hookId'],
            },
          },
          {
            name: 'list_recipes',
            description: 'Rank tested RSuite workflows for an English or Chinese request. Returns summaries with component names. Fetch source separately with get_recipe.',
            inputSchema: {
              type: 'object',
              properties: {
                query: { type: 'string', description: 'Describe a task or list API names, e.g. "Edit a row in a dialog", "远程搜索" or "Table Modal". Omit for the catalog.' },
                limit: { type: 'integer', minimum: 1, description: 'Maximum summaries to return. Omit for all matches.' },
              },
            },
          },
          {
            name: 'find_recipe',
            description: 'Find a workflow and get its TSX in one call. A unique match returns the recipe with code. Otherwise matches contains summaries only. Refine the query or use get_recipe with a selected ID.',
            inputSchema: {
              type: 'object',
              properties: {
                query: { type: 'string', minLength: 1, description: 'English or Chinese task description, or a combination of component and hook names.' },
              },
              required: ['query'],
              additionalProperties: false,
            },
          },
          {
            name: 'get_recipe',
            description: 'Read a standalone React TypeScript workflow. Pass the id returned by list_recipes as recipeId or id.',
            inputSchema: {
              type: 'object',
              properties: {
                recipeId: { type: 'string', minLength: 1, description: 'Recipe ID, e.g. "remote-select"' },
                id: { type: 'string', minLength: 1, description: 'Alias for recipeId. Supply only one.' },
              },
              minProperties: 1,
              maxProperties: 1,
              additionalProperties: false,
            },
          },
          {
            name: 'search_components',
            description: 'Search for components by name or keyword',
            inputSchema: {
              type: 'object',
              properties: {
                query: {
                  type: 'string',
                  description: 'Search query',
                },
              },
              required: ['query'],
            },
          },
        ],
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'get_component_props': {
            const { componentId, componentName, compact } = args ?? {};
            if (typeof componentId !== 'string' || !componentId.trim()) throw new Error('Expected a componentId string');
            if (componentName !== undefined && typeof componentName !== 'string') throw new Error('Expected a componentName string');
            if (compact !== undefined && typeof compact !== 'boolean') throw new Error('Expected a compact boolean');

            const props = await this.rsuite.getComponentProps(componentId, componentName);

            return {
              content: [
                {
                  type: 'text',
                  text: compact && !/^use(?:-|[A-Z])/.test(componentId)
                    ? JSON.stringify(props, compactProp)
                    : JSON.stringify(props, null, 2),
                },
              ],
            };
          }

          case 'list_components': {
            const { search } = args as { search?: string };

            let components: string[];
            if (search) {
              components = await this.rsuite.searchComponents(search);
            } else {
              components = await this.rsuite.getAllComponents();
            }

            return {
              content: [
                {
                  type: 'text',
                  text: `Available RSuite components${search ? ` (filtered by "${search}")` : ''}:\n\n${components.map(c => `- ${c}`).join('\n')}`,
                },
              ],
            };
          }

          case 'get_hook': {
            if (typeof args?.hookId !== 'string' || !args.hookId.trim()) {
              throw new Error('Expected a hookId string');
            }
            const hook = await this.rsuite.getHook(args.hookId);
            return { content: [{ type: 'text', text: JSON.stringify(hook, null, 2) }] };
          }

          case 'list_hooks': {
            const hooks = await this.rsuite.getAllHooks();

            return {
              content: [
                {
                  type: 'text',
                  text: `Available RSuite hooks:\n\n${hooks.map(h => `- ${h}`).join('\n')}`,
                },
              ],
            };
          }

          case 'list_recipes': {
            const query = args?.query;
            if (query !== undefined && typeof query !== 'string') throw new Error('Expected a query string');
            const limit = args?.limit;
            if (limit !== undefined && (typeof limit !== 'number' || !Number.isSafeInteger(limit) || limit < 1))
              throw new Error('Expected a positive integer limit');
            const recipes = await this.rsuite.listRecipes(query, limit);
            return { content: [{ type: 'text', text: JSON.stringify(recipes) }] };
          }

          case 'find_recipe': {
            if (typeof args?.query !== 'string' || Object.keys(args).some(key => key !== 'query')) {
              throw new Error('Expected only a query string');
            }
            const result = await this.rsuite.findRecipe(args.query);
            return { content: [{ type: 'text', text: JSON.stringify(result) }] };
          }

          case 'get_recipe': {
            const recipeId = args?.recipeId ?? args?.id;
            if (typeof recipeId !== 'string' || !recipeId.trim() || Object.keys(args ?? {}).length !== 1) {
              throw new Error('Expected exactly one recipeId or id string');
            }
            const recipe = await this.rsuite.getRecipe(recipeId.trim());
            return { content: [{ type: 'text', text: JSON.stringify(recipe) }] };
          }

          case 'search_components': {
            const { query } = args as { query: string };
            const components = await this.rsuite.searchComponents(query);

            return {
              content: [
                {
                  type: 'text',
                  text: `Components matching "${query}":\n\n${components.map(c => `- ${c}`).join('\n')}`,
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    });

    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      try {
        const components = await this.rsuite.getAllComponents();
        const hooks = await this.rsuite.getAllHooks();
        // Older docs sites still serve component and hook resources.
        const recipes = await this.rsuite.listRecipes().catch(() => []);

        const resources = [
          ...components.map(component => ({
            uri: `rsuite://component/${component}`,
            mimeType: 'application/json',
            name: `${component} Component`,
            description: `Type definitions for RSuite ${component} component`,
          })),
          ...hooks.map(hook => ({
            uri: `rsuite://hook/${hook}`,
            mimeType: 'application/json',
            name: `${hook} Hook`,
            description: `Type definitions for RSuite ${hook} hook`,
          })),
          ...recipes.map(recipe => ({
            uri: `rsuite://recipe/${recipe.id}`,
            mimeType: 'application/json',
            name: recipe.title,
            description: recipe.description,
          })),
          {
            uri: 'rsuite://index',
            mimeType: 'application/json',
            name: 'Components Index',
            description: 'List of all available RSuite components and hooks',
          },
        ];

        return { resources };
      } catch {
        return { resources: [] };
      }
    });

    // Handle resource reads
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      try {
        if (uri === 'rsuite://index') {
          const index = await this.rsuite.getComponentsIndex();
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(index, null, 2),
              },
            ],
          };
        }

        const match = uri.match(/^rsuite:\/\/(component|hook|recipe)\/(.+)$/);
        if (!match) {
          throw new Error(`Invalid URI: ${uri}`);
        }

        const [, type, id] = match;

        const detail = await (type === 'recipe'
          ? this.rsuite.getRecipe(id)
          : type === 'hook'
            ? this.rsuite.getHook(id)
            : this.rsuite.getComponentTypes(id));
        return {
          contents: [{ uri, mimeType: 'application/json', text: JSON.stringify(detail, null, 2) }],
        };
      } catch (err) {
        throw new Error(`Failed to read resource ${uri}: ${err instanceof Error ? err.message : 'Unknown error'}`);
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('RSuite MCP server running on stdio');
  }
}

// Start the server
const server = new RSuiteMCPServer();
server.run().catch(console.error);
