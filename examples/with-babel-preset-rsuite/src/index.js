import React from 'react';
import { createRoot } from 'react-dom/client';
import { Button, Message } from 'rsuite';
import 'rsuite/Button/styles/index.css';
import 'rsuite/Message/styles/index.css';

function App() {
  const [visible, setVisible] = React.useState(false);

  return (
    <main style={{ padding: 24 }}>
      <Button appearance="primary" onClick={() => setVisible(!visible)}>
        Toggle message
      </Button>
      {visible && <Message type="success">Hello React Suite!</Message>}
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);
