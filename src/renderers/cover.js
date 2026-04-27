/** 封面页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.dark };

  // 顶部装饰条
  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.06,
    fill: { color: C.accent },
  });

  sl.addText(s.title, {
    x: 1,
    y: 1.2,
    w: 8,
    h: 1.5,
    fontSize: 40,
    fontFace: font.title || "Arial",
    color: C.white,
    bold: true,
    align: "left",
    valign: "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: 1,
      y: 2.8,
      w: 8,
      h: 0.8,
      fontSize: 18,
      fontFace: font.body || "Arial",
      color: C.secondary,
      align: "left",
      valign: "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: 1,
    y: 3.8,
    w: 3,
    h: 0,
    line: { color: C.accent, width: 3 },
  });

  if (s.footer) {
    sl.addText(s.footer, {
      x: 1,
      y: 4.5,
      w: 8,
      h: 0.5,
      fontSize: 12,
      fontFace: font.body || "Arial",
      color: C.gray,
      align: "left",
    });
  }
}

export const type = "cover";
export { render };
