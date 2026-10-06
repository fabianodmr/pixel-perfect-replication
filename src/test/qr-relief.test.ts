import { describe, expect, it } from "vitest";
import { traceQrContours } from "@/lib/qr-payloads";

const area = (l: [number, number][]) => l.reduce((s, [x, y], i) => { const [a, b] = l[(i + 1) % l.length]!; return s + x * b - a * y; }, 0) / 2;

describe("relief SVG contours", () => {
  it("merges a ring of modules into one outer outline plus one opposite-wound hole", () => {
    const loops = traceQrContours(3, (x, y) => !(x === 1 && y === 1));
    expect(loops).toHaveLength(2);
    const areas = loops.map(area).sort((a, b) => Math.abs(b) - Math.abs(a));
    expect(Math.abs(areas[0]!)).toBe(9);
    expect(Math.abs(areas[1]!)).toBe(1);
    expect(Math.sign(areas[0]!)).not.toBe(Math.sign(areas[1]!));
  });
});
