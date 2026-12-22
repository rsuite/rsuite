# Correct inventory

Default-export a React TypeScript App.tsx accepting StockProps from ./types.
Use RSuite v6 Table, NumberInput and Button. Only React, RSuite and the
supplied types are available. CSS is loaded by the host.

- Show one row per product with its SKU, current integer quantity and an
  Edit button. Selecting Edit opens a NumberInput labelled **Quantity**
  with the current value and a **Save** button. Edit one product at a time.
- Accept nonnegative integers including zero. Allow typing a negative
  draft, but block submission of negative, fractional and empty drafts.
  Never turn invalid input into a valid submission by clamping it.
- On valid Save call update(sku, quantity) with a number once. Disable
  Save during the request. On rejection show a visible role="alert"
  and keep the draft available for retry. On success close the editor,
  update only that row and show its new quantity. Keep the input data immutable.
