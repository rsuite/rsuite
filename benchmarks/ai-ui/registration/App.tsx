import React, { useState } from 'react';
import { Form, Button, Schema } from 'rsuite';
import type { Account, RegistrationProps } from './types';

const model = Schema.Model({
  name: Schema.Types.StringType().isRequired('Name required').pattern(/\S/, 'Name required'),
  email: Schema.Types.StringType().isEmail('Invalid email').isRequired('Email required')
});

export default function App({ available, register }: RegistrationProps): React.ReactElement {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [value, setValue] = useState<Account>({ name: '', email: '' });

  async function submit() {
    if (busy) return;
    setBusy(true);
    setStatus('');
    try {
      if (!(await available(value.email))) {
        setStatus('Email already in use');
        return;
      }
      await register(value);
      setStatus('Registered');
    } catch {
      setStatus('Please try again');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Form
      model={model}
      formValue={value}
      onChange={next => setValue(next as Account)}
      onSubmit={submit}
      onError={() => setStatus('Check name and email')}
      checkTrigger="none"
    >
      <Form.Group controlId="name">
        <Form.ControlLabel>Name</Form.ControlLabel>
        <Form.Control name="name" disabled={busy} />
      </Form.Group>
      <Form.Group controlId="email">
        <Form.ControlLabel>Email</Form.ControlLabel>
        <Form.Control name="email" disabled={busy} />
      </Form.Group>
      <Button type="submit" disabled={busy}>
        Register
      </Button>
      {status && <p role="status">{status}</p>}
    </Form>
  );
}
