# Register a user

Implement App.tsx using React, TypeScript and RSuite v6. Default-export a
component accepting RegistrationProps from ./types. The host loads the CSS.
Use an RSuite Form and Schema with inputs labelled **Name** and **Email**
and a submit button named **Register**.

- Require a nonblank name and a valid email. Show visible validation feedback
  and do not call either callback for invalid input.
- On submit, await available(email). If false, show **Email already in use**
  and keep both fields editable. Do not register that address.
- If available, await register({ name, email }) once and show **Registered**
  only after it resolves. Disable Register while either request is pending
  so repeated clicks do not submit twice. Allow retry on request failure.
- Use only React, RSuite and the provided types. No additional network requests.
