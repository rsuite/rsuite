# 颜色

浏览 9 个色系的 90 种颜色。选中色块，检查文字对比度，复制对应的 CSS 变量。

[打开主题编辑器](/zh/resources/theme-builder)

<!--{include:<color-explorer>}-->

## 选择变量

可以用 `--rs-primary-500` 表示品牌主色，用 `--rs-gray-200` 表示浅灰色。对于辅助文字、边框和错误提示，优先使用 `--rs-text-secondary`、`--rs-border-primary` 和 `--rs-state-error` 等用途明确的变量。切换主题时，React Suite 会自动调整这些变量的值。

例如，给辅助文字设置 `color: var(--rs-text-secondary)`，再分别检查各主题下文字与背景的对比度。
