# ppt-engine — Agent Guidelines

YAML 驱动的 PPT 生成引擎，v2.0.0 模块化架构。

## Build & Test

```bash
bun test                                    # 运行所有单元测试（当前 15 个，全应通过）
bun run lint                                # ESLint 检查 src/（零 error）
bun run.js content/demo-1.yaml --verbose      # 端到端生成演示 PPT
bun run.js content/demo-1.yaml --theme ./themes/my-brand.yaml -o out.pptx  # 使用外挂主题文件
bun run.js --list-types                     # 列出已注册的 slide 类型
bun run.js --list-themes                    # 列出可用内置+项目内主题（src/themes）
```

修改任何 `src/` 文件后，必须 `bun test && bun run lint` 全部通过再提交。

## Architecture

```
src/cli.js          CLI 入口，参数解析
src/engine.js       核心编排：读 YAML → 校验 → 解析主题 → 逐页渲染 → 写文件
src/validate.js     YAML 结构校验，友好报错
src/logger.js       统一日志（setLevel: quiet/normal/verbose）
src/theme/
  palettes.js       6 个内置配色预设（颜色值不含 # 前缀）
  index.js          resolveTheme()：--theme > src/themes preset > 内置 preset > colors 覆盖
src/renderers/
  registry.js       渲染器 Map，async loadPlugins() 扫描 src/plugins/
  helpers.js        addSlideMeta()：支持 hideMeta + layout/header 参数化
  <type>.js         每种 slide 类型独立文件（11 个内置）
src/plugins/        外部插件目录，放 .js 文件即自动注册
src/themes/         外部主题目录，放 .yaml 文件即可用
content/            内容 YAML 文件（用户编写）
tests/              bun:test 单元测试
```

## Conventions

**ESM-only**：项目 `"type": "module"`，所有文件使用 `import/export`，禁止 `require()`。

**新增 slide 类型**：在 `src/plugins/` 创建 `.js` 文件，导出 `export const type` 和 `export function render(pres, s, C, font)`。不需要改核心代码。参考 `src/plugins/quote.js`。

**排版扩展**：支持 `hideMeta: true` 跳过模板头；支持 `layout` 为各 slide 提供位置/字号覆盖。

**新增主题**：推荐用 `--theme <path-to-theme.yaml>` 直接外挂；也可在 `src/themes/` 创建 `.yaml` 并通过 `theme.preset` 引用。字段参考 `src/themes/example.yaml`，颜色值不带 `#`。

**主题优先级**：CLI `--theme` > `src/themes/<preset>.yaml` > 内置 preset；`theme.colors` 可在已解析主题上继续覆盖。

**主题列表边界**：`--list-themes` 只显示内置主题和 `src/themes/` 目录主题，不包含临时传入的 `--theme` 文件。

**PptxGenJS 关键规则**：

- 颜色不要 `#` 前缀：`"FF0000"` 而非 `"#FF0000"`
- 不要复用 option 对象，每次新建
- 使用 `bullet: true`，不要 unicode `•`

**输出路径优先级**：CLI `-o` > `meta.output` > `content/<name>_YYYYMMDDHHmmss.pptx`

**跳过某页调试**：在 slide 上加 `disabled: true`，不删内容。

## Skill

详细的 YAML 编写参考和 slide 类型速查：`references/ppt-engine/SKILL.md`
