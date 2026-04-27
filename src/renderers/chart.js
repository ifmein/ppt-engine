/** 图表页渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const chart = s.chart;
  if (
    !chart ||
    !chart.labels ||
    chart.labels.length === 0 ||
    !chart.series ||
    chart.series.length === 0
  ) {
    // 降级为文本展示
    const items = s.items || [];
    if (items.length > 0) {
      sl.addText(items.join("\n"), {
        x: 1.2,
        y: 1.5,
        w: 7.5,
        h: 3.5,
        fontSize: 14,
        fontFace: font.body || "Arial",
        color: C.dark,
        align: "left",
        valign: "top",
        lineSpacingMultiple: 1.5,
      });
    } else {
      sl.addText("(数据待补充)", {
        x: 1.2,
        y: 2.0,
        w: 7.5,
        h: 1,
        fontSize: 16,
        fontFace: font.body || "Arial",
        color: C.gray,
        align: "center",
        valign: "middle",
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
  const chartW = hasSidebar ? 5.6 : 9;
  const chartColors = [C.primary, C.accent, C.gray, ...chart.series.slice(3).map(() => C.muted)];

  const chartOpts = {
    x: 0.5,
    y: 1.5,
    w: chartW,
    h: 3.8,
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
      x: 6.8,
      y: 1.5,
      w: 2.7,
      h: 3.8,
      fill: { color: C.light },
    });
    sl.addText(s.sidebar.label, {
      x: 6.8,
      y: 1.7,
      w: 2.7,
      h: 0.5,
      fontSize: 14,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
    });
    sl.addText(s.sidebar.value, {
      x: 6.8,
      y: 2.3,
      w: 2.7,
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
        x: 6.8,
        y: 3.2,
        w: 2.7,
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
