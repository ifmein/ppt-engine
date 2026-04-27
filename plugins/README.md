# ppt-engine 插件开发指南

在此目录放置 `.js` 文件即可注册自定义 slide 类型，无需修改核心代码。

## 最小插件示例

```js
// plugins/my-type.js

import { addSlideMeta } from "../src/renderers/helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  sl.addText(s.body || "", {
    x: 1.2,
    y: 1.5,
    w: 7.5,
    h: 3.5,
    fontSize: 16,
    fontFace: font.body || "Arial",
    color: C.dark,
    align: "left",
    valign: "top",
  });
}

export const type = "my-type";
export { render };
```

然后在 YAML 中使用：

```yaml
slides:
  - type: my-type
    title: "自定义页面"
    body: "这是插件渲染的内容"
```

## 插件接口约定

| 字段     | 类型                         | 说明                                       |
| -------- | ---------------------------- | ------------------------------------------ |
| `type`   | `string`                     | slide 类型名称，需唯一，不能与内置类型冲突 |
| `render` | `function(pres, s, C, font)` | 渲染函数                                   |

### 参数说明

- `pres` — PptxGenJS 实例
- `s` — YAML 中的 slide 定义对象（含 `type`, `title`, `subtitle` 等所有字段）
- `C` — 当前主题颜色对象，含 `primary`, `secondary`, `accent`, `white`, `dark`, `gray`, `light`, `muted`
- `font` — 字体配置，含 `title`, `body`

## 内置类型列表

查看当前所有已注册类型：

```bash
bun run.js --list-types
```
