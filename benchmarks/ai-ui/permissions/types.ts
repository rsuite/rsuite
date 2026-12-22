export interface Department {
  label: string;
  value: string;
  children?: Department[];
}
export interface PermissionProps {
  departments: Department[];
  disabled: string[];
  initial: string[];
  save: (ids: string[]) => void;
}
