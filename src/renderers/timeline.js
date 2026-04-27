/** 时间轴渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const layout = s.layout?.timeline || {};

  const items = s.items || [];
  if (items.length === 0) return;

  const total = items.length;
  const axisW = layout.axisW ?? 8.0;
  const segmentW = total > 1 ? axisW / (total - 1) : axisW;
  const startX = layout.startX ?? 1.0;
  const yAxis = layout.yAxis ?? (s.hideMeta ? 2.2 : 3.2);
  const dotSize = layout.dotSize ?? 0.28;
  const labelW = layout.labelW ?? 2.2;
  const labelH = layout.labelH ?? 1.4;

  // 轴线 — 使用 primary 颜色
  sl.addShape(pres.shapes.LINE, {
    x: startX,
    y: yAxis,
    w: axisW,
    h: 0,
    line: { color: C.primary, width: layout.axisLineWidth ?? 2.5 },
  });

  items.forEach((item, i) => {
    const x = startX + i * segmentW;

    // 外圈光晕
    const haloSize = dotSize * 1.8;
    sl.addShape(pres.shapes.OVAL, {
      x: x - haloSize / 2,
      y: yAxis - haloSize / 2,
      w: haloSize,
      h: haloSize,
      fill: { color: C.accent, transparency: 80 },
    });

    // 节点圆
    sl.addShape(pres.shapes.OVAL, {
      x: x - dotSize / 2,
      y: yAxis - dotSize / 2,
      w: dotSize,
      h: dotSize,
      fill: { color: C.accent },
    });

    // 节点内序号
    sl.addText(String(i + 1), {
      x: x - dotSize / 2,
      y: yAxis - dotSize / 2,
      w: dotSize,
      h: dotSize,
      fontSize: 10,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "center",
      valign: "middle",
    });

    sl.addText(item, {
      x: x - labelW / 2,
      y: yAxis - (layout.labelOffsetY ?? 1.6),
      w: labelW,
      h: labelH,
      fontSize: layout.labelFontSize ?? 12,
      fontFace: font.body || "Arial",
      color: C.primary,
      align: "center",
      valign: "bottom",
      margin: 0,
    });
  });
}

export const type = "timeline";
export { render };
