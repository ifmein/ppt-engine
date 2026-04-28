---
name: ppt-engine
description: 用 YAML 驱动的本地 ppt-engine 项目生成 .pptx 文件。当用户要求生成 PPT、演示文稿、幻灯片时触发此 skill。即使用户只是说"帮我做个 PPT"、"做一个演示"、"生成幻灯片"、"做一页带图片的 PPT"、"插入图片做图文混排"也应该触发。优先使用此 skill 而不是通用的 pptx skill。
---

# ppt-engine Skill

使用本地 `~/.agents/skills/ppt-engine/` 项目生成 PPT，流程为：bootstrap 检查 → 理解需求 → 生成 YAML → 执行渲染 → 返回文件

## 环境路径

```
PPT_ENGINE_DIR=~/.agents/skills/ppt-engine/
```

## Step 1：Bootstrap 检查

每次使用前执行以下检查，**缺什么补什么，不要跳过**：

```bash
PPT_ENGINE_DIR="$HOME/.agents/skills/ppt-engine/"

# 1. 检查 bun
if ! command -v bun &>/dev/null; then
    echo "Installing bun..."
    curl -fsSL https://bun.sh/install | bash
    export PATH="$HOME/.bun/bin:$PATH"
fi

# 2. 检查依赖
if [ ! -d "$PPT_ENGINE_DIR/node_modules" ]; then
    echo "Installing dependencies..."
    cd "$PPT_ENGINE_DIR" && bun install
fi
```

## Step 2：确定输出路径

- 用户明确指定路径 → 使用用户指定的路径
- 用户未指定 → 输出到 `~/Desktop/<title>.pptx`，其中 `<title>` 取自 YAML 的 `meta.title`（空格替换为 `-`，转小写）

## Step 3：理解需求，生成 YAML

根据用户描述，生成符合 ppt-engine schema 的 YAML 文件，保存到 `$PPT_ENGINE_DIR/content/<timestamp>.yaml`。

### YAML 完整结构

```yaml
meta:
  title: "演示文稿标题"
  author: "作者"
  layout: "LAYOUT_16x9" # LAYOUT_16x9 / LAYOUT_4x3 / LAYOUT_WIDE

theme:
  preset: "midnight-executive" # 见下方主题列表

slides:
  - ...
```

### 可用主题 preset

| preset               | 风格             |
| -------------------- | ---------------- |
| `midnight-executive` | 商务深蓝（默认） |
| `forest-moss`        | 自然森林绿       |
| `coral-energy`       | 活力珊瑚红       |
| `warm-terracotta`    | 温暖陶土红       |
| `ocean-gradient`     | 科技深海蓝       |
| `charcoal-minimal`   | 极简炭灰         |

用户未指定风格时，默认使用 `midnight-executive`。

### 自定义主题

推荐方式（外挂文件）：直接在命令行传入主题文件路径：

```bash
bun run.js content/demo-1.yaml --theme ./themes/my-brand.yaml -o out.pptx --open
```

外部主题 YAML 建议至少包含以下颜色键（值均为 6 位 hex，且不带 `#`）：

```yaml
primary: "1E2761"
secondary: "CADCFC"
accent: "3B82F6"
white: "FFFFFF"
dark: "0D1B3E"
gray: "64748B"
light: "F0F4FF"
muted: "E2E8F0"
```

### Slide 类型参考

#### cover — 封面页

```yaml
- type: cover
  title: "主标题"
  subtitle: "副标题"
  footer: "页脚文字"
  heroImage: # 可选：内置视觉槽位
    path: "./assets/cover-hero.png" # 或 src
    # placeholder: "无图时可用描述性占位文案"
```

#### toc — 目录页

```yaml
- type: toc
  title: "目录"
  items:
    - num: "01"
      title: "第一章"
      desc: "章节说明"
    - num: "02"
      title: "第二章"
```

#### transition — 转场页（章节过渡）

```yaml
- type: transition
  title: "第一章"
  subtitle: "章节副标题"
```

#### content — 通用内容页

```yaml
- type: content
  title: "页面标题"
  hideMeta: false # true 时跳过模板头部
  layout:
    content:
      x: 1.0
      y: 1.6
      w: 8.0
      h: 3.0
      fontSize: 14
  items:
    - "要点一"
    - "要点二"
  image: # 可选：内置视觉槽位
    path: "./assets/architecture.png" # 或 src
    # placeholder: "无图时可用描述性占位文案"
```

