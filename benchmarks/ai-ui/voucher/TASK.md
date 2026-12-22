# Redeem a seat voucher

Default-export a React TypeScript App.tsx accepting VoucherProps from ./types.
Use RSuite v6 Form, Schema and Button, React and the supplied types only.
The host provides CSS.

- Provide text fields labelled Voucher and Seats. A valid voucher has exactly
  four uppercase English letters. Seats must be a single digit 1 through 9.
  Invalid values must not reach the service.
- A Quote button submits the form. Call quote with the voucher and numeric
  seat count. Disable both inputs and Quote while awaiting it. Ignore repeated
  submissions during this time. On a null reply show a role="alert" and let
  the user correct the input.
- Only a successful quote can enable a Redeem button. Editing either field
  invalidates that quote immediately, even if the original value is restored.
  Only clicking Redeem calls redeem with the latest valid quote's opaque
  ticket and the numeric seat count. It must not submit the form again.
