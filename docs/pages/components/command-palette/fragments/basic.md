<!--start-code-->

```jsx
import { CommandPalette, Button } from 'rsuite';

const commands = [
  { value: 'draft', label: 'New draft', group: 'Write', keywords: ['create'] },
  { value: 'archive', label: 'Open archive', group: 'Browse' },
  { value: 'team', label: 'Team settings', group: 'Browse', disabled: true }
];

const App = () => {
  const [open, setOpen] = React.useState(false);
  const [selection, setSelection] = React.useState('');

  return (
    <>
      <Button onClick={() => setOpen(true)}>Find a command</Button>
      <p role="status">{selection}</p>
      <CommandPalette
        title="Choose a command"
        open={open}
        data={commands}
        onClose={() => setOpen(false)}
        onSelect={(value, item) => setSelection(item.label)}
      />
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
