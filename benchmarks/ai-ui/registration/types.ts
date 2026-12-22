export interface Account {
  name: string;
  email: string;
}
export interface RegistrationProps {
  available: (email: string) => Promise<boolean>;
  register: (account: Account) => Promise<void>;
}
