export interface Person {
  label: string;
  value: number;
}
export interface SearchProps {
  search: (query: string, signal: AbortSignal) => Promise<Person[]>;
  choose: (id: number | null) => void;
}
