export interface VoucherProps {
  quote: (voucher: string, seats: number) => Promise<{ ticket: string } | null>;
  redeem: (ticket: string, seats: number) => void;
}
