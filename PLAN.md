# PLAN.md — ppt-engine 重构规划

> **Plan Start Date**: 2026-04-27
> **基准版本**: v1.0.0（单文件架构）
> **目标版本**: v2.0.0（模块化 + 插件化 + 工程化）
> **执行人**: 独立开发者 + AI Agent

---

## 一、背景与目标

### 当前架构痛点

| 问题                                               | 影响                                      |
| -------------------------------------------------- | ----------------------------------------- |
| `run.js` 单文件 ~750 行，渲染逻辑全部耦合          | 添加新 slide 类型需改核心文件，上线风险高 |
| 无 YAML 校验，错误信息不可读                       | 内容编写者调试困难                        |
| 配色预设和渲染逻辑混在同一文件                     | 主题扩展和渲染扩展互相干扰                |
| 无测试、无 lint、无类型标注                        | 无法安全重构，代码质量无保证              |
| 无插件机制，第三方无法贡献 slide 类型              | 生态无法扩展                              |
| CLI 极简，无 `--help`/`--validate`/`--list-themes` | 使用体验差                                |
| `template/` 目录空置，自定义模板无路可走           | 功能规划与实现脱节                        |

### 重构目标

1. **可扩展性** — 每种 slide 类型独立文件，支持外部插件动态注册
2. **工程化** — 完整的 lint / format / test / 模块化目录结构
3. **开发者体验** — 清晰的错误提示、YAML 校验、watch 模式
4. **向后兼容** — 现有 YAML 文件无需修改，`bun run.js` 命令继续可用

---

## 二、目标架构

```
ppt-engine/
├── src/
│   ├── cli.js                  # CLI 入口，参数解析
│   ├── engine.js               # 核心渲染编排
│   ├── theme/
│   │   ├── index.js            # 主题解析（preset + 自定义覆盖）
│   │   └── palettes.js         # 内置配色预设
│   ├── renderers/
│   │   ├── registry.js         # 渲染器注册表（支持插件动态注册）
│   │   ├── helpers.js          # addSlideMeta 等共享辅助函数
│   │   ├── cover.js
│   │   ├── toc.js
│   │   ├── kpi.js
│   │   ├── chart.js
│   │   ├── table.js
│   │   ├── cards.js
│   │   ├── columns.js
│   │   ├── transition.js
│   │   ├── timeline.js
│   │   ├── content.js
│   │   └── ending.js
│   ├── validate.js             # YAML schema 校验 + 友好报错
│   └── logger.js               # 统一日志（支持 --verbose / --quiet）
├── themes/                     # 自定义主题 YAML 文件（可扩展）
│   └── example.yaml
├── plugins/                    # 自定义 slide 渲染器插件目录
│   └── README.md
├── content/                    # 内容 YAML（不动）
│   └── demo.yaml
├── tests/
│   ├── theme.test.js
│   ├── validate.test.js
│   └── renderers/
│       ├── cover.test.js
│       └── registry.test.js
├── output/                     # 生成产物（不动）
├── run.js                      # 向后兼容入口 → src/cli.js
├── package.json
├── .eslintrc.json
├── .prettierrc
└── PLAN.md
```

---

## 三、分阶段执行计划

---

### Phase 1 — 模块拆分与目录骨架

**周期**: 2026-04-27 ~ 2026-04-28
**目标**: 将 `run.js` 按职责拆分到 `src/` 各模块，原有功能 100% 保留

#### 任务

- [ ] **1.1** 创建 `src/` 目录结构，建立所有子目录和空文件占位
- [ ] **1.2** 提取 `PALETTES` 到 `src/theme/palettes.js`，导出命名常量
- [ ] **1.3** 提取 `resolveTheme()` 到 `src/theme/index.js`，支持加载外部 YAML 主题文件
- [ ] **1.4** 提取 `addSlideMeta()` 到 `src/renderers/helpers.js`
- [ ] **1.5** 逐一提取每个 slide 渲染函数到 `src/renderers/<type>.js`，每个文件导出 `render(pres, s, C, font)` 函数
- [ ] **1.6** 创建 `src/renderers/registry.js`，自动 import 所有内置渲染器并挂载到 `Map`
- [ ] **1.7** 提取核心渲染编排到 `src/engine.js`（读 YAML → 解析主题 → 循环渲染 → 写文件）
- [ ] **1.8** 提取 CLI 参数解析到 `src/cli.js`
- [ ] **1.9** 更新 `run.js` 为一行入口：`import './src/cli.js'`
- [ ] **1.10** 运行 `bun run.js content/demo.yaml` 验证输出与 v1.0.0 一致

