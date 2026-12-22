export type Order = 'asc' | 'desc';

export interface InventoryPage {
  items: { id: number; name: string }[];
  total: number;
}

export interface InventoryProps {
  load: (page: number, order: Order) => Promise<InventoryPage>;
}
