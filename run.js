#!/usr/bin/env bun
/**
 * ppt-engine — YAML 驱动的 PPT 生成引擎
 *
 * 用法:
 *   bun run.js content/demo.yaml                    # 输出到 output/
 *   bun run.js content/demo.yaml -o report.pptx     # 指定输出路径
 *   bun run.js content/demo.yaml --open             # 生成后直接打开
 *
 * YAML 内容参考 content/demo.yaml
 */

const { readFileSync, existsSync } = require("fs");
const { execSync } = require("child_process");
const { load } = require("js-yaml");
const { resolve, basename, extname } = require("path");
const pptxgen = require("pptxgenjs");

// ============================================================
//  色彩预设
// ============================================================
const PALETTES = {
  "midnight-executive": {
    primary: "1E2761", secondary: "CADCFC", accent: "3B82F6",
    white: "FFFFFF", dark: "0D1B3E", gray: "64748B", light: "F0F4FF", muted: "E2E8F0",
  },
  "forest-moss": {
    primary: "2C5F2D", secondary: "97BC62", white: "FFFFFF", dark: "1A3B1A",
    gray: "6B7280", light: "F5F9F0", muted: "D1D5DB", accent: "65A30D",
  },
  "coral-energy": {
    primary: "F96167", secondary: "F9E795", accent: "2F3C7E", white: "FFFFFF",
    dark: "1E1E2E", gray: "6B7280", light: "FFF8F0", muted: "FED7AA",
  },
  "warm-terracotta": {
    primary: "B85042", secondary: "E7E8D1", accent: "A7BEAE", white: "FFFFFF",
    dark: "3D2B1F", gray: "78716C", light: "F5F0EB", muted: "D6CCC2",
  },
  "ocean-gradient": {
    primary: "065A82", secondary: "1C7293", accent: "21295C", white: "FFFFFF",
    dark: "0A1628", gray: "5F758E", light: "E8F4F8", muted: "BCCCDC",
  },
  "charcoal-minimal": {
    primary: "36454F", secondary: "F2F2F2", accent: "212121", white: "FFFFFF",
    dark: "1A1A1A", gray: "6B7280", light: "F8F9FA", muted: "DEE2E6",
  },
};

// ============================================================
//  主流程
// ============================================================
function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error(`
  ppt-engine — YAML 驱动 PPT 生成

  用法:
    bun run.js <content.yaml>                    输出到 output/
    bun run.js <content.yaml> -o <output.pptx>   指定输出路径
    bun run.js <content.yaml> --open             生成后打开
`);
    process.exit(1);
  }

  const yamlPath = resolve(args[0]);
  if (!existsSync(yamlPath)) {
    console.error(`❌ 找不到文件: ${yamlPath}`);
    process.exit(1);
  }

  const openAfter = args.includes("--open");
  const outIdx = args.indexOf("-o");
  let outputPath = null;
  if (outIdx !== -1 && args[outIdx + 1]) {
    outputPath = resolve(args[outIdx + 1]);
  }

  // 读取 YAML
  const doc = load(readFileSync(yamlPath, "utf-8"));
  if (!doc || !doc.meta || !doc.slides) {
    console.error("❌ YAML 格式错误: 需要 meta 和 slides 字段");
    process.exit(1);
  }

  // 确定配色
  const theme = resolveTheme(doc.theme);

  // 生成 PPT
  const pres = render(doc, theme);

  // 输出
  const name = basename(yamlPath, extname(yamlPath));
  outputPath = outputPath || resolve("output", `${name}.pptx`);
  pres.writeFile({ fileName: outputPath }).then(() => {
    console.log(`✅ ${pres.slides.length} 页 PPT 已生成`);
    console.log(`📁 ${outputPath}`);

    if (openAfter) {
      execSync(`open "${outputPath}"`);
    }
  });
}

// ============================================================
//  配色解析
// ============================================================
function resolveTheme(theme) {
  if (!theme) return PALETTES["midnight-executive"];

  // 预设优先
  if (theme.preset && PALETTES[theme.preset]) {
    const base = { ...PALETTES[theme.preset] };
    // 手写颜色覆盖预设
    if (theme.colors) Object.assign(base, theme.colors);
    return base;
  }

  // 全手写配色
  if (theme.colors) {
    return {
      primary: theme.colors.primary || "1E2761",
      secondary: theme.colors.secondary || "CADCFC",
      accent: theme.colors.accent || "3B82F6",
      white: theme.colors.white || "FFFFFF",
      dark: theme.colors.dark || "0D1B3E",
      gray: theme.colors.gray || "64748B",
      light: theme.colors.light || "F0F4FF",
      muted: theme.colors.muted || "E2E8F0",
    };
  }

  return PALETTES["midnight-executive"];
}

