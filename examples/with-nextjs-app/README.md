# React Suite + Next.js (App Router)

Use Node.js 22.13+ and pnpm 8. From this directory, run:

```sh
pnpm install --frozen-lockfile
pnpm run dev
```

Open the URL printed by Next.js. Try **Home** and **About** to see how
`Nav.Item` works with `next/link`. [`src/app/layout.tsx`](src/app/layout.tsx) imports the global
styles and switches the React Suite theme with the system color scheme.

Run `pnpm run typecheck` to check types or `pnpm run build` to build for production.
