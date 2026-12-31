import React from 'react';
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { StringType } from 'schema-typed';
import Form from '../Form';
import type { FormInstance } from '../hooks/useFormRef';

describe.each(['check', 'checkAsync'] as const)('Form.%s with positional inline rules', method => {
  it.each([
    { indices: [1], size: 2 },
    { indices: [0, 1], size: 3 },
    { indices: [0, 2], size: 3 }
  ])('validates only the rule positions $indices in $size rows', async ({ indices, size }) => {
    const ref = React.createRef<FormInstance>();
    const rule = StringType().isRequired('Required value');
    const last = indices[indices.length - 1];
    const ui = (blank: boolean) => (
      <Form
        ref={ref}
        nestedField
        checkTrigger="none"
        formValue={{
          group: {
            rows: Array.from({ length: size }, (_, index) => ({
              value: indices.includes(index) && !(index === last && blank) ? 'valid' : ''
            }))
          }
        }}
      >
        {Array.from({ length: size }, (_, index) => (
          <Form.Control
            key={index}
            name={`group.rows[${index}].value`}
            aria-label={`Row ${index}`}
            rule={indices.includes(index) ? rule : undefined}
          />
        ))}
      </Form>
    );
    const validate = async () => {
      let valid: boolean | undefined;
      await act(async () => {
        const form = ref.current!;
        valid = method === 'check' ? form.check() : !(await form.checkAsync()).hasError;
      });
      return valid;
    };

    const { rerender } = render(ui(false));
    expect(await validate()).toBe(true);
    expect(screen.queryByText('Required value')).toBeNull();

    rerender(ui(true));
    expect(await validate()).toBe(false);
    const error = screen.getByRole('alert');
    expect(error).toHaveTextContent('Required value');
    expect(screen.getByRole('textbox', { name: `Row ${last}` })).toHaveAttribute(
      'aria-errormessage',
      error.id
    );
    for (let index = 0; index < size; index++) {
      if (index !== last) {
        expect(screen.getByRole('textbox', { name: `Row ${index}` })).not.toHaveAttribute(
          'aria-invalid'
        );
      }
    }
  });
});

it('checks individual fields in a large array with positional rules', async () => {
  const ref = React.createRef<FormInstance>();
  const rule = StringType().isRequired('Required value');
  const rows = Array(150_000).fill({ value: '' });
  rows[0] = { value: 'valid' };

  render(
    <Form ref={ref} nestedField checkTrigger="none" formValue={{ rows }}>
      <Form.Control name="rows[0].value" rule={rule} />
      <Form.Control name="rows[1].value" rule={rule} />
    </Form>
  );

  await act(async () => {
    const form = ref.current!;
    expect(form.checkForField('rows[0].value')).toBe(true);
    expect(form.checkForField('rows[149999].value')).toBe(true);
    expect(await form.checkForFieldAsync('rows[1].value')).toMatchObject({
      hasError: true,
      errorMessage: 'Required value'
    });
  });
});

it('does not read unrelated rows when validating a field next to a homogeneous array', async () => {
  const ref = React.createRef<FormInstance>();
  const rule = StringType().isRequired();
  const readSecondRow = vi.fn(() => ({ label: 'second' }));
  const rows = [{ label: 'first' }];
  Object.defineProperty(rows, 1, { get: readSecondRow });

  render(
    <Form ref={ref} nestedField checkTrigger="none" formValue={{ rows, other: 'valid' }}>
      <Form.Control name="rows[0].label" rule={rule} />
      <Form.Control name="other" rule={rule} />
    </Form>
  );

  await act(async () => {
    expect(ref.current!.checkForField('other')).toBe(true);
    expect(await ref.current!.checkForFieldAsync('other')).toMatchObject({ hasError: false });
  });
  expect(readSecondRow).not.toHaveBeenCalled();
});

it('checks an unruled field after its row is removed without skipping missing required rows', async () => {
  const ref = React.createRef<FormInstance>();
  const rule = StringType().isRequired('Required');
  const ui = (rows?: { label: string }[]) => (
    <Form ref={ref} nestedField checkTrigger="none" formValue={{ rows }}>
      <Form.Control name="rows[0].label" rule={rule} />
      <Form.Control name="rows[1].label" rule={rule} />
      <Form.Control name="rows[2].label" />
    </Form>
  );
  const initial = Array(3).fill({ label: 'ok' });
  const { rerender } = render(ui(initial));
  for (const rows of [initial.slice(0, 2), [], undefined, initial]) {
    rerender(ui(rows));
    await act(async () => {
      const form = ref.current!;
      expect(form.checkForField('rows[2].label')).toBe(true);
      expect(await form.checkForFieldAsync('rows[2].label')).toMatchObject({ hasError: false });
      expect(form.checkForField('rows[1].label')).toBe(!!rows?.[1]);
    });
  }
});
