# 样式属性 (Style Props)

React Suite 提供了一系列样式属性简写，可以更简洁地设置常用样式。这些属性直接映射到对应的 CSS 属性。

## 使用方式

### 主题值

提供的主题预设值，例如：

```jsx
<Box bg='blue.600' />
<Box rounded='lg' />
```

### 响应式值

提供的响应式值，例如：

```jsx
<Box w={{ xs: '100%', md: '80%', lg: '60%' }} />
<Box p={{ xs: '10px', md: '20px' }} />
```

## 服务端渲染

用 `StyleRegistry` 将样式属性生成的 CSS 放入首屏 HTML。每个请求都需要创建独立的注册表。先渲染应用，再把收集到的样式插入文档的 head 中，让样式在正文之前加载。

```jsx
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { Box, StyleRegistry, createStyleRegistry } from 'rsuite';

function renderPage() {
  const registry = createStyleRegistry();
  const body = renderToString(
    <StyleRegistry registry={registry}>
      <Box p={{ xs: 7, md: 17 }} c="#123456">Welcome</Box>
    </StyleRegistry>
  );
  const element = registry.getStyleElement();
  const styles = element ? renderToStaticMarkup(element) : '';
  registry.flush();
  return `<!doctype html><html><head>${styles}</head><body><div id="root">${body}</div></body></html>`;
}
```

客户端水合时保持相同的组件树，并在同一个根节点的生命周期内复用一个注册表实例。流式渲染时，每次插入样式前调用 `getStyleElement()`，插入后调用 `flush()`。没有新增样式时返回 `null`。仍需引入 RSuite 基础样式或各组件的独立样式。

## 样式属性参考

| 属性      | CSS 属性               | 主题值                      |
| --------- | ---------------------- | --------------------------- |
| `p`       | `padding`              | -                           |
| `pt`      | `paddingTop`           | -                           |
| `pr`      | `paddingRight`         | -                           |
| `pb`      | `paddingBottom`        | -                           |
| `pl`      | `paddingLeft`          | -                           |
| `px`      | `paddingInline`        | -                           |
| `py`      | `paddingBlock`         | -                           |
| `ps`      | `paddingInlineStart`   | -                           |
| `pe`      | `paddingInlineEnd`     | -                           |
| `m`       | `margin`               | -                           |
| `mt`      | `marginTop`            | -                           |
| `mr`      | `marginRight`          | -                           |
| `mb`      | `marginBottom`         | -                           |
| `ml`      | `marginLeft`           | -                           |
| `mx`      | `marginInline`         | -                           |
| `my`      | `marginBlock`          | -                           |
| `ms`      | `marginInlineStart`    | -                           |
| `me`      | `marginInlineEnd`      | -                           |
| `w`       | `width`                | -                           |
| `h`       | `height`               | -                           |
| `minw`    | `minWidth`             | -                           |
| `maxw`    | `maxWidth`             | -                           |
| `minh`    | `minHeight`            | -                           |
| `maxh`    | `maxHeight`            | -                           |
| `display` | `display`              | -                           |
| `pos`     | `position`             | -                           |
| `left`    | `left`                 | -                           |
| `top`     | `top`                  | -                           |
| `right`   | `right`                | -                           |
| `bottom`  | `bottom`               | -                           |
| `inset`   | `inset`                | -                           |
| `insetx`  | `insetInline`          | -                           |
| `insety`  | `insetBlock`           | -                           |
| `bsz`     | `boxSizing`            | -                           |
| `z`       | `zIndex`               | -                           |
| `bg`      | `background`           | [ColorScheme][color-scheme] |
| `bgc`     | `backgroundColor`      | [ColorScheme][color-scheme] |
| `bgi`     | `backgroundImage`      | -                           |
| `bga`     | `backgroundAttachment` | -                           |
| `bgp`     | `backgroundPosition`   | -                           |
| `bgsz`    | `backgroundSize`       | -                           |
| `bgr`     | `backgroundRepeat`     | -                           |
| `c`       | `color`                | [ColorScheme][color-scheme] |
| `ff`      | `fontFamily`           | -                           |
| `fs`      | `fontSize`             | -                           |
| `fw`      | `fontWeight`           | -                           |
| `ta`      | `textAlign`            | -                           |
| `tt`      | `textTransform`        | -                           |
| `td`      | `textDecoration`       | -                           |
| `tds`     | `textDecorationStyle`  | -                           |
| `tdc`     | `textDecorationColor`  | [ColorScheme][color-scheme] |
| `lts`     | `letterSpacing`        | -                           |
| `lh`      | `lineHeight`           | -                           |
| `bd`      | `border`               | -                           |
| `bs`      | `borderStyle`          | -                           |
| `bc`      | `borderColor`          | [ColorScheme][color-scheme] |
| `bw`      | `borderWidth`          | -                           |
| `bdt`     | `borderTop`            | -                           |
| `bdb`     | `borderBottom`         | -                           |
| `bdl`     | `borderLeft`           | -                           |
| `bdr`     | `borderRight`          | -                           |
| `bdts`    | `borderTopStyle`       | -                           |
| `bdbs`    | `borderBottomStyle`    | -                           |
| `bdls`    | `borderLeftStyle`      | -                           |
| `bdrs`    | `borderRightStyle`     | -                           |
| `bdtc`    | `borderTopColor`       | [ColorScheme][color-scheme] |
| `bdbc`    | `borderBottomColor`    | [ColorScheme][color-scheme] |
| `bdlc`    | `borderLeftColor`      | [ColorScheme][color-scheme] |
| `bdrc`    | `borderRightColor`     | [ColorScheme][color-scheme] |
| `bdtw`    | `borderTopWidth`       | -                           |
| `bdbw`    | `borderBottomWidth`    | -                           |
| `bdlw`    | `borderLeftWidth`      | -                           |
| `bdrw`    | `borderRightWidth`     | -                           |
| `rounded` | `borderRadius`         | [Size][size]                |
| `shadow`  | `boxShadow`            | [Size][size]                |
| `opacity` | `opacity`              | -                           |
| `spacing` | `gap`                  | -                           |
| `gap`     | `gap`                  | -                           |
| `rowgap`  | `rowGap`               | -                           |
| `colgap`  | `columnGap`            | -                           |
| `align`   | `alignItems`           | -                           |
| `justify` | `justifyContent`       | -                           |
| `self`    | `alignSelf`            | -                           |
| `basis`   | `flexBasis`            | -                           |
| `flex`    | `flex`                 | -                           |
| `grow`    | `flexGrow`             | -                           |
| `order`   | `order`                | -                           |
| `shrink`  | `flexShrink`           | -                           |

### 类型定义

<!--{include:(_common/types/breakpoints.md)}-->
<!--{include:(_common/types/size.md)}-->
<!--{include:(_common/types/color-scheme.md)}-->

[breakpoints]: #code-ts-breakpoints-code
[size]: #code-ts-size-code
[color-scheme]: #code-ts-color-scheme-code
