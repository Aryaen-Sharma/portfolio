import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Margins from "../src/Margins.jsx";
import SandTable, { wipePath } from "../src/SandTable.jsx";
import { PidPlot, VexPhotos } from "../src/Visuals.jsx";
import { frames, media, observers, pendingFrames, show } from "./setup.js";

const origInnerWidth = Object.getOwnPropertyDescriptor(window, "innerWidth");
const origInnerHeight = Object.getOwnPropertyDescriptor(window, "innerHeight");
const origClientWidth = Object.getOwnPropertyDescriptor(document.documentElement, "clientWidth");
const origElClientWidth = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientWidth");

function pointer(type, target, init = {}) {
  const e = new Event(type, { bubbles: true, cancelable: true });
  Object.assign(e, { pointerType: "mouse", clientX: 0, clientY: 0 }, init);
  target.dispatchEvent(e);
}

function setViewport(width, height = 1080) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
  Object.defineProperty(window, "innerHeight", { configurable: true, value: height });
  Object.defineProperty(document.documentElement, "clientWidth", { configurable: true, value: width });
}

beforeEach(() => {
  setViewport(1280, 720);
});

afterEach(() => {
  vi.useRealTimers();
  if (origInnerWidth) Object.defineProperty(window, "innerWidth", origInnerWidth);
  if (origInnerHeight) Object.defineProperty(window, "innerHeight", origInnerHeight);
  if (origClientWidth) Object.defineProperty(document.documentElement, "clientWidth", origClientWidth);
  if (origElClientWidth) Object.defineProperty(HTMLElement.prototype, "clientWidth", origElClientWidth);
});

describe("SandTable", () => {
  let width = 400;

  beforeEach(() => {
    width = 400;
    Object.defineProperty(HTMLElement.prototype, "clientWidth", {
      configurable: true,
      get() {
        return width;
      },
    });
  });

  it("renders canvas, writes on frames, pauses and resumes, and skips work off screen", async () => {
    const user = userEvent.setup();
    render(<SandTable>Draw in it</SandTable>);

    const canvas = screen.getByRole("img", { name: /Animated sand table/i });
    const wrap = canvas.parentElement;
    expect(canvas.width).toBe(400);
    expect(pendingFrames()).toBe(1);

    const ctx = canvas.fake;
    const afterMount = ctx.calls.length;
    expect(afterMount).toBeGreaterThan(0);

    // Hold lasts 3200 ms; advancing past it starts wiping and redraws
    frames(1, 3300);
    const afterWipeStart = ctx.calls.length;
    expect(afterWipeStart).toBeGreaterThan(afterMount);

    // Pause stops drawing on subsequent frames
    await user.click(screen.getByRole("button", { name: "Pause" }));
    frames(2, 16);
    expect(ctx.calls.length).toBe(afterWipeStart);

    // Play resumes drawing
    await user.click(screen.getByRole("button", { name: "Play" }));
    frames(2, 16);
    const afterPlay = ctx.calls.length;
    expect(afterPlay).toBeGreaterThan(afterWipeStart);

    // Off screen does nothing
    show(wrap, false);
    frames(2, 16);
    expect(ctx.calls.length).toBe(afterPlay);

    // Back on screen resumes
    show(wrap, true);
    frames(1, 16);
    expect(ctx.calls.length).toBeGreaterThan(afterPlay);
  }, 20000);

  it("stays still when reduced motion is preferred, until Play is clicked", async () => {
    media.add("prefers-reduced-motion");
    render(<SandTable />);

    const canvas = screen.getByRole("img", { name: /Animated sand table/i });
    expect(pendingFrames()).toBe(0);

    const afterMount = canvas.fake.calls.length;
    frames(3, 2000);
    expect(canvas.fake.calls.length).toBe(afterMount);

    await userEvent.setup().click(screen.getByRole("button", { name: "Play" }));
    frames(3, 2000);
    expect(canvas.fake.calls.length).toBeGreaterThan(afterMount);
  }, 20000);

  it("lets the visitor draw with pointermove, carries on after 4s, resizes, and cleans up on unmount", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const { unmount } = render(<SandTable />);

    const canvas = screen.getByRole("img", { name: /Animated sand table/i });
    const wrap = canvas.parentElement;
    canvas.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400 });

    const beforeDraw = canvas.fake.calls.length;
    pointer("pointermove", canvas, { clientX: 120, clientY: 160 });
    pointer("pointermove", canvas, { clientX: 200, clientY: 180 });
    frames(2, 16);
    const afterDraw = canvas.fake.calls.length;
    expect(afterDraw).toBeGreaterThan(beforeDraw);

    pointer("pointerleave", canvas);
    // Wait past the 4 s hand-drawing hold so the table carries on wiping
    frames(1, 4100);
    frames(2, 16);
    expect(canvas.fake.calls.length).toBeGreaterThan(afterDraw);

    // ResizeObserver redraws after debounce
    const ro = observers.find((o) => o.els.has(wrap) && !o.unobserve);
    width = 500;
    ro.cb();
    vi.advanceTimersByTime(150);
    expect(canvas.width).toBe(500);

    // Unmount cancels frames and removes listeners
    const beforeUnmount = canvas.fake.calls.length;
    unmount();
    expect(pendingFrames()).toBe(0);
    pointer("pointermove", canvas, { clientX: 220, clientY: 220 });
    expect(pendingFrames()).toBe(0);
    expect(canvas.fake.calls.length).toBe(beforeUnmount);
  }, 20000);
});

