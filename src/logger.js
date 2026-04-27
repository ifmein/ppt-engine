/**
 * 统一日志模块
 * 支持 --verbose / --quiet 控制输出级别
 */

let level = "normal"; // quiet | normal | verbose

function setLevel(l) {
  level = l;
}

function info(...args) {
  if (level !== "quiet") console.log(...args);
}

function debug(...args) {
  if (level === "verbose") console.log("[DEBUG]", ...args);
}

function warn(...args) {
  if (level !== "quiet") console.warn("[WARN]", ...args);
}

function error(...args) {
  console.error("[ERROR]", ...args);
}

function success(...args) {
  if (level !== "quiet") console.log("✅", ...args);
}

module.exports = { setLevel, info, debug, warn, error, success };