// ============================================================
//  渲染引擎
// ============================================================
function render(doc, C) {
  const pres = new pptxgen();
  pres.layout = doc.meta.layout || "LAYOUT_16x9";
  pres.author = doc.meta.author || "ppt-engine";
  pres.title = doc.meta.title || "";
  pres.subject = doc.meta.subject || "";

  const font = doc.theme?.font || {};

  for (const slideDef of doc.slides) {
    const renderer = SLIDE_RENDERERS[slideDef.type];
    if (!renderer) {
      console.warn(`⚠️ 未知 slide 类型: ${slideDef.type}, 跳过`);
      continue;
    }
    renderer(pres, slideDef, C, font);
  }

  return pres;
}

// ============================================================
//  Slide 渲染器
// ============================================================
const SLIDE_RENDERERS = {

  // ── 封面 ──
  cover(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.dark };

    // 顶部装饰条
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.accent } });

    sl.addText(s.title, {
      x: 1, y: 1.2, w: 8, h: 1.5,
      fontSize: 40, fontFace: font.title || "Arial", color: C.white, bold: true,
      align: "left", valign: "middle",
    });

    if (s.subtitle) {
      sl.addText(s.subtitle, {
        x: 1, y: 2.8, w: 8, h: 0.8,
        fontSize: 18, fontFace: font.body || "Arial", color: C.secondary,
        align: "left", valign: "middle",
      });
    }

    sl.addShape(pres.shapes.LINE, {
      x: 1, y: 3.8, w: 3, h: 0,
      line: { color: C.accent, width: 3 },
    });

    if (s.footer) {
      sl.addText(s.footer, {
        x: 1, y: 4.5, w: 8, h: 0.5,
        fontSize: 12, fontFace: font.body || "Arial", color: C.gray,
        align: "left",
      });
    }
  },

  // ── 目录 ──
  toc(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    (s.items || []).forEach((item, i) => {
      const yBase = 1.8 + i * 1.0;

      sl.addShape(pres.shapes.OVAL, {
        x: 1.2, y: yBase, w: 0.5, h: 0.5,
        fill: { color: C.primary },
      });
      sl.addText(item.num, {
        x: 1.2, y: yBase, w: 0.5, h: 0.5,
        fontSize: 14, fontFace: font.title || "Arial", color: C.white, bold: true,
        align: "center", valign: "middle",
      });

      sl.addText(item.title, {
        x: 2.0, y: yBase - 0.05, w: 5, h: 0.3,
        fontSize: 16, fontFace: font.title || "Arial", color: C.primary, bold: true,
        align: "left", valign: "middle",
      });
      if (item.desc) {
        sl.addText(item.desc, {
          x: 2.0, y: yBase + 0.25, w: 5, h: 0.25,
          fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
          align: "left", valign: "middle",
        });
      }
    });
  },

  // ── KPI 指标卡 ──
  kpi(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const cols = s.columns || 4;
    const cardW = (9 - (cols - 1) * 0.3) / cols;
    const startX = (10 - (cardW * cols + 0.3 * (cols - 1))) / 2;

    (s.items || []).forEach((item, i) => {
      const x = startX + i * (cardW + 0.3);
      const yBase = 2.0;

      sl.addShape(pres.shapes.RECTANGLE, {
        x, y: yBase, w: cardW, h: 2.5,
        fill: { color: C.light },
        shadow: { type: "outer", color: "000000", blur: 6, offset: 2, angle: 135, opacity: 0.08 },
      });

      sl.addShape(pres.shapes.RECTANGLE, {
        x, y: yBase, w: cardW, h: 0.06,
        fill: { color: C.accent },
      });

      sl.addText(item.value, {
        x, y: yBase + 0.4, w: cardW, h: 0.8,
        fontSize: 28, fontFace: font.title || "Arial", color: C.primary, bold: true,
        align: "center", valign: "middle",
      });

      sl.addText(item.label, {
        x, y: yBase + 1.3, w: cardW, h: 0.4,
        fontSize: 13, fontFace: font.title || "Arial", color: C.primary, bold: true,
        align: "center", valign: "middle",
      });

      if (item.unit) {
        sl.addText(item.unit, {
          x, y: yBase + 1.7, w: cardW, h: 0.3,
          fontSize: 10, fontFace: font.body || "Arial", color: C.gray,
          align: "center", valign: "middle",
        });
      }
    });
  },

  // ── 图表 ──
  chart(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const chart = s.chart;
    if (!chart || !chart.labels || chart.labels.length === 0 || !chart.series || chart.series.length === 0) {
      // 没有图表数据时降级为内容页
      // 尝试从 items 中提取要点作为文本展示
      const items = s.items || [];
      if (items.length > 0) {
        sl.addText(items.join("\n"), {
          x: 1.2, y: 1.5, w: 7.5, h: 3.5,
          fontSize: 14, fontFace: font.body || "Arial", color: C.dark,
          align: "left", valign: "top",
          lineSpacingMultiple: 1.5,
        });
      } else {
        sl.addText("(数据待补充)", {
          x: 1.2, y: 2.0, w: 7.5, h: 1,
          fontSize: 16, fontFace: font.body || "Arial", color: C.gray,
          align: "center", valign: "middle",
        });
      }
      return;
    }

    // 映射图表类型
    const chartTypeMap = {
      bar: pres.charts.BAR,
      line: pres.charts.LINE,
      pie: pres.charts.PIE,
    };
    const chartType = chartTypeMap[chart.type] || pres.charts.BAR;

    const chartData = chart.series.map((ser) => ({
      name: ser.name,
      labels: chart.labels,
      values: ser.values,
    }));

    const hasSidebar = s.sidebar?.show;
    const chartW = hasSidebar ? 5.6 : 9;
    const chartColors = [C.primary, C.accent, C.gray, ...(chart.series.slice(3).map(() => C.muted))];

    const chartOpts = {
      x: 0.5, y: 1.5, w: chartW, h: 3.8,
      chartColors,
      showTitle: false,
      showLegend: true,
      legendPos: "b",
      catAxisLabelColor: C.gray,
      valAxisLabelColor: C.gray,
      valGridLine: { color: C.muted, size: 0.5 },
      catGridLine: { style: "none" },
      showValue: true,
      dataLabelPosition: "outEnd",
      dataLabelColor: C.dark,
      chartArea: { fill: { color: C.white } },
    };

    if (chart.type === "bar") {
      chartOpts.barDir = chart.direction || "col";
      chartOpts.barGrouping = "clustered";
    }
    if (chart.type === "line") {
      chartOpts.lineSize = 3;
    }

    sl.addChart(chartType, chartData, chartOpts);

    // 侧边栏
    if (hasSidebar) {
      sl.addShape(pres.shapes.RECTANGLE, {
        x: 6.8, y: 1.5, w: 2.7, h: 3.8,
        fill: { color: C.light },
      });
      sl.addText(s.sidebar.label, {
        x: 6.8, y: 1.7, w: 2.7, h: 0.5,
        fontSize: 14, fontFace: font.title || "Arial", color: C.primary, bold: true,
        align: "center",
      });
      sl.addText(s.sidebar.value, {
        x: 6.8, y: 2.3, w: 2.7, h: 0.8,
        fontSize: 36, fontFace: font.title || "Arial", color: C.accent, bold: true,
        align: "center", valign: "middle",
      });
      if (s.sidebar.desc) {
        sl.addText(s.sidebar.desc, {
          x: 6.8, y: 3.2, w: 2.7, h: 0.8,
          fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
          align: "center", valign: "middle",
        });
      }
    }
  },

  // ── 卡片列表 ──
  cards(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const cols = s.columns || 2;
    const cardW = (9 - (cols - 1) * 0.4) / cols;
    const rows = Math.ceil((s.items || []).length / cols);

    (s.items || []).forEach((item, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 0.5 + col * (cardW + 0.4);
      const y = 1.7 + row * 1.8;

      sl.addShape(pres.shapes.RECTANGLE, {
        x, y, w: cardW, h: 1.5,
        fill: { color: i % 2 === 0 ? C.light : C.white },
        line: { color: C.muted, width: 1 },
        shadow: { type: "outer", blur: 4, offset: 1, angle: 135, opacity: 0.06 },
      });

      // 标签
      if (item.tag) {
        const tc = item.tag_color || C.accent;
        sl.addShape(pres.shapes.RECTANGLE, {
          x: x + 0.2, y: y + 0.2, w: 0.6, h: 0.3,
          fill: { color: tc },
        });
        sl.addText(item.tag, {
          x: x + 0.2, y: y + 0.2, w: 0.6, h: 0.3,
          fontSize: 10, fontFace: font.title || "Arial", color: C.white, bold: true,
          align: "center", valign: "middle",
        });

        sl.addText(item.title, {
          x: x + 1.0, y: y + 0.15, w: cardW - 1.2, h: 0.4,
          fontSize: 15, fontFace: font.title || "Arial", color: C.primary, bold: true,
          align: "left", valign: "middle",
        });
      } else {
        sl.addText(item.title, {
          x: x + 0.2, y: y + 0.2, w: cardW - 0.4, h: 0.4,
          fontSize: 15, fontFace: font.title || "Arial", color: C.primary, bold: true,
          align: "left", valign: "middle",
        });
      }

      if (item.desc) {
        sl.addText(item.desc, {
          x: x + 0.2, y: y + 0.7, w: cardW - 0.4, h: 0.6,
          fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
          align: "left", valign: "top",
        });
      }

      if (item.result) {
        sl.addText(item.result, {
          x: x + 0.2, y: y + 0.6, w: cardW - 0.4, h: 0.3,
          fontSize: 13, fontFace: font.body || "Arial", color: C.accent,
          align: "left", valign: "middle",
        });
      }
    });
  },

  // ── 数据表格 ──
  table(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const headerOpts = {
      fill: { color: C.primary },
      color: C.white,
      bold: true,
      fontSize: 12,
      fontFace: font.title || "Arial",
      align: "center",
      valign: "middle",
    };

    const cellOpts = {
      fontSize: 11,
      fontFace: font.body || "Arial",
      color: "333333",
      align: "center",
      valign: "middle",
      border: { pt: 0.5, color: C.muted },
    };

    const altFill = { fill: { color: C.light } };

    // 表头行
    const headerRow = (s.headers || []).map((h) => ({ text: h, options: headerOpts }));

    // 数据行 (斑马纹)
    const dataRows = (s.rows || []).map((row, i) => {
      const isAlt = i % 2 === 1;
      return row.map((cell, j) => ({
        text: String(cell),
        options: { ...cellOpts, ...(isAlt ? altFill : {}), ...(j === 0 ? { bold: true, align: "left" } : {}) },
      }));
    });

    // 合计行
    let allRows = [headerRow, ...dataRows];
    if (s.footer) {
      const footerRow = s.footer.map((cell, j) => ({
        text: String(cell),
        options: {
          ...cellOpts,
          bold: true,
          color: C.primary,
          fill: { color: "DFE6F0" },
          ...(j === 0 ? { align: "left" } : {}),
        },
      }));
      allRows.push(footerRow);
    }

    // 列宽
    const totalCols = (s.headers || []).length || 4;
    const tableW = 8.4;
    const defaultColW = tableW / totalCols;
    const colW = s.col_widths
      ? s.col_widths
      : Array(totalCols).fill(defaultColW);

    sl.addTable(allRows, {
      x: 0.8, y: 1.8, w: tableW,
      colW,
      rowH: [0.45, ...Array(dataRows.length).fill(0.45), ...(s.footer ? [0.5] : [])],
      border: { pt: 0.5, color: C.muted },
    });
  },

  // ── 多列内容 ──
  columns(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const cols = s.columns || 3;
    const cardW = (9 - (cols - 1) * 0.3) / cols;
    const startX = (10 - (cardW * cols + 0.3 * (cols - 1))) / 2;

    (s.items || []).forEach((item, i) => {
      const x = startX + i * (cardW + 0.3);
      const yBase = 1.8;

      // 图标圆圈
      if (item.icon) {
        sl.addShape(pres.shapes.OVAL, {
          x: x + cardW / 2 - 0.4, y: yBase, w: 0.8, h: 0.8,
          fill: { color: C.light },
        });
        sl.addText(item.icon, {
          x: x + cardW / 2 - 0.4, y: yBase, w: 0.8, h: 0.8,
          fontSize: 24,
          align: "center", valign: "middle",
        });
      }

      sl.addText(item.title, {
        x, y: yBase + 1.0, w: cardW, h: 0.4,
        fontSize: 15, fontFace: font.title || "Arial", color: C.primary, bold: true,
        align: "center", valign: "middle",
      });

      if (item.desc) {
        sl.addText(item.desc, {
          x: x + 0.15, y: yBase + 1.5, w: cardW - 0.3, h: 1.2,
          fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
          align: "center", valign: "top",
        });
      }
    });
  },

  // ── 尾页 ──
  ending(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.dark };

    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: C.accent } });

    sl.addText(s.title, {
      x: 1, y: 1.5, w: 8, h: 1.5,
      fontSize: 44, fontFace: font.title || "Arial", color: C.white, bold: true,
      align: "center", valign: "middle",
    });

    if (s.subtitle) {
      sl.addText(s.subtitle, {
        x: 1, y: 3.0, w: 8, h: 0.8,
        fontSize: 16, fontFace: font.body || "Arial", color: C.secondary,
        align: "center", valign: "middle",
      });
    }

    sl.addShape(pres.shapes.LINE, {
      x: 4, y: 4.0, w: 2, h: 0,
      line: { color: C.accent, width: 2 },
    });

    if (s.contact) {
      sl.addText(s.contact, {
        x: 1, y: 4.5, w: 8, h: 0.5,
        fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
        align: "center",
      });
    }
  },

  // ── 转场页 (大幅背景色 + 章节标题) ──
  transition(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.primary };

    // 顶部装饰条
    sl.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 10, h: 0.06, fill: { color: "FFFFFF", transparency: 30 } });

    const num = s._num || "";
    if (num) {
      sl.addText(num, {
        x: 0.5, y: 0.3, w: 1, h: 0.6,
        fontSize: 14, fontFace: font.title || "Arial", color: C.white, bold: true,
        align: "left", valign: "middle",
      });
    }

    sl.addText(s.title, {
      x: 1, y: 1.8, w: 8, h: 1.5,
      fontSize: 36, fontFace: font.title || "Arial", color: C.white, bold: true,
      align: "center", valign: "middle",
    });

    if (s.subtitle) {
      sl.addText(s.subtitle, {
        x: 1, y: 3.3, w: 8, h: 0.6,
        fontSize: 16, fontFace: font.body || "Arial", color: C.secondary,
        align: "center", valign: "middle",
      });
    }

    if (s.items && s.items.length > 0) {
      sl.addText(s.items.join("\n"), {
        x: 2, y: 4.0, w: 6, h: 1.0,
        fontSize: 14, fontFace: font.body || "Arial", color: "FFFFFF",
        align: "center", valign: "top",
      });
    }
  },

  // ── 时间轴 ──
  timeline(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const items = s.items || [];
    if (items.length === 0) return;

    // 水平时间轴
    const total = items.length;
    const segmentW = total > 1 ? 8 / (total - 1) : 8;
    const startX = 0.8;
    const yAxis = 3.0;

    // 轴线
    sl.addShape(pres.shapes.LINE, {
      x: startX, y: yAxis, w: 8.4, h: 0,
      line: { color: C.muted, width: 3 },
    });

    items.forEach((item, i) => {
      const x = startX + i * segmentW;

      // 节点圆圈
      sl.addShape(pres.shapes.OVAL, {
        x: x - 0.12, y: yAxis - 0.12, w: 0.24, h: 0.24,
        fill: { color: C.accent },
      });

      // 上方标签 (时间)
      sl.addText(item, {
        x: x - 1.2, y: yAxis - 1.8, w: 2.4, h: 1.5,
        fontSize: 11, fontFace: font.body || "Arial", color: C.primary,
        align: "center", valign: "bottom",
        margin: 0,
      });
    });
  },

  // ── 内容页 (通用) ──
  content(pres, s, C, font) {
    const sl = pres.addSlide();
    sl.background = { color: C.white };

    addSlideMeta(sl, pres, s, C, font);

    const items = s.items || [];
    if (items.length === 0) return;

    sl.addText(items.join("\n"), {
      x: 1.2, y: 1.5, w: 7.5, h: 3.5,
      fontSize: 14, fontFace: font.body || "Arial", color: C.dark,
      align: "left", valign: "top",
      lineSpacingMultiple: 1.5,
    });
  },
};

