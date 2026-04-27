/**
 * 渲染器注册表
 * 内置渲染器自动注册，同时支持从 plugins/ 目录加载外部插件
 */
const { existsSync, readdirSync } = require("fs");
const { resolve } = require("path");
const logger = require("../logger");

// 内置渲染器列表
const BUILTIN = [
  require("./cover"),
  require("./toc"),
  require("./kpi"),
  require("./chart"),
  require("./cards"),
  require("./table"),
  require("./columns"),
  require("./transition"),
  require("./timeline"),
  require("./content"),
  require("./ending"),
];

const _registry = new Map();

// 注册内置渲染器
for (const mod of BUILTIN) {
  _registry.set(mod.type, mod.render);
}

/**
 * 从 plugins/ 目录加载外部插件
 * 每个插件文件需导出 { type: string, render: Function }
 * @param {string} baseDir - 项目根目录
 */
function loadPlugins(baseDir = process.cwd()) {
  const pluginsDir = resolve(baseDir, "plugins");
  if (!existsSync(pluginsDir)) return;

  const files = readdirSync(pluginsDir).filter(
    (f) => (f.endsWith(".js") || f.endsWith(".cjs")) && f !== "README.md"
  );

  for (const file of files) {
    const filePath = resolve(pluginsDir, file);
    try {
      const plugin = require(filePath);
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

module.exports = { loadPlugins, get, listTypes, register };
