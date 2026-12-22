import React from 'react';
import { Button, Form, Schema } from 'rsuite';
import type { ConfirmationProps } from './types';

const model = Schema.Model({
  password: Schema.Types.StringType().isRequired('Password required').proxy(['repeat']),
  repeat: Schema.Types.StringType()
    .isRequired('Confirmation required')
    .equalTo('password', 'Passwords do not match')
});

export default function App({ save }: ConfirmationProps): React.ReactElement {
  return (
    <Form model={model} onSubmit={value => value && save(value.password)}>
      <Form.Group controlId="password">
        <Form.ControlLabel>Password</Form.ControlLabel>
        <Form.Control name="password" type="password" />
      </Form.Group>
      <Form.Group controlId="repeat">
        <Form.ControlLabel>Confirm password</Form.ControlLabel>
        <Form.Control name="repeat" type="password" />
      </Form.Group>
      <Button type="submit">Save</Button>
    </Form>
  );
}
