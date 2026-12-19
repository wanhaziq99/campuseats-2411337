import { describe, it, expect } from "vitest";
import { normalizeOrderNote, attachNoteToCartLine } from "../features.js";

describe("order notes helper", () => {
  it("keeps and trims a normal note", () => {
    expect(normalizeOrderNote("  extra spicy  ")).toBe("extra spicy");
  });

  it("collapses whitespace-only notes to empty string", () => {
    expect(normalizeOrderNote("    \n\t  ")).toBe("");
  });

  it("truncates notes longer than maxLength", () => {
    const longNote = "a".repeat(200);
    const result = normalizeOrderNote(longNote, 160);
    expect(result).toHaveLength(160);
  });

  it("attaches normalized note to a cart line", () => {
    const line = { item: { id: "1", name: "Nasi Goreng" }, qty: 1 };
    expect(attachNoteToCartLine(line, "  no sambal  ")).toEqual({
      item: { id: "1", name: "Nasi Goreng" },
      qty: 1,
      note: "no sambal",
    });
  });
});
