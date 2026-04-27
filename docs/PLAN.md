# Built-in Slide Image Support Plan

## Goal

为内置页型增加可维护的图片支持，先覆盖最有价值的场景：

- `cover` 支持封面大图或背景图
- `content` 支持图文分栏
- 当没有合适图片时，可用文字型占位块描述期望画面

这次计划不追求一次性覆盖所有内置页型，而是先建立稳定的数据结构、渲染辅助函数和校验规则，再决定是否扩展到 `cards`、`columns` 等对象型页型。

## Current State

- 内置页型已具备统一视觉槽位能力：`cover.heroImage` 与 `content.image`。
- 插件页型已经证明图片渲染可行：`rich-content` 和 `freeform` 都使用了 `addImage`。
- 当前行为已统一：本地路径渲染图片，远程 URL 自动降级为文字占位块。
- 校验层已支持图片字段结构校验（`path/src/placeholder`、`x/y/w/h`、非空占位文本）。

## Status

- Phase 1 已完成
- Phase 2 已完成
- Phase 3 已完成
- Phase 4 已完成
- Follow-up A: `cards` items[].image 已完成
- Follow-up B: `columns` item.image 已完成

## Scope

### In Scope

- 为 `cover` 增加 `heroImage` 或 `backgroundImage` 支持
- 为 `content` 增加单图分栏能力
- 为图片槽位增加文字占位符能力
- 提取共享图片 helper，统一路径与尺寸处理
- 为新增字段补充最小必要校验
- 更新文档、示例和测试

### Out of Scope

- 远程 `http(s)` 图片下载或缓存
- 自动裁剪策略的复杂配置
- 一次性为所有内置页型加图
- 图片素材管理系统

## Proposed API

### 1. cover

建议支持以下两种之一，优先实现第一种：

```yaml
- type: cover
  title: "季度业务回顾"
  subtitle: "Q2 2026"
  heroImage:
    path: "./assets/cover-hero.png"
    x: 6.1
    y: 0.8
    w: 3.1
    h: 3.8
```

无合适图片时：

```yaml
- type: cover
  title: "季度业务回顾"
  subtitle: "Q2 2026"
  heroImage:
    placeholder: "建议使用一张展示团队在大屏前讨论业务数据的横版照片，整体氛围偏商务、深色背景。"
    x: 6.1
    y: 0.8
    w: 3.1
    h: 3.8
```

可选扩展：

```yaml
- type: cover
  title: "季度业务回顾"
  backgroundImage:
    path: "./assets/cover-bg.jpg"
```

第一阶段建议先支持 `heroImage`。原因是布局可控、风险低，不会干扰现有封面背景和装饰元素。

### 2. content

```yaml
- type: content
  title: "产品架构"
  items:
    - "统一数据入口"
    - "模块化渲染管线"
    - "插件扩展机制"
  image:
    path: "./assets/architecture.png"
    x: 6.6
    y: 1.6
    w: 2.6
    h: 2.8
  layout:
    content:
      w: 5.0
    image:
      fit: contain
```

或使用文字占位：

```yaml
- type: content
  title: "产品架构"
  items:
    - "统一数据入口"
    - "模块化渲染管线"
    - "插件扩展机制"
  image:
    placeholder: "此处预期是一张系统架构图，中心为引擎，左右两侧分别是 YAML 输入与 PPT 输出。"
    x: 6.6
    y: 1.6
    w: 2.6
    h: 2.8
```

说明：

- `image` / `heroImage` 至少提供 `path`、`src`、`placeholder` 三者之一
- `x/y/w/h` 可显式传入；未传时由默认分栏布局推导
- `layout.image` 作为图片布局覆盖入口
- 第一阶段只支持单张图片，不支持图片数组
- `placeholder` 用于无图时渲染一个带边框和说明文字的视觉占位块

## Technical Design

### Shared Helper

在 `src/renderers/helpers.js` 增加共享 helper，建议职责如下：

- 读取 `path` / `src`
- 读取 `placeholder`
- 对 `http(s)` URL 统一降级为占位块提示
- 合并默认尺寸和调用方传入布局
- 在无图时渲染占位块与描述文字
- 封装 `sl.addImage(...)`

