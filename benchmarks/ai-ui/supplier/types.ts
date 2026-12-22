export interface Supplier {
  code: string;
  title: string;
  suspended: boolean;
}
export interface SupplierProps {
  find: (text: string, signal: AbortSignal) => Promise<Supplier[]>;
  confirm: (code: string) => void;
}