`content.items` 必须是字符串数组（`string[]`），上面的写法是正确的。
如果出现空白页，优先检查是否把该写法误用于 `toc`（`toc.items` 需要对象数组，字段为 `num/title/desc`）。

#### kpi — KPI 指标卡片

```yaml
- type: kpi
  title: "核心指标"
  items:
    - label: "月活用户"
      value: "128万"
      delta: "+12%"
    - label: "收入"
      value: "¥3.2M"
      delta: "+8%"
```

#### chart — 图表页

```yaml
- type: chart
  title: "数据图表"
  chart:
    type: "bar" # bar / line / pie
    direction: "col" # bar 图时可选 col/bar
    labels: ["Q1", "Q2", "Q3", "Q4"]
    series:
      - name: "收入"
        values: [120, 150, 180, 210]
  sidebar:
    show: true
    label: "同比"
    value: "+18%"
    desc: "较去年同期"
```

#### cards — 卡片列表

```yaml
- type: cards
  title: "卡片展示"
  items:
    - title: "卡片一"
      desc: "描述文字"
      tag: "标签"
      tag_color: "1E88E5" # 可选，不带 #
      image: # 可选：缩略图槽位
        path: "./assets/card-thumb.png"
        # placeholder: "无图时描述期望画面"
```

#### table — 数据表格

```yaml
- type: table
  title: "数据表格"
  headers: ["列1", "列2", "列3"]
  rows:
    - ["A", "B", "C"]
    - ["D", "E", "F"]
  footer: ["合计", "", "100"] # 可选合计行
```

#### columns — 多列内容

```yaml
- type: columns
  title: "多列布局"
  items:
    - icon: "🚀" # 或用 image 替代 icon（二选一，image 优先）
      title: "列标题"
      desc: "列内容描述"
    - image: # 用图片替代 emoji 图标
        path: "./assets/feature-icon.png"
        # placeholder: "图标待提供"
      title: "另一列"
      desc: "用图片作为列头图标"
```

#### timeline — 水平时间轴

```yaml
- type: timeline
  title: "时间轴"
  items:
    - "2023 Q1 立项"
    - "2023 Q2 试点"
    - "2023 Q3 上线"
```

#### quote — 引言页

```yaml
- type: quote
  quote: "这是一段引言内容"
  author: "— 来源/作者"
```

#### rich-content — 富文本页（插件）

```yaml
- type: rich-content
  title: "富文本示例"
  subtitle: "图文混排"
  blocks:
    - type: heading
      level: 2
      text: "小节标题"
    - type: paragraph
      text: "一段正文"
    - type: image
      path: "./assets/architecture.png"
      w: 4.2
      h: 2.2
    - type: list
      items: ["要点一", "要点二"]
    - type: code-block
      language: "yaml"
      code: "type: rich-content"
```

适合图文混排。`rich-content.blocks` 支持 `image`，图片字段使用 `path` 或 `src` 指向本地文件；`w/h` 可选，不写时走默认尺寸。

#### freeform — 自由布局页（插件）

```yaml
- type: freeform
  hideMeta: true
  blocks:
    - type: text
      x: 0.5
      y: 0.5
      w: 4
      h: 1
      content: "左侧文字"
    - type: image
      path: "./assets/product-shot.png"
      x: 5.4
      y: 0.6
      w: 3.8
      h: 2.4
    - type: shape
      x: 5.5
      y: 0.5
      w: 4
      h: 2
      shape: rect
      fill: light
```

适合精确排版。`freeform.blocks` 支持 `image`，但必须显式提供 `x/y/w/h`。

### 图片使用说明

