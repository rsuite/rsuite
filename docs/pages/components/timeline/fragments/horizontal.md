<!--start-code-->

```jsx
import { Timeline } from 'rsuite';

const App = () => (
  <Timeline horizontal>
    <Timeline.Item time="09:00">Order received</Timeline.Item>
    <Timeline.Item time="11:30">Packed</Timeline.Item>
    <Timeline.Item time="14:15">Shipped</Timeline.Item>
  </Timeline>
);

ReactDOM.render(<App />, document.getElementById('root'));
```

<!--end-code-->
