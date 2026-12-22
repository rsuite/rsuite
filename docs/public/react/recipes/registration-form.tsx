import React, { useId, useState } from 'react';
import { Button, Form, Schema } from 'rsuite';

export interface Account {
  name: string;
  email: string;
}

export interface RegistrationFormProps {
  available: (email: string) => Promise<boolean>;
  register: (account: Account) => Promise<void>;
}

const model = Schema.Model({
  name: Schema.Types.StringType().isRequired('Enter your name').pattern(/\S/, 'Enter your name'),
  email: Schema.Types.StringType().isRequired('Enter an email').isEmail('Invalid email')
});

export default function RegistrationForm({
  available,
  register
}: RegistrationFormProps): React.ReactElement {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');

  return (
    <Form
      model={model}
      checkTrigger="none"
      onChange={() => setStatus('')}
      onSubmit={async value => {
        if (!value || busy) return;
        const account: Account = { name: value.name.trim(), email: value.email };
        setBusy(true);
        setStatus('');
        try {
          if (!(await available(account.email))) {
            setStatus('Email already in use');
            return;
          }
          await register(account);
          setStatus('Registered');
        } catch {
          setStatus('Registration failed. Please try again.');
        } finally {
          setBusy(false);
        }
      }}
    >
      <Form.Group controlId={id + '-name'}>
        <Form.Label>Name</Form.Label>
        <Form.Control name="name" autoComplete="name" disabled={busy} />
      </Form.Group>
      <Form.Group controlId={id + '-email'}>
        <Form.Label>Email</Form.Label>
        <Form.Control name="email" autoComplete="email" disabled={busy} />
      </Form.Group>
      <Button type="submit" appearance="primary" disabled={busy}>
        Register
      </Button>
      <p role="status">{status}</p>
    </Form>
  );
}
