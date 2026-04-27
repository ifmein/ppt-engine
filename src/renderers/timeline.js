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
  const axisW = layout.axisW ?? 8.4;
  const segmentW = total > 1 ? axisW / (total - 1) : axisW;
  const startX = layout.startX ?? 0.8;
  const yAxis = layout.yAxis ?? (s.hideMeta ? 2.0 : 3.0);
  const dotSize = layout.dotSize ?? 0.24;
  const labelW = layout.labelW ?? 2.4;
  const labelH = layout.labelH ?? 1.5;

  // 轴线
  sl.addShape(pres.shapes.LINE, {
    x: startX,
    y: yAxis,
    w: axisW,
    h: 0,
    line: { color: C.muted, width: layout.axisLineWidth ?? 3 },
  });

  items.forEach((item, i) => {
    const x = startX + i * segmentW;

    sl.addShape(pres.shapes.OVAL, {
      x: x - dotSize / 2,
      y: yAxis - dotSize / 2,
      w: dotSize,
      h: dotSize,
      fill: { color: C.accent },
    });

    sl.addText(item, {
      x: x - labelW / 2,
      y: yAxis - (layout.labelOffsetY ?? 1.8),
      w: labelW,
      h: labelH,
      fontSize: layout.labelFontSize ?? 11,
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
