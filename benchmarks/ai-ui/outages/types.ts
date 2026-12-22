export interface Outage {
  ref: string;
  site: string;
  start: Date;
  end: Date | null;
}
export interface CoverageProps {
  outages: readonly Outage[];
  month: Date;
}
