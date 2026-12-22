export interface Order {
  id: string;
  placed: Date;
  status: 'Open' | 'Paid' | 'Refunded';
}
export interface OrdersProps {
  orders: readonly Order[];
  month: Date;
}
