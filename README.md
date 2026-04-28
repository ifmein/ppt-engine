# ppt-engine

YAML 驱动的 PPT 生成引擎。用结构化 YAML 描述演示文稿内容，引擎负责调用 PptxGenJS 渲染为 `.pptx` 文件。

## 快速开始

**环境要求**：[Bun](https://bun.sh) ≥ 1.0

```bash
# 安装依赖
bun install

# 生成演示 PPT
bun run.js content/demo-1.yaml --open

# 生成到指定路径
bun run.js content/demo-1.yaml -o content/my-deck.pptx
```

## YAML 结构

```yaml
meta:
  title: "演示文稿标题"
  author: "作者"
  layout: "LAYOUT_16x9" # LAYOUT_16x9 / LAYOUT_4x3 / LAYOUT_WIDE

theme:
  preset: "midnight-executive" # 使用内置配色预设
  colors: # 可选：手写颜色覆盖预设（不带 # 前缀）
    primary: "1E2761"

slides:
  - type: cover
    title: "封面标题"
    subtitle: "副标题"
    footer: "页脚文字"

  - type: content
    title: "章节标题"
    hideMeta: false # 可选：true 时跳过模板头部
    layout: # 可选：各 renderer 的布局参数
      content:
        x: 1.0
        y: 1.6
        w: 8.0
        h: 3.2
    items:
      - "要点一"
      - "要点二"
```

完整示例见 [`content/demo-1.yaml`](content/demo-1.yaml)。

## Slide 类型

| 类型           | 说明                                                 |
| -------------- | ---------------------------------------------------- |
| `cover`        | 封面页，深色背景 + 大标题，支持 `heroImage`          |
| `toc`          | 目录页，编号圆圈 + 章节列表                          |
| `kpi`          | KPI 指标卡片，支持多列                               |
| `chart`        | 图表页（bar / line / pie），无数据时降级为文本       |
| `cards`        | 卡片列表，支持标签和自定义颜色，支持 `items[].image` |
| `table`        | 数据表格，斑马纹 + 可选合计行                        |
| `columns`      | 多列内容，支持 emoji 图标或 `items[].image`          |
| `transition`   | 转场页，全色背景 + 章节标题                          |
| `timeline`     | 水平时间轴，节点圆圈 + 标签                          |
| `content`      | 通用内容页，左对齐文本列表，支持 `image`             |
| `ending`       | 尾页，深色背景 + 联系方式                            |
| `quote`        | 引言页（插件），大字引用 + 来源                      |
| `rich-content` | 富文本页（插件），支持标题/段落/列表/代码块          |
| `freeform`     | 自由布局页（插件），按 blocks 绝对坐标绘制           |

## 排版扩展

- `hideMeta: true`：跳过 `addSlideMeta` 模板头（顶部线 + 标题 + 副标题）。
- `layout`：每个 slide 可传布局参数覆盖默认坐标/字号。
- `addSlideMeta` 也支持 `layout.meta` 或 `layout.header` 覆盖标题区样式。

示例：

```yaml
- type: content
  title: "自定义排版"
  hideMeta: true
  layout:
    content:
      x: 0.7
      y: 0.6
      w: 8.6
      h: 4.4
      fontSize: 16
  items:
    - "这一页完全不使用模板头部"
```

## 图片与占位符

`cover` 和 `content` 内置支持视觉槽位字段：

- `cover.heroImage`
- `cover.backgroundImage`
- `content.image`
- `cards.items[].image`
- `columns.items[].image`

前两者都支持以下规则：

- 至少提供 `path`、`src`、`placeholder` 三者之一
- 提供本地 `path/src` 时，渲染真实图片
- 仅提供 `placeholder` 时，渲染文字占位块
- 提供远程 `http(s)` URL 时，自动降级为占位块提示（不会直接拉取远程图片）
- 可选 `fit: contain | cover | crop` 控制图片填充方式
- 可选占位样式字段：`placeholderLabel`、`placeholderTone`、`placeholderIcon`

`cards.items[].image` 和 `columns.items[].image` 同样支持 `path/placeholder`，规则一致；`columns` 中 `item.image` 与 `item.icon` 二选一，优先使用 `image`。

示例：

```yaml
- type: cover
  title: "季度业务回顾"
  backgroundImage:
    path: "./assets/cover-bg.jpg"
    fit: "cover"
  heroImage:
    placeholder: "建议使用一张团队围绕大屏讨论业务数据的横版照片。"
    placeholderLabel: "HERO"
    placeholderTone: "warning"
    placeholderIcon: "⚠"

- type: content
  title: "产品架构"
  items:
    - "统一数据入口"
    - "模块化渲染管线"
  image:
    placeholder: "此处预期是一张系统架构图，中心为引擎，两侧分别是 YAML 输入与 PPT 输出。"
```

## 内置主题

| 预设名               | 风格             |
| -------------------- | ---------------- |
| `midnight-executive` | 商务深蓝（默认） |
| `forest-moss`        | 自然森林绿       |
| `coral-energy`       | 活力珊瑚红       |
| `warm-terracotta`    | 温暖陶土红       |
| `ocean-gradient`     | 科技深海蓝       |
| `charcoal-minimal`   | 极简炭灰         |

可通过 `--theme <path-to-theme.yaml>` 直接加载外挂主题文件：

```bash
bun run.js content/demo-1.yaml --theme ./themes/my-brand.yaml -o out.pptx
```

也可在 `src/themes/` 目录放置 `.yaml` 文件新增项目内主题，参考 [`src/themes/example.yaml`](src/themes/example.yaml)。

## CLI 参考

```
bun run.js <content.yaml>              生成 PPT 到 content/
bun run.js <content.yaml> -o <path>    指定输出路径
bun run.js <content.yaml> --theme <path> 使用外挂主题 YAML
bun run.js --list-types                列出所有 slide 类型
bun run.js --list-themes               列出所有可用主题
bun run.js <content.yaml> --validate-only   仅校验 YAML
bun run.js <content.yaml> --open       生成后直接打开
bun run.js <content.yaml> --verbose    输出调试日志
bun run.js <content.yaml> --quiet      静默模式
bun run.js <content.yaml> --strict     校验失败即退出
```

## 开发

```bash
bun test          # 运行单元测试（当前 15 个）
bun run lint      # ESLint 检查
bun run format    # Prettier 格式化
bun run dev       # watch 模式，修改 YAML 自动重新生成
```

### 新增 Slide 类型

在 `src/plugins/` 目录创建 `.js` 文件，引擎启动时自动注册：

```js
// src/plugins/my-type.js
export const type = "my-type";

export function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.addText(s.title, { x: 1, y: 2, w: 8, h: 1, color: C.primary });
}
```

详细开发指南见 [`src/plugins/README.md`](src/plugins/README.md)。

## 架构

```
src/
  cli.js            CLI 入口，参数解析
  engine.js         核心编排：读 YAML → 校验 → 渲染 → 写文件
  validate.js       YAML 结构校验，友好报错
  logger.js         统一日志（quiet / normal / verbose）
  theme/
    palettes.js     6 个内置配色预设
    index.js        resolveTheme()
  renderers/
    registry.js     渲染器注册表，支持插件动态加载
    helpers.js      addSlideMeta() 等共享辅助
    <type>.js       每种 slide 类型独立文件（11 个内置，插件会动态扩展）
src/plugins/        外部插件（自动注册）
src/themes/         外部主题 YAML（自动识别）
content/            内容 YAML 文件
tests/              bun:test 单元测试
```

## 技术栈

- **运行时**：[Bun](https://bun.sh) ≥ 1.0
- **PPT 生成**：[PptxGenJS](https://gitbrent.github.io/PptxGenJS/) ^3.12.0
- **YAML 解析**：[js-yaml](https://github.com/nodeca/js-yaml) ^4.1.1
- **测试**：bun:test
- **Lint / Format**：ESLint + Prettier