// ============================================================
//  辅助函数
// ============================================================
function addSlideMeta(sl, pres, slideDef, C, font) {
  const num = slideDef._num || "";
  if (num) {
    sl.addText(num, {
      x: 0.3, y: 0.3, w: 0.6, h: 0.6,
      fontSize: 20, fontFace: font.title || "Arial", color: C.primary, bold: true,
      align: "center", valign: "middle",
    });
    sl.addShape(pres.shapes.LINE, {
      x: 0.4, y: 0.9, w: 0.4, h: 0,
      line: { color: C.accent, width: 2 },
    });
  }

  // 顶部装饰线
  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0, y: 0, w: 10, h: 0.04,
    fill: { color: C.primary },
  });

  sl.addText(slideDef.title, {
    x: 1.2, y: 0.2, w: 7, h: 0.6,
    fontSize: 22, fontFace: font.title || "Arial", color: C.primary, bold: true,
    align: "left", valign: "middle",
  });

  if (slideDef.subtitle) {
    sl.addText(slideDef.subtitle, {
      x: 1.2, y: 0.75, w: 7, h: 0.3,
      fontSize: 11, fontFace: font.body || "Arial", color: C.gray,
      align: "left", valign: "middle",
    });
  }
}

// ============================================================
//  启动
// ============================================================
main();
