/**
 * 共享辅助函数
 */

/**
 * 在幻灯片顶部添加标题、副标题、装饰条
 */
function addSlideMeta(sl, pres, slideDef, C, font) {
  const num = slideDef._num || "";
  if (num) {
    sl.addText(num, {
      x: 0.3,
      y: 0.3,
      w: 0.6,
      h: 0.6,
      fontSize: 20,
      fontFace: font.title || "Arial",
      color: C.primary,
      bold: true,
      align: "center",
      valign: "middle",
    });
    sl.addShape(pres.shapes.LINE, {
      x: 0.4,
      y: 0.9,
      w: 0.4,
      h: 0,
      line: { color: C.accent, width: 2 },
    });
  }

  // 顶部装饰线
  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.04,
    fill: { color: C.primary },
  });

  sl.addText(slideDef.title, {
    x: 1.2,
    y: 0.2,
    w: 7,
    h: 0.6,
    fontSize: 22,
    fontFace: font.title || "Arial",
    color: C.primary,
    bold: true,
    align: "left",
    valign: "middle",
  });

  if (slideDef.subtitle) {
    sl.addText(slideDef.subtitle, {
      x: 1.2,
      y: 0.75,
      w: 7,
      h: 0.3,
      fontSize: 11,
      fontFace: font.body || "Arial",
      color: C.gray,
      align: "left",
      valign: "middle",
    });
  }
}

module.exports = { addSlideMeta };
