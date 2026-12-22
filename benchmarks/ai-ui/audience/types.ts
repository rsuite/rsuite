export interface Staff {
  id: number;
  name: string;
  reports?: Staff[];
}
export interface AudienceProps {
  staff: Staff[];
  initial: number[];
  muted: number[];
  limit: number;
  deliver: (ids: number[]) => void;
}
