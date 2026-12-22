export interface NotificationProps {
  channels: { label: string; value: string }[];
  initial: string[];
  save: (ids: string[]) => void;
}
