/** 转场页渲染器 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  const layout = s.layout?.transition || {};
  sl.background = { color: layout.backgroundColor || C.primary };

  // 大尺寸半透明装饰形状
  sl.addShape(pres.shapes.OVAL, {
    x: layout.decoX ?? 7.2,
    y: layout.decoY ?? -1.0,
    w: layout.decoW ?? 4.5,
    h: layout.decoH ?? 7.0,
    fill: { color: "FFFFFF", transparency: layout.decoTransparency ?? 93 },
  });

  // 顶部装饰条
  sl.addShape(pres.shapes.RECTANGLE, {
    x: layout.lineX ?? 3.5,
    y: layout.lineY ?? 0,
    w: layout.lineW ?? 3.0,
    h: layout.lineH ?? 0.05,
    fill: { color: "FFFFFF", transparency: 40 },
  });

  const num = s._num || "";
  if (num) {
    sl.addText(num, {
      x: layout.numX ?? 0.6,
      y: layout.numY ?? 0.3,
      w: layout.numW ?? 0.8,
      h: layout.numH ?? 0.5,
      fontSize: layout.numFontSize ?? 13,
      fontFace: font.title || "Arial",
      color: C.white,
      bold: true,
      align: "left",
      valign: "middle",
    });
  }

  sl.addText(s.title, {
    x: layout.titleX ?? 1.0,
    y: layout.titleY ?? 1.8,
    w: layout.titleW ?? 8.0,
    h: layout.titleH ?? 1.5,
    fontSize: layout.titleFontSize ?? 40,
    fontFace: font.title || "Arial",
    color: layout.titleColor || C.white,
    bold: layout.titleBold ?? true,
    align: layout.titleAlign || "center",
    valign: layout.titleValign || "middle",
  });

  if (s.subtitle) {
    sl.addText(s.subtitle, {
      x: layout.subtitleX ?? 1.5,
      y: layout.subtitleY ?? 3.4,
      w: layout.subtitleW ?? 7.0,
      h: layout.subtitleH ?? 0.5,
      fontSize: layout.subtitleFontSize ?? 16,
      fontFace: font.body || "Arial",
      color: layout.subtitleColor || C.secondary,
      align: layout.subtitleAlign || "center",
      valign: layout.subtitleValign || "middle",
    });
  }

  // 底部装饰线
  sl.addShape(pres.shapes.LINE, {
    x: layout.bottomLineX ?? 4.0,
    y: layout.bottomLineY ?? 4.2,
    w: layout.bottomLineW ?? 2.0,
    h: 0,
    line: { color: "FFFFFF", width: 2, transparency: 60 },
  });

  if (s.items && s.items.length > 0) {
    sl.addText(s.items.join("\n"), {
      x: layout.itemsX ?? 2.0,
      y: layout.itemsY ?? 4.5,
      w: layout.itemsW ?? 6.0,
      h: layout.itemsH ?? 0.9,
      fontSize: layout.itemsFontSize ?? 13,
      fontFace: font.body || "Arial",
      color: "FFFFFF",
      align: "center",
      valign: "top",
    });
  }
}

export const type = "transition";
export { render };
