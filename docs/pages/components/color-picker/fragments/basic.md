<!--start-code-->

```jsx
import { ColorPicker } from 'rsuite';

const App = () => {
  const [color, setColor] = React.useState('#1675e0');

  return (
    <>
      <ColorPicker
        label="Accent"
        value={color}
        onChange={setColor}
        presets={[
          { value: '#1675e0', label: 'Ocean' },
          { value: '#16805d', label: 'Forest' },
          { value: '#d65436', label: 'Clay' }
        ]}
      />
      <p>
        Selected color: <code>{color ?? 'None'}</code>
      </p>
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
