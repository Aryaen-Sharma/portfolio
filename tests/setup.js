import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

// jsdom has no canvas, layout, video or observers. These stand-ins let the real code run,
// and the tests drive them: observers with show(), animation frames with frames().
export const observers = [];
let queue = new Map();
let nextId = 1;
export let now = 0;

// Run n animation frames, each `step` milliseconds apart
export function frames(n, step = 16) {
  for (let i = 0; i < n; i++) {
    now += step;
    const due = [...queue.values()];
    queue = new Map();
    due.forEach((f) => f(now));
  }
}
export const pendingFrames = () => queue.size;

// Tell every IntersectionObserver that watches `el` whether it is on screen
export function show(el, isIntersecting = true) {
  observers.filter((o) => o.els.has(el)).forEach((o) => o.cb([{ target: el, isIntersecting }]));
}

// Which media queries match, e.g. media.add("prefers-reduced-motion")
export const media = new Set();

export function fakeContext() {
  const calls = [];
  const gradient = { addColorStop() {} };
  return new Proxy(
    { calls },
    {
      get(t, k) {
        if (k in t) return t[k];
        if (k === "createImageData") return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) });
        if (/^create.*Gradient$/.test(String(k))) return () => gradient;
        return (...args) => void calls.push([k, ...args]);
      },
      set(t, k, v) {
        t[k] = v;
        return true;
      },
    }
  );
}

beforeEach(() => {
  observers.length = 0;
  queue = new Map();
  now = 0;
  media.clear();
  window.location.hash = "";
  window.scrollTo = vi.fn();
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal("requestAnimationFrame", (f) => (queue.set(nextId, f), nextId++));
  vi.stubGlobal("cancelAnimationFrame", (id) => queue.delete(id));
  vi.spyOn(performance, "now").mockImplementation(() => now);
  vi.stubGlobal("matchMedia", (q) => ({ matches: [...media].some((m) => q.includes(m)), media: q }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb) {
        this.cb = cb;
        this.els = new Set();
        observers.push(this);
      }
      observe(el) { this.els.add(el); }
      unobserve(el) { this.els.delete(el); }
      disconnect() { this.els.clear(); }
    }
  );
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(cb) {
        this.cb = cb;
        observers.push(this);
        this.els = new Set();
      }
      observe(el) { this.els.add(el); }
      disconnect() { this.els.clear(); }
    }
  );
  HTMLCanvasElement.prototype.getContext = function () {
    return (this.fake ??= fakeContext());
  };
  Object.defineProperty(HTMLMediaElement.prototype, "paused", { configurable: true, get() { return !this.on; } });
  HTMLMediaElement.prototype.play = vi.fn(function () {
    this.on = true;
    this.dispatchEvent(new Event("play"));
    return Promise.resolve();
  });
  HTMLMediaElement.prototype.pause = vi.fn(function () {
    this.on = false;
    this.dispatchEvent(new Event("pause"));
  });
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
