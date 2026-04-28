/**
 * 渲染器注册表
 * 内置渲染器自动注册，同时支持从 src/plugins/ 目录加载外部插件
 */
import { existsSync, readdirSync } from "fs";
import { resolve } from "path";
import * as logger from "../logger.js";

import * as cover from "./cover.js";
import * as toc from "./toc.js";
import * as kpi from "./kpi.js";
import * as chart from "./chart.js";
import * as cards from "./cards.js";
import * as table from "./table.js";
import * as columns from "./columns.js";
import * as transition from "./transition.js";
import * as timeline from "./timeline.js";
import * as content from "./content.js";
import * as ending from "./ending.js";

// 内置插件（静态导入，兼容 bun build --compile）
import * as quote from "../plugins/quote.js";
import * as freeform from "../plugins/freeform.js";
import * as richContent from "../plugins/rich-content.js";

// 内置渲染器列表
const BUILTIN = [
  cover,
  toc,
  kpi,
  chart,
  cards,
  table,
  columns,
  transition,
  timeline,
  content,
  ending,
  quote,
  freeform,
  richContent,
];

const _registry = new Map();

// 注册内置渲染器
for (const mod of BUILTIN) {
  _registry.set(mod.type, mod.render);
}

/**
 * 从 src/plugins/ 目录加载外部插件
 * 每个插件文件需导出 { type: string, render: Function }
 * @param {string} baseDir - 项目根目录
 */
async function loadPlugins(baseDir = process.cwd()) {
  const pluginsDir = resolve(baseDir, "src", "plugins");
  if (!existsSync(pluginsDir)) return;

  const files = readdirSync(pluginsDir).filter((f) => f.endsWith(".js") && f !== "README.md");

  for (const file of files) {
    const filePath = resolve(pluginsDir, file);
    try {
      const plugin = await import(filePath);
      if (!plugin.type || typeof plugin.render !== "function") {
        logger.warn(`插件 ${file} 格式错误，需导出 { type, render }`);
        continue;
      }
      _registry.set(plugin.type, plugin.render);
      logger.debug(`插件已加载: ${plugin.type} (${file})`);
    } catch (err) {
      logger.warn(`加载插件 ${file} 失败: ${err.message}`);
    }
  }
}

/**
 * 获取指定类型的渲染函数
 * @param {string} type
 * @returns {Function|undefined}
 */
function get(type) {
  return _registry.get(type);
}

/**
 * 列出所有已注册类型
 * @returns {string[]}
 */
function listTypes() {
  return [..._registry.keys()];
}

/**
 * 动态注册一个渲染器（测试 / 运行时使用）
 * @param {string} type
 * @param {Function} renderFn
 */
function register(type, renderFn) {
  _registry.set(type, renderFn);
}

export { loadPlugins, get, listTypes, register };
