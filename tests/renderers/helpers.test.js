import { describe, it, expect } from "bun:test";
import { addVisualSlot } from "../../src/renderers/helpers.js";

function createSlideMock() {
  const calls = [];
  return {
    calls,
    slide: {
      addImage(opts) {
        calls.push({ kind: "image", opts });
      },
      addShape(shape, opts) {
        calls.push({ kind: "shape", shape, opts });
      },
      addText(text, opts) {
        calls.push({ kind: "text", text, opts });
      },
    },
  };
}

const pres = {
  shapes: {
    ROUNDED_RECTANGLE: "ROUNDED_RECTANGLE",
  },
};

const theme = {
  light: "F3F4F6",
  muted: "CBD5E1",
  gray: "64748B",
  dark: "0F172A",
};

describe("addVisualSlot", () => {
  it("renders a local image when path is provided", () => {
    const { slide, calls } = createSlideMock();

    const result = addVisualSlot(slide, pres, { path: "./assets/test.png" }, { x: 1, y: 2, w: 3, h: 4 }, theme, {});

    expect(result).toBe("image");
    expect(calls).toHaveLength(1);
    expect(calls[0].kind).toBe("image");
    expect(calls[0].opts).toEqual({ path: "./assets/test.png", x: 1, y: 2, w: 3, h: 4 });
  });

  it("renders a placeholder block when placeholder text is provided", () => {
    const { slide, calls } = createSlideMock();

    const result = addVisualSlot(
      slide,
      pres,
      { placeholder: "需要一张展示产品架构的示意图" },
      { x: 1, y: 2, w: 3, h: 4 },
      theme,
      {}
    );

    expect(result).toBe("placeholder");
    expect(calls.some((call) => call.kind === "shape")).toBe(true);
    expect(calls.some((call) => call.kind === "text" && String(call.text).includes("IMAGE PLACEHOLDER"))).toBe(true);
    expect(calls.some((call) => call.kind === "text" && String(call.text).includes("产品架构"))).toBe(true);
  });

  it("falls back to placeholder for unsupported remote urls", () => {
    const { slide, calls } = createSlideMock();

    const result = addVisualSlot(slide, pres, { src: "https://example.com/test.png" }, { x: 1, y: 2, w: 3, h: 4 }, theme, {});

    expect(result).toBe("placeholder");
    expect(calls.some((call) => call.kind === "image")).toBe(false);
    expect(calls.some((call) => call.kind === "text" && String(call.text).includes("Remote image URLs"))).toBe(true);
  });

  it("passes fit sizing when contain is requested", () => {
    const { slide, calls } = createSlideMock();

    const result = addVisualSlot(
      slide,
      pres,
      { path: "./assets/test.png", fit: "contain" },
      { x: 1, y: 2, w: 3, h: 4 },
      theme,
      {}
    );

    expect(result).toBe("image");
    expect(calls[0].opts.sizing).toEqual({ type: "contain", w: 3, h: 4 });
  });

  it("supports placeholder label/tone/icon customization", () => {
    const { slide, calls } = createSlideMock();

    const result = addVisualSlot(
      slide,
      pres,
      {
        placeholder: "需要品牌主视觉图",
        placeholderLabel: "HERO",
        placeholderTone: "warning",
        placeholderIcon: "⚠",
      },
      { x: 1, y: 2, w: 3, h: 4 },
      theme,
      {}
    );

    expect(result).toBe("placeholder");
    expect(calls.some((call) => call.kind === "text" && String(call.text).includes("⚠ HERO"))).toBe(true);
    const frameCall = calls.find((call) => call.kind === "shape");
    expect(frameCall.opts.line.color).toBe("F59E0B");
  });
});