describe("Wiping the sand", () => {
  it.each([[[50, 50]], [[350, 380]]])("passes along all four edges, starting from %j", (from) => {
    const path = wipePath(from);
    const xs = path.map((p) => p[0]);
    const ys = path.map((p) => p[1]);
    // The ball stays 10 cells inside the 400-cell bed and smooths 12.5 cells around it
    for (const low of [Math.min(...xs), Math.min(...ys)]) expect(low).toBeLessThan(11.5);
    for (const high of [Math.max(...xs), Math.max(...ys)]) expect(high).toBeGreaterThan(388.5);
    const columns = [...new Set(path.slice(1).filter((p) => p[1] > 195 && p[1] < 205).map((p) => Math.round(p[0])))].sort((a, b) => a - b);
    for (let i = 1; i < columns.length; i++) expect(columns[i] - columns[i - 1]).toBeLessThan(15);
  });
});

describe("Margins", () => {
  beforeEach(() => {
    setViewport(2560, 1080);
    media.add("min-width: 1900px");
  });

  it("stops scheduling frames at rest after initial wake", () => {
    render(<Margins />);
    // Initial resize wakes for 300ms
    frames(2, 200);
    expect(pendingFrames()).toBe(0);
  });

  it("draws beams on the left margin and pings on click", () => {
    const { container } = render(<Margins />);
    const [left] = container.querySelectorAll("canvas");
    frames(2, 200);

    pointer("pointermove", window, { clientX: 200, clientY: 400 });
    expect(pendingFrames()).toBe(1);
    frames(2, 16);
    expect(left.fake.calls.some(([fn]) => fn === "stroke")).toBe(true);
    expect(left.fake.strokeStyle).toBe("#f0b44c");

    pointer("pointerdown", document.body, { clientX: 200, clientY: 400 });
    frames(1, 16);
    expect(left.fake.lineWidth).toBe(2);

    // Leaving fades out and stops scheduling frames
    document.documentElement.dispatchEvent(new Event("pointerleave"));
    frames(20, 16);
    expect(pendingFrames()).toBe(0);
  });

  it("draws the curve on the right margin, turns red on click, and ignores clicks on links", () => {
    const { container } = render(
      <>
        <Margins />
        <a href="#/test">Link</a>
      </>
    );
    const [, right] = container.querySelectorAll("canvas");
    const link = screen.getByRole("link", { name: "Link" });
    frames(2, 200);

    pointer("pointermove", window, { clientX: 2400, clientY: 300 });
    frames(3, 16);
    expect(right.fake.strokeStyle).toBe("#76cda0");

    // Clicking a link does not trigger the red undamped mode
    pointer("pointerdown", link, { clientX: 2400, clientY: 300 });
    frames(1, 16);
    expect(right.fake.strokeStyle).toBe("#76cda0");

    // Clicking empty space in the right margin switches the curve to #f08a6b
    pointer("pointerdown", document.body, { clientX: 2400, clientY: 300 });
    frames(2, 16);
    expect(right.fake.strokeStyle).toBe("#f08a6b");
    expect(right.fake.fillStyle).toBe("#f08a6b");

    // Leaving fades out and stops
    document.documentElement.dispatchEvent(new Event("pointerleave"));
    frames(25, 16);
    expect(pendingFrames()).toBe(0);
  });

  it("shows Turn off only in the margin the cursor is in", () => {
    const off = vi.fn();
    render(<Margins onOff={off} />);
    const button = () => screen.queryByRole("button", { name: "Turn off" });
    expect(button()).toBe(null);

    act(() => pointer("pointermove", window, { clientX: 200, clientY: 400 }));
    expect(button().className).toContain("left");
    act(() => pointer("pointermove", window, { clientX: 2400, clientY: 400 }));
    expect(button().className).toContain("right");
    act(() => button().click());
    expect(off).toHaveBeenCalled();

    act(() => pointer("pointermove", window, { clientX: 1200, clientY: 400 }));
    expect(button()).toBe(null);
  });

  it("never starts when reduced motion is preferred", () => {
    media.add("prefers-reduced-motion");
    const { container } = render(<Margins />);
    const [left, right] = container.querySelectorAll("canvas");

    expect(pendingFrames()).toBe(0);
    pointer("pointermove", window, { clientX: 200, clientY: 300 });
    expect(pendingFrames()).toBe(0);
    expect(left.fake).toBeUndefined();
    expect(right.fake).toBeUndefined();
  });
});

describe("Visuals", () => {
  it("renders PidPlot and turns on when scrolled into view", () => {
    render(<PidPlot H={262} />);
    const fig = screen.getByRole("figure");
    expect(fig.classList.contains("is-on")).toBe(false);

    const svg = screen.getByRole("img", { name: /Wheel speed after a step/i });
    expect(svg.getAttribute("viewBox")).toBe("0 0 520 262");
    expect(svg.querySelectorAll("path.pid__line")).toHaveLength(2);

    act(() => show(fig, true));
    expect(fig.classList.contains("is-on")).toBe(true);
  });

  it("renders VexPhotos with all three images", () => {
    render(<VexPhotos />);
    expect(screen.getByRole("img", { name: "1104D Over Under robot" }).getAttribute("src")).toBe(
      "/portfolio/media/vex/ou-hero.webp"
    );
    expect(screen.getByRole("img", { name: "1104X Spin Up robot" }).getAttribute("src")).toBe(
      "/portfolio/media/vex/su-1104x.webp"
    );
    expect(screen.getByRole("img", { name: /Full-field practice run/i }).getAttribute("src")).toBe(
      "/portfolio/media/vex/ou-run.webp"
    );
  });
});
