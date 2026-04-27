/** 图表页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.chart || {};
  const textLayout = layout.text || {};
  const chartArea = layout.area || {};
  const sidebarLayout = layout.sidebar || {};
  const defaultTextY = s.hideMeta ? 0.8 : 1.5;

  const chart = s.chart;
  if (!chart || !chart.labels || chart.labels.length === 0 || !chart.series || chart.series.length === 0) {
    // 降级为文本展示
    const items = s.items || [];
    if (items.length > 0) {
      sl.addText(items.join("\n"), {
        x: textLayout.x ?? 1.2,
        y: textLayout.y ?? defaultTextY,
        w: textLayout.w ?? 7.5,
        h: textLayout.h ?? 3.5,
        fontSize: textLayout.fontSize ?? 14,
        fontFace: font.body || "Arial",
        color: textLayout.color || C.dark,
        align: textLayout.align || "left",
        valign: textLayout.valign || "top",
        lineSpacingMultiple: textLayout.lineSpacingMultiple ?? 1.5,
      });
    } else {
      sl.addText("(数据待补充)", {
        x: textLayout.emptyX ?? 1.2,
        y: textLayout.emptyY ?? defaultTextY + 0.5,
        w: textLayout.emptyW ?? 7.5,
        h: textLayout.emptyH ?? 1,
        fontSize: textLayout.emptyFontSize ?? 16,
        fontFace: font.body || "Arial",
        color: textLayout.emptyColor || C.gray,
        align: textLayout.emptyAlign || "center",
        valign: textLayout.emptyValign || "middle",
      });
    }
    return;
  }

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

  const hasSidebar = s.sidebar && s.sidebar.show;
  const chartW = hasSidebar ? (chartArea.withSidebarW ?? 5.6) : (chartArea.w ?? 9);
  const chartColors = [C.primary, C.accent, C.gray, ...chart.series.slice(3).map(() => C.muted)];

  const chartOpts = {
    x: chartArea.x ?? 0.5,
    y: chartArea.y ?? (s.hideMeta ? 0.8 : 1.5),
    w: chartW,
    h: chartArea.h ?? 3.8,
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
    const sx = sidebarLayout.x ?? 6.8;
    const sy = sidebarLayout.y ?? chartOpts.y;
    const sw = sidebarLayout.w ?? 2.7;
    const sh = sidebarLayout.h ?? chartOpts.h;

    sl.addShape(pres.shapes.RECTANGLE, {
      x: sx,
      y: sy,
      w: sw,
      h: sh,
      fill: { color: C.light },
    });
    sl.addText(s.sidebar.label, {
      x: sx,
      y: sy + 0.2,
      w: sw,
      h: 0.5,
      fontSize: 14,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
    });
    sl.addText(s.sidebar.value, {
      x: sx,
      y: sy + 0.8,
      w: sw,
      h: 0.8,
      fontSize: 36,
      fontFace: font.title || "Arial",
      color: C.accent,
      bold: true,
      align: "center",
      valign: "middle",
    });
    if (s.sidebar.desc) {
      sl.addText(s.sidebar.desc, {
        x: sx,
        y: sy + 1.7,
        w: sw,
        h: 0.8,
        fontSize: 11,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "center",
        valign: "middle",
      });
    }
  }
}

export const type = "chart";
export { render };
