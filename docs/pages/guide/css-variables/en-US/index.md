# CSS Variables

All modern browsers support CSS variables. In React Suite, we use CSS variables to define the styles of components, and you can customize the styles of components by overriding CSS variables.

[Open theme builder](/resources/theme-builder)

<!--{include:<theme-illustration>}-->

## How to customize a component

Load the React Suite stylesheet first, then override the variables in a scope that belongs to your application. A scoped override keeps the change predictable when the same component appears in another part of the product.

```css
.billing-page {
  --rs-primary-500: #7c3aed;
  --rs-btn-primary-bg: var(--rs-primary-500);
}
```

Use the theme switcher below to compare the variables used by the light, dark and high-contrast themes. Prefer semantic variables such as `--rs-primary-*` and component variables over hard-coded colors.

## Practical tips

- Keep application overrides in a dedicated theme file.
- Check the dark and high-contrast themes before shipping a new color.
- Use a component selector or a page scope instead of changing `:root` for a one-off adjustment.

<div id="ad-view"></div>
