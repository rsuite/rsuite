# CSS 变量

现在所有现代浏览器都支持 CSS 变量。 在 React Suite 中，我们使用 CSS 变量来定义组件的样式， 你可以通过覆盖 CSS 变量来自定义组件的样式。

[打开主题编辑器](/zh/resources/theme-builder)

<!--{include:<theme-illustration>}-->

## 如何定制组件

先加载 React Suite 的样式文件，再在业务页面的作用域中覆盖变量。使用局部作用域可以避免同一组件在其他页面出现时被意外影响。

```css
.billing-page {
  --rs-primary-500: #7c3aed;
  --rs-btn-primary-bg: var(--rs-primary-500);
}
```

使用下方的主题切换器可以对比亮色、暗色和高对比度主题中的变量。优先使用 `--rs-primary-*` 这类语义变量和组件变量，避免直接写死颜色。

## 使用建议

- 将业务覆盖规则集中放在单独的主题文件中。
- 发布新的颜色前，同时检查暗色和高对比度主题。
- 一次性的调整优先使用页面作用域，不要直接修改 `:root`。

<div id="ad-view"></div>
