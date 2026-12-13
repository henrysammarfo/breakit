import { describe, expect, it } from "vitest";
import { unitCss } from "../unit-css";
import { LoopPair, riseFrames, slideFrames } from "../src/lib/motion";

describe("layout unit", () => {
  it("turns Nu into calc(N * var(--u)) and leaves other units alone", () => {
    expect(unitCss("top: 76u; margin: -491u 1.5u .5px; width: 100vw; transition: 530ms")).toBe(
      "top: calc(76 * var(--u)); margin: calc(-491 * var(--u)) calc(1.5 * var(--u)) .5px; width: 100vw; transition: 530ms");
  });
  it("does not touch hex colours or url()", () => {
    expect(unitCss("color: #a9a5f3; background: url(x.png)")).toBe("color: #a9a5f3; background: url(x.png)");
  });
});

describe("entrance curves from the design brief", () => {
  it("slide has 18 linear keyframes from -491u to 0, never going backwards", () => {
    const f = slideFrames();
    expect(f).toHaveLength(18);
    expect(f[0].offset).toBe(0); expect(f[17].offset).toBe(1);
    const px = f.map((k) => parseFloat(String(k.transform).replace("translateX(calc(", "")));
    expect(px[0]).toBeCloseTo(-491, 1); expect(px[17]).toBeCloseTo(0, 1);
    for (let i = 1; i < px.length; i++) expect(px[i]).toBeGreaterThanOrEqual(px[i - 1]);
  });
  it("rise has 16 keyframes from 448u to 0 and scales on phones", () => {
    const f = riseFrames();
    expect(f).toHaveLength(16);
    expect(String(f[0].transform)).toContain("448.00");
    expect(String(f[15].transform)).toContain("(0.00 ");
    expect(String(riseFrames(1.2)[0].transform)).toContain("537.60");
  });
});

function fakeVideo() {
  const v = { currentTime: 0, paused: true, ended: false, playbackRate: 1, style: {} as Record<string, string>,
    play() { v.paused = false; return Promise.resolve(); }, pause() { v.paused = true; }, addEventListener() {} };
  return v as unknown as HTMLVideoElement;
}
describe("seamless two-video loop", () => {
  it("starts the second video at frame 100 and swaps roles once the overlap is done", () => {
    const a = fakeVideo(), b = fakeVideo();
    const p = new LoopPair(a, b);
    p.start();
    a.currentTime = 3.9; p.step();
    expect(p.fading).toBe(false);
    a.currentTime = 4.0; p.step();
    expect(p.fading).toBe(true); expect(b.paused).toBe(false); expect(b.currentTime).toBe(0);
    b.currentTime = 0.1; p.step();
    expect(p.w).toBeCloseTo(0.5, 5);
    b.currentTime = 0.2; p.step();
    expect(p.fading).toBe(false); expect(p.active).toBe(b); expect(a.paused).toBe(true); expect(a.currentTime).toBe(0); expect(p.w).toBe(0);
  });
  it("seekPhase is deterministic for recordings", () => {
    const a = fakeVideo(), b = fakeVideo();
    const p = new LoopPair(a, b);
    p.seekPhase(5.5);
    expect(a.currentTime).toBeCloseTo(1.5, 5);
  });
});
