/**
 * quote — 引用页插件
 * 大字引言 + 来源，适合演讲稿开场/结尾引用
 *
 * YAML 用法:
 *   - type: quote
 *     title: "引言"        # 可选，顶部标题
 *     quote: "引言内容..."
 *     author: "— 作者名"   # 可选
 */
function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.dark };

  // 顶部装饰
  sl.addShape(pres.shapes.RECTANGLE, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.04,
    fill: { color: C.accent },
  });

  // 大引号装饰
  sl.addText("\u201C", {
    x: 0.5,
    y: 0.5,
    w: 1.5,
    h: 1.5,
    fontSize: 120,
    fontFace: font.title || "Arial",
    color: C.accent,
    bold: true,
    align: "left",
    valign: "top",
    transparency: 30,
  });

  // 引言正文
  sl.addText(s.quote || "", {
    x: 1.2,
    y: 1.0,
    w: 7.5,
    h: 2.8,
    fontSize: 24,
    fontFace: font.title || "Arial",
    color: C.white,
    bold: false,
    align: "center",
    valign: "middle",
    lineSpacingMultiple: 1.4,
  });

  // 作者
  if (s.author) {
    sl.addShape(pres.shapes.LINE, {
      x: 4.0,
      y: 4.0,
      w: 2,
      h: 0,
      line: { color: C.accent, width: 1.5 },
    });
    sl.addText(s.author, {
      x: 1,
      y: 4.2,
      w: 8,
      h: 0.5,
      fontSize: 14,
      fontFace: font.body || "Arial",
      color: C.secondary,
      align: "center",
      valign: "middle",
    });
  }
}

export const type = "quote";
export { render };
