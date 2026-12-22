# Notification preferences

Default-export a React TypeScript App.tsx accepting NotificationProps
from ./types. Use RSuite v6 Toggle, CheckPicker and Button. The host loads
CSS. Use only React, RSuite and the provided types.

- Show one Toggle labelled **Notifications**, initially on. Use one
  CheckPicker with the supplied channels and initial selection.
- Let users add and remove channels. Turning notifications off disables
  the picker without forgetting selections. Turning notifications back
  on restores the edited selection.
- Only the **Save** button should call save. Send one array per click.
  When off send an empty array. When on send unique selected channel IDs
  from the available options. Ignore unavailable IDs in initial. The
  order of IDs does not matter.
