/** 时间轴渲染器 */
import { addSlideMeta } from "./helpers.js";

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const items = s.items || [];
  if (items.length === 0) return;

  const total = items.length;
  const segmentW = total > 1 ? 8 / (total - 1) : 8;
  const startX = 0.8;
  const yAxis = 3.0;

  // 轴线
  sl.addShape(pres.shapes.LINE, {
    x: startX,
    y: yAxis,
    w: 8.4,
    h: 0,
    line: { color: C.muted, width: 3 },
  });

  items.forEach((item, i) => {
    const x = startX + i * segmentW;

    sl.addShape(pres.shapes.OVAL, {
      x: x - 0.12,
      y: yAxis - 0.12,
      w: 0.24,
      h: 0.24,
      fill: { color: C.accent },
    });

    sl.addText(item, {
      x: x - 1.2,
      y: yAxis - 1.8,
      w: 2.4,
      h: 1.5,
      fontSize: 11,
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
