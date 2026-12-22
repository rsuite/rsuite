interface Summary {
  id: string;
  title: string;
  description: string;
  components: string[];
  keywords: string[];
}

interface Signals {
  phrases: string[];
  topics: string[][];
  details: string[][];
}

export function searchRecipes(
  index: (Summary & { signals?: Signals })[],
  query?: string,
  limit?: number
): Summary[];
