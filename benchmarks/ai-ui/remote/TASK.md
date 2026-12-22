# Sort and page remote inventory

Default-export App.tsx accepting InventoryProps from ./types. Use React,
TypeScript, RSuite v6 Table and Pagination. Use only React, RSuite and the
supplied types. The host loads CSS and supplies the asynchronous load function.

- Request page 1 in ascending order ('asc') on mount. Show each returned
  item's name in its own table row in server order. Use numbered pages,
  two items per page. The server returns the current page and total count.
- Provide a **Reverse order** button that toggles asc/desc and starts a
  request for page 1, even while a page request is pending. Keep the new
  order on subsequent page changes. Call load once per action.
- Only the latest request may update the screen. Older responses can arrive
  late. Do not assume load supports cancellation.
- A page may be empty even with a positive total. Show **No inventory**
  in that case. Keep page navigation available so users can return to
  page 1. Clear the empty message when the new rows arrive.
