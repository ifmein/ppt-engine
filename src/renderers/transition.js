/** 转场页渲染器（大幅背景色 + 章节标题） */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.primary };

  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.06,
    fill: { color: "FFFFFF", transparency: 30 },
  });

  const num = s._num || "";
  if (num) {
    sl.addText(num, {
      x: 0.5,
      y: 0.3,
      w: 1,
      h: 0.6,
      fontSize: 14,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "left",
      valign: "middle",
    });
  }

  sl.addText(s.title, {
    x: 1,
    y: 1.8,
    w: 8,
    h: 1.5,
    fontSize: 36,
    fontFace: font.title || "Arial",
    color: C.white,
    bold: true,
    align: "center",
    valign: "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: 1,
      y: 3.3,
      w: 8,
      h: 0.6,
      fontSize: 16,
      fontFace: font.body || "Arial",
      color: C.secondary,
      align: "center",
      valign: "middle",
    });
  }

  if (s.items && s.items.length > 0) {
    sl.addText(s.items.join("\n"), {
      x: 2,
      y: 4.0,
      w: 6,
      h: 1.0,
      fontSize: 14,
      fontFace: font.body || "Arial",
      color: "FFFFFF",
      align: "center",
      valign: "top",
    });
  }
}

export const type = "transition";
export { render };
