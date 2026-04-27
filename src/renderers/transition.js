/** 转场页渲染器（大幅背景色 + 章节标题） */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.transition || {};
  sl.background = { color: layout.backgroundColor || C.primary };

  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 0,
    y: layout.lineY ?? 0,
    w: layout.lineW ?? 10,
    h: layout.lineH ?? 0.06,
    fill: { color: "FFFFFF", transparency: 30 },
  });

  const num = s._num || "";
  if (num) {
    sl.addText(num, {
      x: layout.numX ?? 0.5,
      y: layout.numY ?? 0.3,
      w: layout.numW ?? 1,
      h: layout.numH ?? 0.6,
      fontSize: layout.numFontSize ?? 14,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "left",
      valign: "middle",
    });
  }

  sl.addText(s.title, {
    x: layout.titleX ?? 1,
    y: layout.titleY ?? 1.8,
    w: layout.titleW ?? 8,
    h: layout.titleH ?? 1.5,
    fontSize: layout.titleFontSize ?? 36,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "center",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1,
      y: layout.subtitleY ?? 3.3,
      w: layout.subtitleW ?? 8,
      h: layout.subtitleH ?? 0.6,
      fontSize: layout.subtitleFontSize ?? 16,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "center",
      valign: layout.subtitleValign || "middle",
    });
  }

  if (s.items && s.items.length > 0) {
    sl.addText(s.items.join("\n"), {
      x: layout.itemsX ?? 2,
      y: layout.itemsY ?? 4.0,
      w: layout.itemsW ?? 6,
      h: layout.itemsH ?? 1.0,
      fontSize: layout.itemsFontSize ?? 14,
      fontFace: font.body || "Arial",
      color: "FFFFFF",
      align: "center",
      valign: "top",
    });
  }
}

export const type = "transition";
export { render };