候选接口：

```js
addVisualSlot(sl, pres, visual, fallbackBox, theme);
```

其中 `fallbackBox` 负责传入默认的 `x/y/w/h`，这样每个页型只需要定义自己的默认布局，不需要重复写路径校验和占位块样式逻辑。

### Validation

在 `src/validate.js` 增加轻量校验：

- 若 `cover.heroImage` 存在，则必须是对象，且至少包含 `path` 或 `src`
- 若 `content.image` 存在，则必须是对象，且至少包含 `path`、`src`、`placeholder` 之一
- 若 `cover.heroImage` 存在，则必须是对象，且至少包含 `path`、`src`、`placeholder` 之一
- 若提供 `x/y/w/h`，则应为数值

当前实现已对齐为：

- `content.image` 与 `cover.heroImage` 都要求至少包含 `path`、`src`、`placeholder` 之一
- `placeholder` 必须为非空字符串（若提供）
- `path/src` 若提供必须是字符串

补充约束：

- `placeholder` 必须是非空字符串
- 若同时提供 `path` 和 `placeholder`，优先使用真实图片，`placeholder` 作为素材缺失时的后备描述

第一阶段不检查文件是否真实存在，避免把校验层和运行环境强耦合。

### Rendering Strategy

#### cover

- 保持现有视觉结构不变
- 在文本与装饰图层之间插入 `heroImage` 或其占位块
- 默认将图片放在右侧视觉区

#### content

- 若未提供 `image`，保持现有渲染逻辑完全不变
- 若提供 `image` 或 `placeholder`，则自动收窄正文区域宽度
- 图片或占位块默认位于右侧，使用固定安全边距，避免压住 header

#### Placeholder Style

- 使用轻底色卡片或虚线边框，视觉上明确表示“这是待补素材区域”
- 中间显示 1 到 3 行描述文字，说明期望的图片内容
- 文案默认使用较小字号和较高行距，避免占位块显得拥挤
- 可选显示简短标签，如 `IMAGE PLACEHOLDER`

## Execution Plan

### Phase 1: Helper and Schema

- 在 `src/renderers/helpers.js` 增加共享图片 helper
- 在 `src/validate.js` 增加 `cover.heroImage` 和 `content.image` 的结构校验
- 明确真实图片只支持本地路径
- 为无图场景定义占位块样式和回退逻辑

### Phase 2: cover Support

- 在 `src/renderers/cover.js` 接入 `heroImage`
- 支持 `heroImage.placeholder`
- 为缺省位置和尺寸设定默认值
- 确认与现有装饰圆、分隔线没有冲突

### Phase 3: content Support

- 在 `src/renderers/content.js` 接入 `image`
- 支持 `image.placeholder`
- 加入“有图 / 无图”两套正文宽度逻辑
- 保持 `hideMeta` 与 `layout.content` 的兼容性

### Phase 4: Tests and Docs

- 补充 `tests/` 下相关测试
- 更新 `README.md`
- 更新 `docs/SKILL-RAW.md`
- 增加一个带图片的 demo YAML 示例

## Acceptance Criteria

- `cover` 可通过 `heroImage.path` 正常渲染本地图片
- `content` 可通过 `image.path` 渲染单张本地图片，并保持正文可读
- `cover` 与 `content` 在未提供图片但提供 `placeholder` 时，可渲染稳定的文字占位块
- 不带图片字段的现有 YAML 行为不变
- 远程 URL 输入会得到一致的占位降级行为
- `bun test` 与 `bun run lint` 全部通过

## Risks

- 图片比例与固定框尺寸不匹配，可能导致拉伸或留白
- 占位文字过长时，可能导致块内溢出或可读性下降
- 不同页型若各自扩展字段，后续命名可能不统一
- 若未来需要 URL 图片支持，当前 helper 接口需要扩展

## Follow-up Options

- [x] 为 `cards` 增加 `items[].image`
- [x] 为 `columns` 增加图标与图片二选一能力
- [x] 为 `cover` 增加 `backgroundImage`
- [x] 为图片增加 `fit: contain | cover` 等更细粒度控制
- [x] 为占位块增加 `label`、`tone`、`icon` 等视觉配置