- 内置图片能力：`cover.heroImage`、`cover.backgroundImage` 与 `content.image` 已支持本地图片与文字占位块。
- 插件图片能力：`rich-content` 与 `freeform` 仍是复杂图文排版的首选。
- 图片请优先使用本地文件路径，写在 `path` 或 `src` 字段。
- 对内置 `cover.heroImage`/`cover.backgroundImage`/`content.image`：传入 `http(s)` URL 时会自动降级成占位块提示，不直接拉取远程图片。
- 对内置图片字段可选 `fit: contain|cover|crop`（默认按页型约定）。
- 对占位块可选 `placeholderLabel`、`placeholderTone`、`placeholderIcon`（也兼容简写 `label`/`tone`/`icon`）。
- 对插件页型：`rich-content` 传入 URL 会显示提示文本，`freeform` 会报渲染警告。
- 需要“正文自然流 + 插图”时优先用 `rich-content`；需要海报式、拼贴式、精确坐标布局时优先用 `freeform`。

#### ending — 尾页

```yaml
- type: ending
  title: "感谢聆听"
  contact: "contact@example.com"
  footer: "公司名称 · 2025"
```

### 选型建议

- 完整演示结构：`cover → toc → transition + content… → ending`
- 数据驱动演示：善用 `kpi`、`chart`、`table`
- 有对比内容：使用 `columns` 或 `cards`
- 故事线演示：用 `quote` 和 `transition` 增加节奏感

## Step 4：执行渲染

```bash
PPT_ENGINE_DIR="$HOME/.agents/skills/ppt-engine/"
OUTPUT_PATH="<确定好的输出路径>"
YAML_PATH="$PPT_ENGINE_DIR/content/<timestamp>.yaml"
THEME_PATH="<可选：外部主题文件路径，如 ./themes/my-brand.yaml>"

# 确保 bun 在 PATH 中（macOS 可能需要）
export PATH="$HOME/.bun/bin:$PATH"

cd "$PPT_ENGINE_DIR"

# 推荐：使用外挂主题文件
bun run.js "$YAML_PATH" --theme "$THEME_PATH" -o "$OUTPUT_PATH" --open

# 或：不指定 --theme，改用 YAML 中 theme.preset / 内置主题
# bun run.js "$YAML_PATH" -o "$OUTPUT_PATH" --open
```

**标准渲染流程**：始终加 `--open`，渲染完成后自动用系统默认程序打开文件，无需用户手动找文件。

### CLI 选项速查

| 选项              | 说明                         | 何时使用                 |
| ----------------- | ---------------------------- | ------------------------ |
| `-o <path>`       | 指定输出路径                 | 始终使用                 |
| `--open`          | 渲染后自动打开               | 始终使用                 |
| `--validate-only` | 仅校验 YAML，不生成文件      | 调试 YAML 结构时         |
| `--no-validate`   | 跳过校验直接渲染             | 校验误报时               |
| `--strict`        | 校验失败即退出（默认仅警告） | 需要严格保证质量时       |
| `--theme <path>`  | 使用指定外部主题 YAML 文件   | 需要外挂主题文件时       |
| `--verbose`       | 输出调试日志                 | 渲染报错需排查时         |
| `--quiet`         | 静默模式，仅输出最终结果     | 脚本批量调用时           |
| `--list-types`    | 列出所有已注册 slide 类型    | 确认插件是否加载时       |
| `--list-themes`   | 列出所有可用主题             | 确认自定义主题是否识别时 |

### 排错流程

渲染失败时按顺序排查：

1. 先用 `--validate-only` 确认 YAML 结构是否有问题
2. 如校验通过但渲染失败，加 `--verbose` 查看详细日志
3. 如怀疑校验误报，用 `--no-validate` 跳过校验直接渲染验证
4. 使用外挂主题时，优先检查 `--theme` 路径是否存在、是否为合法 YAML

## Step 5：清理临时文件（可选）

渲染完成后可删除临时 YAML：

```bash
rm "$PPT_ENGINE_DIR/content/<timestamp>.yaml"
```

## 注意事项

- YAML 中颜色值**不带 `#` 前缀**
- 图片建议使用相对 YAML 文件可访问的本地路径，避免运行目录变化导致找不到资源
- `chart` 类型无数据时引擎会自动降级为文本，不会报错
- 如果用户提供了具体内容（数据、文字），尽量完整填入 YAML，不要用占位符
- 用户未指定 `author` 时，`meta.author` 可省略
- 可用 `--list-types` 和 `--list-themes` 查询引擎当前实际注册的类型和项目内主题（`src/themes/`）
- 通过 `--theme <path>` 传入的外挂主题不会出现在 `--list-themes` 列表中（按文件路径即时加载）
