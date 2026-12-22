// The Skill and MCP package install independently. Test both projections
// against the same documents to keep the response formats in sync.
export function compactProp(key, value) {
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