**验收标准**:

- `bun run.js content/demo.yaml` 正常生成 PPT，页数与原版相同
- `run.js` 不超过 5 行
- `src/renderers/` 下有 11 个独立渲染器文件

**依赖**: 无

---

### Phase 2 — 核心系统强化

**周期**: 2026-04-29 ~ 2026-04-30
**目标**: 完善 YAML 校验、日志系统、CLI 功能、插件注册机制

#### 任务

- [ ] **2.1** 实现 `src/validate.js`：校验 YAML 必填字段（`meta.title`、`meta.layout`、`slides` 数组非空），未知 `type` 提示可用类型列表，字段类型错误给出行号和原因
- [ ] **2.2** 在 `src/engine.js` 中渲染前调用 `validate()`，默认阻断执行（加 `--no-validate` 可跳过）
- [ ] **2.3** 实现 `src/logger.js`：支持 `--verbose`（调试级别）和 `--quiet`（仅输出结果），统一替换散落的 `console.log/warn/error`
- [ ] **2.4** 完善 `src/cli.js` 命令行参数：
  - `--help` — 打印用法说明
  - `--version` — 打印当前版本
  - `--list-themes` — 列出所有内置 + 外部主题
  - `--list-types` — 列出所有已注册 slide 类型
  - `--validate-only` — 仅校验不渲染
  - `--open` — 生成后打开（原有功能保留）
- [ ] **2.5** 实现 `src/theme/index.js` 支持从 `themes/*.yaml` 加载自定义主题，格式与 YAML content 的 `theme.colors` 一致
- [ ] **2.6** 实现插件加载：`src/renderers/registry.js` 在初始化时扫描 `plugins/` 目录，自动 `import` 导出 `{ type, render }` 的文件并注册
- [ ] **2.7** 在 `plugins/README.md` 中写插件编写规范（接口约定、示例最小插件）
- [ ] **2.8** 更新 `references/ppt-engine/SKILL.md` 中的目录结构图和新增 CLI 参数

**验收标准**:

- `bun run.js --help` 输出完整用法
- `bun run.js --list-types` 列出 11 个内置类型
- 输入错误 YAML 时，错误提示包含字段名和建议
- 放置一个最小插件到 `plugins/`，`bun run.js --list-types` 中能看到它

**依赖**: Phase 1 完成

---

### Phase 3 — 工程化基础设施

**周期**: 2026-05-01 ~ 2026-05-02
**目标**: 建立 lint、格式化、测试体系，确保代码质量可维护

#### 任务

- [ ] **3.1** 安装并配置 ESLint：`bun add -d eslint`，写 `.eslintrc.json`（推荐 eslint:recommended + no-unused-vars + no-console 规则）
- [ ] **3.2** 安装并配置 Prettier：`bun add -d prettier`，写 `.prettierrc`（单引号、2空格、无分号）
- [ ] **3.3** 在 `package.json` 中添加脚本：
  - `"lint": "eslint src/"`
  - `"format": "prettier --write src/"`
  - `"test": "bun test"`
  - `"dev": "bun --watch run.js content/demo.yaml"` (watch 模式)
- [ ] **3.4** 编写测试 `tests/theme.test.js`：覆盖 `resolveTheme()` 的 preset / 覆盖 / fallback 三个分支
- [ ] **3.5** 编写测试 `tests/validate.test.js`：覆盖缺失 `meta`、缺失 `slides`、未知 `type` 三个校验场景
- [ ] **3.6** 编写测试 `tests/renderers/registry.test.js`：验证所有 11 个内置渲染器均已注册
- [ ] **3.7** 运行 `bun test`，所有测试通过；运行 `bun run lint`，零 error
- [ ] **3.8** 更新 `package.json`：`"version": "2.0.0"`，补充 `"main"`, `"type": "module"` 字段

