// English words need boundaries (e.g. "date" in "update"). Han phrases
// can occur anywhere in a sentence without surrounding whitespace.
function normalize(text) {
  return (
    text
      .normalize('NFKC')
      .toLowerCase()
      .match(/[a-z0-9]+|\p{Script=Han}+/gu) ?? []
  ).join(' ');
}

function contains(text, term) {
  return /\p{Script=Han}/u.test(term)
    ? text.includes(term)
    : (' ' + text + ' ').includes(' ' + term + ' ');
}

export function searchRecipes(index, query = '', limit) {
  if (!Array.isArray(index)) throw new Error('Invalid RSuite recipe index');
  if (typeof query !== 'string') throw new Error('Expected a query string');
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1))
    throw new Error('Expected a positive integer limit');

  const text = normalize(query);
  if (query.trim() && !text) return [];
  const words = text.split(' ');
  if (words.every(word => /^(a|an|and|by|for|in|of|or|the|to|with)$/.test(word))) return [];
  const apis = new Set(index.flatMap(item => item.components.map(normalize)));
  const apiOnly = words.every(word => apis.has(word));
  const ranked = [];

  const matches = term => contains(text, term);
  const count = groups => groups.filter(group => group.some(matches)).length;
  for (const { signals, ...recipe } of index) {
    const { id, title, description, components, keywords } = recipe;
    if (!text) {
      ranked.push({ recipe, score: 0 });
      continue;
    }
    if (normalize(id) === text) return [recipe];

    // Component-only requests are intersections, even for a common Button.
    const names = components.map(normalize);
    if (apiOnly) {
      if (words.every(word => names.includes(word))) ranked.push({ recipe, score: 1 });
      continue;
    }

    const metadata = normalize([id, title, description, ...components, ...keywords].join(' '));
    const literal = words.every(word => contains(metadata, word));
    // Count independent concepts once. Repetition or several synonyms for
    // the same action should not outweigh a more specific combination.
    const topics = count(signals?.topics ?? []);
    const hits = topics + count(signals?.details ?? []);
    // An API such as useAsyncSearch is useful on its own in prose.
    // Common words like "button" and "input" still need other evidence.
    const specific =
      signals?.phrases?.some(matches) ||
      components.some(name => /[a-z][A-Z]/.test(name) && matches(normalize(name)));
    // A retry and a cancellation alone could just as well describe an upload.
    if (literal || specific || (topics > 0 && hits >= 2)) {
      ranked.push({ recipe, score: hits + (specific ? 2 : 0) + (literal ? 1 : 0) });
    }
  }
  // Stable sort keeps catalog order on ties and never mutates the cached index.
  return ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(item => item.recipe);
}
