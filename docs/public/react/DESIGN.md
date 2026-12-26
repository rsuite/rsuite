# React Suite 6 interface guide

Use this file for dashboards, forms and data-heavy applications. Follow the project's established conventions. Check the installed TypeScript declarations before using an unfamiliar prop. Consult https://rsuitejs.com/guide/design-principles/ for the rationale.

## Page layout
- Start with the user's task. Give the page one heading and a clearly labelled primary action. Keep filters next to the results they affect.
- Use Stack, HStack or VStack for alignment and spacing. Use Grid, Row and Col for responsive columns. Start with a single column on narrow screens.
- Use the 4px spacing unit (--rs-spacing). Start with 8px between related controls, 16px between fields and 24px between sections. Retain the app's current density.
- Inherit --rs-font-family-base and --rs-font-size-base. Use heading levels in document order. Use --rs-radius-md for controls and --rs-shadow-md for elevated content.

## Surfaces and feedback
- Import rsuite/dist/rsuite.css once. Put project overrides after it. Use --rs-body, --rs-bg-card, --rs-text-primary, --rs-text-secondary and --rs-border-primary for custom surfaces and text.
- Use Button appearance="primary" for the main action. Give secondary and destructive actions clear verbs. Include text or icons with status colors.
- Show loading, empty, error and retry states. Preserve user input on failure. Announce asynchronous results in a status region. Avoid duplicate submissions while saving.
- Use Modal for a focused confirmation or brief edit and Drawer for extended contextual work. Label the overlay, contain focus while open and return focus to its trigger on close.

## Forms and data
- Use Form.Group with a unique controlId, Form.Label and Form.Control with a name. Express validation with Schema and show errors near their fields. Keep labels visible.
- Use SelectPicker for one choice, CheckPicker for multiple choices and CheckTreePicker for hierarchical access. Prefer data and renderOption over a custom listbox.
- Preserve numeric identifiers including zero. Clear invalid selections and cancel stale remote searches. Use useAsyncSearch for asynchronous lookups.
- Give Table a stable rowKey. Keep filters, pagination and selection consistent. Reset pagination on a new search and keep the current page after editing when possible. Give batch actions a selection count.
- Start from a tested example at https://rsuitejs.com/resources/blocks/ when appropriate. Replace sample callbacks with the app's data layer.

## Verification
- Use CustomProvider for locale, RTL, theme and component defaults. Respect explicit instance props. Test light, dark and high-contrast modes. Keep focus rings and high-contrast borders visible.
- Use logical CSS properties. Verify keyboard navigation, Escape, tab order, screen reader names, reduced motion and touch layouts. Keep long tables scrollable inside their container.
- Verify behavior with TypeScript and interaction tests. Never invent props, rely on private DOM nesting or hardcode light backgrounds.
