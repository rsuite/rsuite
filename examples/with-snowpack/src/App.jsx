import React from 'react';
import rsuite from 'rsuite/dist/rsuite.min.js';

const { DatePicker } = rsuite;

export default function App() {
  return (
    <main style={{ padding: 24 }}>
      <DatePicker defaultValue={new Date()} />
    </main>
  );
}
