import { describe, it, expect } from "bun:test";

// Minimal mock for PptxGenJS slide / pres objects
function createMock() {
  const calls = [];
  const pres = {
    shapes: {
      RECTANGLE: "RECTANGLE",
      ROUNDED_RECTANGLE: "ROUNDED_RECTANGLE",
      OVAL: "OVAL",
      LINE: "LINE",
    },
    addSlide() {
      return {
        background: {},
        addShape(shape, opts) {
          calls.push({ kind: "shape", shape, opts });
        },
        addText(text, opts) {
          calls.push({ kind: "text", text, opts });
        },
        addImage(opts) {
          calls.push({ kind: "image", opts });
        },
      };
    },
  };
  return { pres, calls };
}

const C = {
  white: "FFFFFF",
  light: "F3F4F6",
  muted: "CBD5E1",
  primary: "1E2761",
  gray: "64748B",
  dark: "0F172A",
  accent: "3B82F6",
  shadowColor: "000000",
};
const font = { title: "Arial", body: "Arial" };

describe("cards renderer — item image support", () => {
  it("renders cards without image unchanged", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("cards");
    const { pres, calls } = createMock();
    const s = {
      type: "cards",
      title: "Test",
      hideMeta: true,
      items: [{ title: "Card A", desc: "desc" }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "text" && String(c.text).includes("Card A"))).toBe(true);
    expect(calls.some((c) => c.kind === "image")).toBe(false);
  });

  it("renders item image when item.image.path is provided", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("cards");
    const { pres, calls } = createMock();
    const s = {
      type: "cards",
      title: "Test",
      hideMeta: true,
      items: [{ title: "Card B", image: { path: "./assets/sample.png" } }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "image" && c.opts.path === "./assets/sample.png")).toBe(true);
  });

  it("renders placeholder block when item.image.placeholder is provided", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("cards");
    const { pres, calls } = createMock();
    const s = {
      type: "cards",
      title: "Test",
      hideMeta: true,
      items: [{ title: "Card C", image: { placeholder: "示意图：展示产品外观" } }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "image")).toBe(false);
    expect(calls.some((c) => c.kind === "text" && String(c.text).includes("示意图"))).toBe(true);
  });
});

describe("columns renderer — item image support", () => {
  it("renders icon emoji when item.icon is set and no item.image", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("columns");
    const { pres, calls } = createMock();
    const s = {
      type: "columns",
      title: "Test",
      hideMeta: true,
      items: [{ icon: "🚀", title: "Col A", desc: "desc" }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "shape" && c.shape === "OVAL")).toBe(true);
    expect(calls.some((c) => c.kind === "image")).toBe(false);
  });

  it("renders image in place of icon when item.image is provided", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("columns");
    const { pres, calls } = createMock();
    const s = {
      type: "columns",
      title: "Test",
      hideMeta: true,
      items: [{ image: { path: "./assets/logo.png" }, title: "Col B" }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "image" && c.opts.path === "./assets/logo.png")).toBe(true);
    expect(calls.some((c) => c.kind === "shape" && c.shape === "OVAL")).toBe(false);
  });

  it("renders placeholder when item.image.placeholder set and no icon", async () => {
    const { get } = await import("../../src/renderers/registry.js");
    const render = get("columns");
    const { pres, calls } = createMock();
    const s = {
      type: "columns",
      title: "Test",
      hideMeta: true,
      items: [{ image: { placeholder: "图标待提供" }, title: "Col C" }],
    };
    render(pres, s, C, font);
    expect(calls.some((c) => c.kind === "image")).toBe(false);
    expect(calls.some((c) => c.kind === "text" && String(c.text).includes("图标待提供"))).toBe(true);
  });
});
