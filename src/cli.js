#!/usr/bin/env bun
import { existsSync, statSync, readFileSync } from "fs";
import { execSync } from "child_process";
import { resolve } from "path";
import { Command } from "commander";

import * as logger from "./logger.js";
import * as registry from "./renderers/registry.js";
import { listThemes } from "./theme/index.js";
import { buildFromFile } from "./engine.js";
import { validate } from "./validate.js";
import { load } from "js-yaml";
import pkg from "../package.json";

const program = new Command();

program
  .name("ppt-engine")
  .description("YAML 驱动 PPT 生成引擎")
  .version(pkg.version, "-V, --version", "显示版本号")
  .helpOption("-h, --help", "显示帮助")
  .addHelpText(
    "after",
    `
示例:
  $ bun run.js content/demo-1.yaml
  $ bun run.js content/demo-1.yaml -o out.pptx --open
  $ bun run.js content/demo-1.yaml --theme ./themes/my-brand.yaml -o out.pptx
  $ bun run.js content/demo-1.yaml --validate-only
  $ bun run.js --list-types
  $ bun run.js --list-themes`
  );

// 主命令：生成 PPT
program
  .argument("[yaml]", "YAML 内容文件路径")
  .option("-o, --output <path>", "指定输出文件路径")
  .option("--open", "生成后用系统默认程序打开")
  .option("--validate-only", "仅校验 YAML，不生成文件")
  .option("--no-validate", "跳过 YAML 校验")
  .option("--strict", "严格模式：校验失败即退出（默认仅警告）")
  .option("--theme <path>", "指定外部主题 YAML 文件（优先于 theme.preset）")
  .option("--verbose", "输出调试日志")
  .option("--quiet", "静默模式，仅输出最终结果")
  .option("--list-types", "列出所有已注册的 slide 类型")
  .option("--list-themes", "列出所有可用主题")
  .action(async (yaml, opts) => {
    // 日志级别
    if (opts.verbose) logger.setLevel("verbose");
    else if (opts.quiet) logger.setLevel("quiet");

    // 查询命令（不需要 yaml 文件）
    if (opts.listTypes) {
      await registry.loadPlugins(process.cwd());
      const types = registry.listTypes();
      console.log(`已注册 slide 类型 (${types.length}):\n  ${types.join("\n  ")}`);
      return;
    }
    if (opts.listThemes) {
      const themes = listThemes(process.cwd());
      console.log(`可用主题 (${themes.length}):\n  ${themes.join("\n  ")}`);
      return;
    }

    // 需要 yaml 文件的命令
    if (!yaml) {
      program.help();
    }
    const yamlPath = resolve(yaml);
    if (!existsSync(yamlPath)) {
      logger.error(`找不到文件: ${yamlPath}`);
      process.exit(1);
    }

    const themePath = opts.theme ? resolve(opts.theme) : undefined;
    if (themePath && !existsSync(themePath)) {
      logger.error(`找不到外部主题文件: ${themePath}`);
      process.exit(1);
    }

    // 仅校验
    if (opts.validateOnly) {
      await registry.loadPlugins(process.cwd());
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
        output: opts.output,
        noValidate: !opts.validate,
        strict: opts.strict,
        baseDir: process.cwd(),
        themeFile: themePath,
      });

      const fileSize = statSync(outputPath).size;
      const sizeKB = (fileSize / 1024).toFixed(1);

      logger.success(`${pageCount} 页 PPT 已生成 (${sizeKB} KB)`);
      logger.info(`📁 ${outputPath}`);

      const summaryStr = Object.entries(typeSummary)
        .map(([t, n]) => `${t}×${n}`)
        .join("  ");
      logger.debug(`页面分布: ${summaryStr}`);

      if (opts.open) {
        execSync(`open "${outputPath}"`);
      }
    } catch (err) {
      logger.error(err.message);
      process.exit(1);
    }
  });

program.parse();
