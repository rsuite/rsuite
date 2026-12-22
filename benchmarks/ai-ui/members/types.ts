export interface Member {
  id: number;
  name: string;
  email: string;
}

export interface MembersProps {
  members: readonly Member[];
  onSave: (id: number, email: string) => Promise<void>;
}
