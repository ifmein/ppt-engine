/** 通用内容页渲染器 */
const { addSlideMeta } = require("./helpers");

function render(pres, s, C, font) {
  const sl = pres.addSlide();
  sl.background = { color: C.white };

  addSlideMeta(sl, pres, s, C, font);

  const items = s.items || [];
  if (items.length === 0) return;

  sl.addText(items.join("\n"), {
    x: 1.2,
    y: 1.5,
    w: 7.5,
    h: 3.5,
    fontSize: 14,
    fontFace: font.body || "Arial",
    color: C.dark,
    align: "left",
    valign: "top",
    lineSpacingMultiple: 1.5,
  });
}

module.exports = { type: "content", render };
