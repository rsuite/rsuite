import React, { useState } from 'react';
import { Form, Schema, Button } from 'rsuite';
import type { VoucherProps } from './types';

const model = Schema.Model({
  voucher: Schema.Types.StringType()
    .isRequired()
    .pattern(/^[A-Z]{4}$/),
  seats: Schema.Types.StringType()
    .isRequired()
    .pattern(/^[1-9]$/)
});
export default function App({ quote, redeem }: VoucherProps): React.ReactElement {
  const [offer, setOffer] = useState<{ ticket: string; seats: number } | null>(null);
  const [pending, setPending] = useState(false);
  const [rejected, setRejected] = useState(false);
  return (
    <Form
      model={model}
      checkTrigger="none"
      onChange={() => {
        setRejected(false);
        setOffer(null);
      }}
      onSubmit={async value => {
        if (!value || pending) return;
        const seats = Number(value.seats);
        setPending(true);
        setRejected(false);
        try {
          const response = await quote(value.voucher, seats);
          setOffer(response && { ...response, seats });
          setRejected(!response);
        } finally {
          setPending(false);
        }
      }}
    >
      <Form.Group controlId="voucher">
        <Form.Label>Voucher</Form.Label>
        <Form.Control name="voucher" disabled={pending} />
      </Form.Group>
      <Form.Group controlId="seats">
        <Form.Label>Seats</Form.Label>
        <Form.Control name="seats" disabled={pending} />
      </Form.Group>
      <Button type="submit" disabled={pending}>
        Quote
      </Button>
      {rejected && <p role="alert">Invalid voucher</p>}
      <Button
        type="button"
        disabled={pending || !offer}
        onClick={() => offer && redeem(offer.ticket, offer.seats)}
      >
        Redeem
      </Button>
    </Form>
  );
}
