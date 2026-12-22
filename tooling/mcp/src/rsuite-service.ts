import fetch from 'node-fetch';
import { searchRecipes } from '../../../skills/rsuite/scripts/recipe-search.mjs';
import type {
  ComponentsIndex,
  ComponentTypeFile,
  HookTypeFile,
  Recipe,
  RecipeSummary,
  RSuiteConfig
} from './types.js';

const DEFAULT_BASE_URL = 'https://rsuitejs.com';

export class RSuiteService {
  private baseUrl: string;
  private cache: Map<string, any> = new Map();
  private cacheExpiry: Map<string, number> = new Map();
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor(config: RSuiteConfig = {}) {
    // Try multiple base URLs in order of preference
    const baseUrl = config.baseUrl || DEFAULT_BASE_URL;
    // Remove trailing slash to avoid double slashes in URL construction
    this.baseUrl = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
  }

  private async fetchWithCache<T>(url: string, format: 'json' | 'text' = 'json'): Promise<T> {
    const now = Date.now();
    const cached = this.cache.get(url);
    const expiry = this.cacheExpiry.get(url);

    if (cached && expiry && now < expiry) {
      return cached;
    }

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = (await response[format]()) as T;
      this.cache.set(url, data);
      this.cacheExpiry.set(url, now + this.CACHE_TTL);

      return data;
    } catch (error) {
      throw new Error(
        `Failed to fetch ${url}: ${error instanceof Error ? error.message : 'Unknown error'}`
      );
    }
  }

  async getComponentsIndex(): Promise<ComponentsIndex> {
    const url = `${this.baseUrl}/api/types/index`;
    return this.fetchWithCache<ComponentsIndex>(url);
  }

  async getComponentTypes(component: string): Promise<ComponentTypeFile> {
    const url = `${this.baseUrl}/api/types/${component}`;
    return this.fetchWithCache<ComponentTypeFile>(url);
  }

  async getAllComponents(): Promise<string[]> {
    const index = await this.getComponentsIndex();
    return index.components;
  }

  async getAllHooks(): Promise<string[]> {
    const index = await this.getComponentsIndex();
    return index.hooks;
  }

  async getHook(hookId: string): Promise<HookTypeFile> {
    const id = hookId.trim().replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    if (!(await this.getAllHooks()).includes(id)) {
      throw new Error(`Unknown hook "${hookId}". Use list_hooks to find available IDs.`);
    }
    const doc = await this.fetchWithCache<HookTypeFile>(
      `${this.baseUrl}/api/types/${encodeURIComponent(id)}`
    );
    if (!Object.values(doc)[0]?.signature) throw new Error(`Missing signature for ${id}`);
    return doc;
  }

  async listRecipes(query = '', limit?: number): Promise<RecipeSummary[]> {
    const index = await this.fetchWithCache<RecipeSummary[]>(this.baseUrl + '/react/recipes/index.json');
    return searchRecipes(index, query, limit);
  }

  async getRecipe(id: string): Promise<Recipe> {
    const recipe = (await this.listRecipes()).find(item => item.id === id);
    if (!recipe) {
      throw new Error('Unknown recipe ' + id + '. Use list_recipes to find an ID.');
    }
    return this.withSource(recipe);
  }

  async findRecipe(query: string): Promise<Recipe | { matches: RecipeSummary[] }> {
    if (typeof query !== 'string' || !query.trim()) throw new Error('Expected a non-empty query');
    const matches = await this.listRecipes(query);
    return matches.length === 1 ? this.withSource(matches[0]) : { matches };
  }

  private async withSource(recipe: RecipeSummary): Promise<Recipe> {
    const { id } = recipe;
    if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) throw new Error('Invalid recipe ID');
    const code = await this.fetchWithCache<string>(this.baseUrl + '/react/recipes/' + id + '.tsx', 'text');
    if (!code.includes('export default function ')) throw new Error('Invalid recipe source for ' + id);
    return { ...recipe, code };
  }

  async searchComponents(query: string): Promise<string[]> {
    const components = await this.getAllComponents();
    const lowerQuery = query.toLowerCase();

    return components.filter(component => component.toLowerCase().includes(lowerQuery));
  }

  async getComponentProps(
    componentId: string,
    componentName?: string
  ): Promise<Record<string, any>> {
    // Clients using the original four tools also look up hooks by component ID.
    if (/^use(?:-|[A-Z])/.test(componentId)) {
      const hooks = await this.getHook(componentId);
      if (!componentName) return hooks;
      if (!Object.prototype.hasOwnProperty.call(hooks, componentName)) {
        throw new Error(`Hook "${componentName}" not found in ${componentId}`);
      }
      return hooks[componentName];
    }
    let id = componentId;
    let member: string | undefined;
    if (/[A-Z.]/.test(componentId)) {
      const { components, componentNames } = await this.getComponentsIndex();
      const kebab = componentId.replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2').toLowerCase();
      const direct = components.find(c => c === componentId.toLowerCase() || c === kebab);
      if (direct) id = direct;
      else if (componentNames && Object.prototype.hasOwnProperty.call(componentNames, componentId)) {
        id = componentNames[componentId];
        member = componentId;
      }
    }
    const typeFile = await this.getComponentTypes(id);
    const selected = componentName || member;
    if (selected) {
      if (!Object.prototype.hasOwnProperty.call(typeFile, selected)) {
        throw new Error(`Component "${selected}" not found in ${id}`);
      }
      return componentName ? typeFile[selected].props : { [selected]: typeFile[selected] };
    }
    return typeFile;
  }

  clearCache(): void {
    this.cache.clear();
    this.cacheExpiry.clear();
  }
}
