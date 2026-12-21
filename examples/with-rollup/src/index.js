import { Button } from 'rsuite';

export default function App({ children = 'React Suite' }) {
  return <Button appearance="primary">{children}</Button>;
}
