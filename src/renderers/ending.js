/** 尾页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.dark };

  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.06,
    fill: { color: C.accent },
  });

  sl.addText(s.title, {
    x: 1,
    y: 1.5,
    w: 8,
    h: 1.5,
    fontSize: 44,
    fontFace: font.title || "Arial",
    color: C.white,
    bold: true,
    align: "center",
    valign: "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: 1,
      y: 3.0,
      w: 8,
      h: 0.8,
      fontSize: 16,
      fontFace: font.body || "Arial",
      color: C.secondary,
      align: "center",
      valign: "middle",
    });
  }

  sl.addShape(pres.shapes.LINE, {
    x: 4,
    y: 4.0,
    w: 2,
    h: 0,
    line: { color: C.accent, width: 2 },
  });

  if (s.contact) {
    sl.addText(s.contact, {
      x: 1,
      y: 4.5,
      w: 8,
      h: 0.5,
      fontSize: 11,
      fontFace: font.body || "Arial",
      color: C.gray,
      align: "center",
    });
  }
}

export const type = "ending";
export { render };
