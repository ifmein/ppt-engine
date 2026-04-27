---
name: ppt-engine
description: |
  从用户提供的内容脚本/描述/Markdown 生成 PowerPoint(.pptx) 文件。

  TRIGGER: 当用户提到"做PPT"、"出PPT"、"生成PPT"、"脚本.md"、"做一份演示"、"帮我做个演示稿"、"演示稿"、"自动出幻灯片" 或给了一份类似脚本.md 的内容文件时，务必使用此 skill。

  核心流程：用户提供内容描述（任意格式的 Markdown/脚本.md/口头描述）→ 你阅读理解内容 → 生成结构化的 YAML 配置文件 → 执行 bun run.js 生成 .pptx → 上传 OSS → 汇报结果。

  注意：不要用规则解析器去解析 脚本.md，用 LLM 理解自然语言后直接写 YAML。
  原理：内容 ≠ 展示。内容层 (YAML) 与渲染层 (PptxGenJS) 彻底分离，改内容不动代码，改模板不动内容。
compatibility:
  - bun (>=1.0)
  - pptxgenjs
  - js-yaml
---

# ppt-engine — 脚本驱动 PPT 生成引擎

## 项目位置

```
/Users/jellyfish/www/vhost/ppt-engine/
├── src/
│   ├── cli.js              # CLI 入口，参数解析
│   ├── engine.js           # 核心渲染编排
│   ├── logger.js           # 统一日志（--verbose / --quiet）
│   ├── validate.js         # YAML 校验
│   ├── theme/
│   │   ├── index.js        # 主题解析（preset + 外部 YAML）
│   │   └── palettes.js     # 内置配色预设
│   └── renderers/
│       ├── registry.js     # 注册表（支持插件动态注册）
│       ├── helpers.js      # addSlideMeta 共享函数
│       └── <type>.js       # 11 个独立渲染器
├── plugins/                # 外部插件目录（放 .js 自动注册）
│   ├── README.md           # 插件开发规范
│   └── quote.js            # 引言页示例插件
├── themes/                 # 自定义主题 YAML 目录
│   ├── example.yaml
│   ├── ocean-gradient.yaml
│   └── charcoal-minimal.yaml
├── content/                # 放 YAML 内容文件
├── output/                 # 生成的 .pptx
├── tests/                  # 单元测试
├── run.js                  # 向后兼容入口（6 行）
└── package.json
```

## 基本用法

```bash
cd /Users/jellyfish/www/vhost/ppt-engine
bun run.js content/xxx.yaml              # 生成 output/xxx.pptx
bun run.js content/xxx.yaml -o out.pptx  # 指定输出路径
bun run.js content/xxx.yaml --open       # 生成后直接打开
bun run.js content/xxx.yaml --validate-only  # 仅校验 YAML
bun run.js --list-types                  # 列出所有 slide 类型
bun run.js --list-themes                 # 列出所有主题
bun run.js --help                        # 查看帮助
```

## 工作流程

### 1. 理解内容

仔细阅读用户提供的内容文件（脚本.md / 大纲 / 文档），理解：

- PPT 的标题、用途、受众
- 整体结构（几个部分、几页）
- 每页的核心内容
- 设计偏好（配色、字体、风格）

如果用户只是口头描述，直接进入第2步。

### 2. 写 YAML

根据理解的内容，手写 YAML 文件，保存到 content/ 目录。

YAML 基本框架：

```yaml
meta:
  title: "演示标题"
  author: "公司名"
  subject: "主题"
  layout: "LAYOUT_16x9" # LAYOUT_16x9 / LAYOUT_4x3 / LAYOUT_WIDE

theme:
  preset: "midnight-executive" # 见下方预设配色
  colors: # 可选，手写颜色覆盖预设
    primary: "C41E3A"
  font:
    title: "Microsoft YaHei"
    body: "Microsoft YaHei"

slides:
  # 按顺序定义每一页
  - type: cover
    title: "..."
```

### 3. 执行生成

```bash
cd /Users/jellyfish/www/vhost/ppt-engine
bun run.js content/xxx.yaml --open
```

### 4. 上传 OSS（可选）

```bash
ossutil cp output/xxx.pptx oss://et-datixiu/agent/shared/xxx-日期.pptx
```

生成后给用户汇报结果：页数、文件大小、OSS 链接。

## Slide 类型详解

渲染引擎支持以下 slide 类型，写 YAML 时选择合适的 `type`：

### cover — 封面

```yaml
- type: cover
  title: "主标题"
  subtitle: "副标题" # 可选
  footer: "公司名 | 日期" # 可选
```

渲染：深色背景，左上角定位标题 + 副标题 + 分割线 + 底部信息。

### toc — 目录

```yaml
- type: toc
  title: "内容概览"
  subtitle: "Contents" # 可选
  items:
    - num: "01"
      title: "章节一"
      desc: "简要描述"
```

渲染：编号圆圈 + 标题 + 描述，垂直列表。

### kpi — 关键指标卡片

```yaml
- type: kpi
  title: "核心数据"
  subtitle: "KPI"
  columns: 4 # 一行几个卡片，默认4
  items:
    - value: "28.6 亿"
      label: "全年营收"
      unit: "CNY" # 可选
```

渲染：白色卡片 + 顶部装饰条 + 大字数值 + 标签 + 单位。

### chart — 图表

```yaml
- type: chart
  title: "图表标题"
  subtitle: "Subtitle"
  chart:
    type: bar # bar / line / pie
    direction: col # col (柱状) / bar (条形)
    labels: ["Q1", "Q2", "Q3", "Q4"]
    series:
      - name: "系列名"
        values: [3200, 3800, 4100, 4500]
  sidebar: # 可选，右侧总结卡片
    show: true
    label: "增幅"
    value: "+26%"
    desc: "描述文字"
```