**验收标准**:

- `bun test` 全绿，测试覆盖率 > 80%（核心逻辑）
- `bun run lint` 零 error
- `bun run dev` 修改 YAML 后自动重新生成 PPT

**依赖**: Phase 2 完成

---

### Phase 4 — 扩展能力与收尾

**周期**: 2026-05-03 ~ 2026-05-04
**目标**: 完成高级扩展特性，打通完整工作流

#### 任务

- [ ] **4.1** 实现 `themes/` 中提供 3 个预置主题 YAML 文件示例（对应现有 midnight-executive / ocean-gradient / charcoal-minimal），方便用户参考自定义
- [ ] **4.2** 新增 slide 类型 `quote`（引用页）作为插件示例，放在 `plugins/quote.js`，验证插件机制端到端可用
- [ ] **4.3** 支持 YAML `meta.output` 字段指定默认输出路径（CLI `-o` 优先级更高）
- [ ] **4.4** 支持 YAML `slides` 中使用 `disabled: true` 跳过某页（开发调试用）
- [ ] **4.5** 生成结果增加统计摘要：页数、文件大小、每种类型页数分布
- [ ] **4.6** 更新 `content/demo.yaml`：加入 `quote` 插件类型演示页，验证完整流程
- [ ] **4.7** 全量回归测试：`bun test && bun run lint && bun run.js content/demo.yaml --open`
- [ ] **4.8** 更新 `references/ppt-engine/SKILL.md`：同步所有新功能说明

**验收标准**:

- `bun run.js content/demo.yaml` 生成包含 `quote` 插件页面的 PPT
- `bun run.js --list-types` 显示 12 种类型（含插件）
- 文件大小统计正确显示
- `disabled: true` 的页面被跳过且有日志提示

**依赖**: Phase 3 完成

---

## 四、依赖关系

```
Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 4
              │
              └──► Phase 3 (lint/test 可并行启动，但依赖 Phase 2 的模块划分)
```

---

## 五、风险评估

| 风险                                                        | 概率 | 影响 | 缓解措施                                                                 |
| ----------------------------------------------------------- | ---- | ---- | ------------------------------------------------------------------------ |
| PptxGenJS API 在模块化后行为不一致（option 对象被复用问题） | 中   | 高   | 每个渲染器独立文件隔离状态，Phase 1 验收时严格比对输出                   |
| ESM 迁移导致 `require()` 不兼容 Bun                         | 低   | 中   | Phase 3 前先确认 Bun 对 `"type": "module"` 支持，保留 CommonJS 备选      |
| 插件动态 import 在不同 OS 路径处理有差异                    | 低   | 低   | 用 `path.resolve` + `import()` 统一处理，Phase 2.6 加跨平台测试          |
| YAML 校验误报导致现有 content 文件无法使用                  | 中   | 高   | 校验默认为 warn 模式，`--strict` 才阻断执行；Phase 2.2 用 demo.yaml 验证 |

---

## 六、回滚方案

### Phase 1 回滚

- `run.js` 重构前 git tag `v1.0.0-backup`
- 回滚命令：`git checkout v1.0.0-backup -- run.js && rm -rf src/`

### Phase 2–4 回滚

- 每 Phase 完成后打 tag：`v2.0.0-phase1`、`v2.0.0-phase2`...
- 回滚到任意阶段：`git checkout <tag>`

---

## 七、验收标准汇总

| 维度       | 标准                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| 功能兼容性 | 现有所有 YAML 文件无修改即可生成相同 PPT                                             |
| 模块化     | `run.js` ≤ 5 行，每个 slide 渲染器独立文件                                           |
| 可扩展性   | 放置插件文件后无需改动核心代码即可注册新 slide 类型                                  |
| 工程化     | `bun test` 全绿，`bun run lint` 零 error                                             |
| 开发体验   | `bun run dev` 支持 watch 自动重生成                                                  |
| 错误提示   | YAML 错误时输出字段名 + 类型说明，不崩溃                                             |
| CLI 完整性 | `--help` / `--version` / `--list-types` / `--list-themes` / `--validate-only` 均可用 |
