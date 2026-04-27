# PptxGenJS API Images 官方文档记录

- 记录时间: 2026-04-28
- 文档来源: https://gitbrent.github.io/PptxGenJS/docs/api-images/
- 记录目的: 后续涉及图片能力时，优先查官方 API 文档，不通过翻阅源码猜测行为。

## 关键结论（来自官方文档）

1. addImage 支持两类输入

- `path`: 路径/URL
- `data`: base64 字符串
- 两者至少提供一个

2. 图片基础属性

- 位置尺寸: `x/y/w/h`（支持 inches 或百分比）
- 其他常用项: `altText`, `rotate`, `flipH`, `flipV`, `rounding`, `transparency`, `hyperlink`, `shadow`

3. sizing 正式支持三种类型

- `contain`: 等比完整显示，可能留白
- `cover`: 等比铺满区域，可能裁切
- `crop`: 按 `x/y/w/h` 裁切图像区域

4. sizing 的结构

- `sizing: { type, w, h, x?, y? }`
- `x/y` 仅在 `crop` 下有效

5. 官方性能建议

- 大量图片时，优先使用预编码 base64（`data`）减少运行时读图编码成本

## 与当前项目实现的对齐说明

1. 本项目已实现

- `fit -> sizing.type` 映射（`contain/cover/crop`）
- 视觉占位块（placeholder）扩展项：`placeholderLabel`, `placeholderTone`, `placeholderIcon`

2. 本项目策略差异

- 官方文档示例包含远程 URL（`path: https://...`）
- 当前项目内置视觉槽位仍对远程 URL 采取占位降级策略（不直接拉取）
- 该差异是项目级稳定性策略，不代表 PptxGenJS 原生能力缺失

## 约定（后续执行标准）

- 遇到 PptxGenJS API 细节问题，先查官方文档：
  https://gitbrent.github.io/PptxGenJS/docs/
- 仅在官方文档缺失时，再辅以源码定位实现细节。
- 在代码评审或方案讨论中，引用官方文档条目，不以反编译/源码片段作为第一依据。
