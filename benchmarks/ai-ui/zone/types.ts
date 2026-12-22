export interface Zone {
  title: string;
  code: number;
  areas?: Zone[];
}

export interface ZoneProps {
  zones: Zone[];
  choose: (code: number | null) => void;
}
