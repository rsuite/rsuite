export interface Product {
  sku: string;
  quantity: number;
}

export interface StockProps {
  products: readonly Product[];
  update: (sku: string, quantity: number) => Promise<void>;
}
