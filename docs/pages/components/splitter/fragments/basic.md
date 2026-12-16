<!--start-code-->

```jsx
import { Splitter, Button } from 'rsuite';

const App = () => {
  const [sizes, setSizes] = React.useState([32, 68]);

  return (
    <>
      <Splitter sizes={sizes} onResize={setSizes} style={{ height: 150 }}>
        <Splitter.Panel aria-label="Files" minSize={20} maxSize={60}>
          <div style={{ padding: 16 }}>Files · {Math.round(sizes[0])}%</div>
        </Splitter.Panel>
        <Splitter.Panel aria-label="Editor" minSize={40}>
          <div style={{ padding: 16 }}>Editor · {Math.round(sizes[1])}%</div>
        </Splitter.Panel>
      </Splitter>
      <Button onClick={() => setSizes([32, 68])}>Reset layout</Button>
    </>
  );
};

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
