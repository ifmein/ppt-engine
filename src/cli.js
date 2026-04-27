#!/usr/bin/env bun
/**
 * ppt-engine CLI 入口
 *
 * 用法:
 *   bun run.js <content.yaml>                         输出到 output/
 *   bun run.js <content.yaml> -o <output.pptx>        指定输出路径
 *   bun run.js <content.yaml> --open                  生成后打开
 *   bun run.js <content.yaml> --validate-only         仅校验
 *   bun run.js <content.yaml> --no-validate           跳过校验
 *   bun run.js <content.yaml> --strict                严格校验（错误即退出）
 *   bun run.js <content.yaml> --verbose               详细日志
 *   bun run.js <content.yaml> --quiet                 静默（仅输出结果）
 *   bun run.js --list-types                           列出所有 slide 类型
 *   bun run.js --list-themes                          列出所有主题
 *   bun run.js --version                              版本号
 *   bun run.js --help                                 帮助
 */
const { existsSync, statSync } = require("fs");
const { execSync } = require("child_process");
const { resolve } = require("path");

const logger = require("./logger");
const registry = require("./renderers/registry");
const { listThemes } = require("./theme");
const { buildFromFile } = require("./engine");

const pkg = require("../package.json");

function printHelp() {
  console.log(`
ppt-engine v${pkg.version} — YAML 驱动 PPT 生成引擎

用法:
  bun run.js <content.yaml>                    生成 PPT 到 output/
  bun run.js <content.yaml> -o <out.pptx>      指定输出路径
  bun run.js <content.yaml> --open             生成后直接打开

选项:
  --open             生成后用系统默认程序打开
  --validate-only    仅校验 YAML，不生成文件
  --no-validate      跳过 YAML 校验
  --strict           严格模式：校验失败即退出（默认仅警告）
  --verbose          输出调试日志
  --quiet            静默模式，仅输出最终结果
  --list-types       列出所有已注册的 slide 类型
  --list-themes      列出所有可用主题
  --version          显示版本号
  --help             显示此帮助

YAML 内容参考: content/demo.yaml
插件目录: plugins/
主题目录: themes/
`);
}

async function main() {
  const args = process.argv.slice(2);

  // 日志级别
  if (args.includes("--verbose")) logger.setLevel("verbose");
  else if (args.includes("--quiet")) logger.setLevel("quiet");

  // 纯查询命令
  if (args.includes("--help") || args.length === 0) {
    printHelp();
    process.exit(0);
  }
  if (args.includes("--version")) {
    console.log(`ppt-engine v${pkg.version}`);
    process.exit(0);
  }
  if (args.includes("--list-types")) {
    registry.loadPlugins(process.cwd());
    const types = registry.listTypes();
    console.log(`已注册 slide 类型 (${types.length}):\n  ${types.join("\n  ")}`);
    process.exit(0);
  }
  if (args.includes("--list-themes")) {
    const themes = listThemes(process.cwd());
    console.log(`可用主题 (${themes.length}):\n  ${themes.join("\n  ")}`);
    process.exit(0);
  }

  // 获取 YAML 路径（第一个非 flag 参数）
  const yamlPath = resolve(args.find((a) => !a.startsWith("-")) || "");
  if (!yamlPath || !existsSync(yamlPath)) {
    logger.error(`找不到文件: ${yamlPath}`);
    process.exit(1);
  }

  // 解析选项
  const openAfter = args.includes("--open");
  const validateOnly = args.includes("--validate-only");
  const noValidate = args.includes("--no-validate");
  const strict = args.includes("--strict");

  const outIdx = args.indexOf("-o");
  const output = outIdx !== -1 && args[outIdx + 1] ? args[outIdx + 1] : undefined;

  // 仅校验
  if (validateOnly) {
    const { load } = require("js-yaml");
    const { readFileSync } = require("fs");
    const { validate } = require("./validate");
    registry.loadPlugins(process.cwd());
    const doc = load(readFileSync(yamlPath, "utf-8"));
    const { valid, errors, warnings } = validate(doc, registry.listTypes());
    for (const w of warnings) logger.warn(w);
    if (valid) {
      logger.success("YAML 校验通过");
    } else {
      logger.error("YAML 校验失败:");
      for (const e of errors) console.error(`  - ${e}`);
      process.exit(1);
    }
    return;
  }

  // 生成 PPT
  try {
    const { outputPath, pageCount, typeSummary } = await buildFromFile(yamlPath, {
      output,
      noValidate,
      strict,
      baseDir: process.cwd(),
    });

    const fileSize = statSync(outputPath).size;
    const sizeKB = (fileSize / 1024).toFixed(1);

    logger.success(`${pageCount} 页 PPT 已生成 (${sizeKB} KB)`);
    logger.info(`📁 ${outputPath}`);

    // 类型分布
    const summaryStr = Object.entries(typeSummary)
      .map(([t, n]) => `${t}×${n}`)
      .join("  ");
    logger.debug(`页面分布: ${summaryStr}`);

    if (openAfter) {
      execSync(`open "${outputPath}"`);
    }
  } catch (err) {
    logger.error(err.message);
    process.exit(1);
  }
}

main();