渲染：左侧图表 + 可选右侧总结卡片。
**降级**：chart 没有 labels/series 数据时，自动转为内容页显示 items 文本。

### table — 数据表格

```yaml
- type: table
  title: "表格标题"
  subtitle: "Subtitle"
  headers: ["列1", "列2", "列3"]
  rows:
    - ["数据1", "数据2", "数据3"]
  footer: ["合计", "总计1", "总计2"] # 可选
```

渲染：斑马纹表格 + 深色表头 + 可选合计行。
**容错**：headers 缺失时自动跳过，不崩溃。

### cards — 卡片列表

```yaml
- type: cards
  title: "卡片标题"
  subtitle: "Subtitle"
  columns: 2
  items:
    - tag: "标签"
      tag_color: "3B82F6" # 可选
      title: "卡片标题"
      desc: "描述文字" # 可选，有 tag 时
      result: "结果数据" # 可选，有 tag 时
```

渲染：网格卡片。有 tag → 标签色块 + 标题 + 结果/描述。无 tag → 标题 + 描述。

### columns — 多列内容

```yaml
- type: columns
  title: "标题"
  subtitle: "Subtitle"
  columns: 3
  items:
    - icon: "🚀" # 可选
      title: "列标题"
      desc: "描述文字"
```

渲染：水平多列，每列圆形图标背景 + 标题 + 描述。

### transition — 转场页

```yaml
- type: transition
  title: "章节标题"
  subtitle: "Chapter Title"
  items: ["要点1", "要点2"] # 可选
```

渲染：全屏纯色背景（primary色），居中大标题。

### timeline — 时间轴

```yaml
- type: timeline
  title: "推进时间轴"
  subtitle: "Timeline"
  items:
    - "Q1 筹备"
    - "Q2 试跑"
    - "Q3 扩张"
```

渲染：水平时间轴 + 节点圆圈 + 标签。

### content — 通用内容页

```yaml
- type: content
  title: "页面标题"
  subtitle: "Subtitle"
  items:
    - "要点1"
    - "要点2"
```

渲染：白底 + 顶部装饰线 + 标题 + 左对齐文本列表。

### ending — 尾页

```yaml
- type: ending
  title: "THANK YOU"
  subtitle: "感谢语"
  contact: "联系方式"
```

渲染：深色背景 + 居中大标题 + 分割线 + 联系方式。

### quote — 引言页（插件）

```yaml
- type: quote
  quote: "引言正文，支持长文本自动换行"
  author: "— 作者或来源" # 可选
```

渲染：深色背景 + 大引号装饰 + 居中引言 + 分割线 + 来源。此类型由 `plugins/quote.js` 提供，是插件机制的示例。

## 扩展：自定义插件

在 `plugins/` 目录放置 `.js` 文件，即可自动注册新 slide 类型，无需改核心代码：

```js
// plugins/my-type.js
module.exports = {
  type: "my-type",
  render(pres, s, C, font) {
    /* ... */
  },
};
```

查看已注册类型：`bun run.js --list-types`

## 扩展：自定义主题

在 `themes/` 目录放置 `.yaml` 文件，即可作为主题使用：

```yaml
# themes/my-brand.yaml
primary: "C41E3A"
accent: "FFD700"
# ... 其余颜色字段
```

使用方式：`theme: { preset: "my-brand" }`

查看可用主题：`bun run.js --list-themes`

## 预设配色

| 名称               | 主色           | 辅色           | 氛围     |
| ------------------ | -------------- | -------------- | -------- |
| midnight-executive | #1E2761 深蓝   | #CADCFC 冰蓝   | 商务沉稳 |
| forest-moss        | #2C5F2D 森林绿 | #97BC62 苔藓绿 | 自然环保 |
| coral-energy       | #F96167 珊瑚红 | #F9E795 金色   | 活力热情 |
| warm-terracotta    | #B85042 陶土红 | #E7E8D1 沙色   | 温暖质感 |
| ocean-gradient     | #065A82 深海蓝 | #1C7293 青蓝   | 科技清新 |
| charcoal-minimal   | #36454F 炭灰   | #F2F2F2 米白   | 极简高端 |

## PptxGenJS 常见坑

写 YAML 不用管这些，但如果要改 run.js 渲染引擎时注意：

- **颜色不要 `#` 前缀** — `color: "FF0000"` 不是 `"#FF0000"`
- **不要 8 位 hex 颜色** — 用 `opacity` 属性代替
- **不要复用 option 对象** — PptxGenJS 会原地修改，用工厂函数每次新建
- **Bullet 用 `bullet: true`** — 永远不要用 unicode `•`
- **多行文本用 `breakLine: true`** — 数组项之间加
- **文本框默认有内边距** — 精确对齐时设 `margin: 0`
- **阴影 offset 不能为负** — 用 `angle` 控制方向

## YAML 书写注意事项

1. 每页 YAML 建议加注释说明是哪一页，方便后续调整
2. 内容较长的文本请用 `"` 包裹
3. 来源是 脚本.md 等自然语言文档时，用 LLM 理解后直接写 YAML，不要写规则解析器
4. 图表页没有具体数据，写 chart 类型不填 labels/series 即可，引擎自动降级为文本展示
5. 调试某页时，可在该 slide 加 `disabled: true` 跳过渲染，不删内容
6. 用 `meta.output` 指定默认输出路径（CLI `-o` 优先级更高）
