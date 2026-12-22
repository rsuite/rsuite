export interface ComponentProp {
  type: string;
  isRequired: boolean;
  description: string;
  defaultValue?: string;
}

export interface ComponentDefinition {
  props: Record<string, ComponentProp>;
}

export interface ComponentsIndex {
  components: string[];
  hooks: string[];
  componentNames?: Record<string, string>;
}

export interface ComponentTypeFile {
  [componentName: string]: ComponentDefinition;
}

interface HookValue {
  type: string;
  properties?: Record<string, ComponentProp>;
}

export interface HookDefinition {
  description: string;
  signature: string;
  parameters: Array<HookValue & { name: string; isRequired: boolean }>;
  returns: HookValue;
  definitions: Record<string, string>;
  example: string;
}

export type HookTypeFile = Record<string, HookDefinition>;

export interface RecipeSummary {
  id: string;
  title: string;
  description: string;
  components: string[];
  keywords: string[];
}

export interface Recipe extends RecipeSummary {
  code: string;
}

export interface RSuiteConfig {
  baseUrl?: string;
  version?: string;
}
