import { describe, it, expect } from "bun:test";
import { render } from "../../src/renderers/cover.js";

function createMock() {
  const calls = [];
  const slide = {
    background: null,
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

  const pres = {
    shapes: {
      OVAL: "OVAL",
      RECTANGLE: "RECTANGLE",
      LINE: "LINE",
      ROUNDED_RECTANGLE: "ROUNDED_RECTANGLE",
    },
    addSlide() {
      return slide;
    },
  };

  return { pres, slide, calls };
}

const C = {
  dark: "0F172A",
  accent: "3B82F6",
  light: "F3F4F6",
  secondary: "CBD5E1",
  gray: "64748B",
  white: "FFFFFF",
};

const font = { title: "Arial", body: "Arial" };

describe("cover renderer", () => {
  it("renders local backgroundImage with default cover fit", () => {
    const { pres, calls } = createMock();
    render(
      pres,
      {
        type: "cover",
        title: "封面",
        backgroundImage: { path: "./assets/bg.png" },
      },
      C,
      font
    );

    const imageCall = calls.find((c) => c.kind === "image");
    expect(imageCall).toBeDefined();
    expect(imageCall.opts.path).toBe("./assets/bg.png");
    expect(imageCall.opts.sizing).toEqual({ type: "cover", w: 10, h: 5.625 });
  });

  it("falls back to placeholder for remote background image", () => {
    const { pres, calls } = createMock();
    render(
      pres,
      {
        type: "cover",
        title: "封面",
        backgroundImage: { src: "https://example.com/bg.png" },
      },
      C,
      font
    );

    expect(calls.some((c) => c.kind === "image")).toBe(false);
    expect(calls.some((c) => c.kind === "text" && String(c.text).includes("BACKGROUND IMAGE"))).toBe(true);
  });
});
