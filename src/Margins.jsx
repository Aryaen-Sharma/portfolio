import { useEffect, useRef, useState } from "react";

// Two hidden toys in the empty margins of a wide screen. Nothing shows until the cursor goes there.
// Left: a robot scanning the room, and the cursor is in the way. Right: a controller chasing the cursor. A click takes its damping away.
const CONTENT = 1440;
const GAP = 36;
const REACH = 46;

// On or off, remembered for the next visit
export function useToys() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem("side-toys") !== "off";
    } catch {
      return true;
    }
  });
  const set = (next) => {
    setOn(next);
    try {
      localStorage.setItem("side-toys", next ? "on" : "off");
    } catch {
      // Storage is blocked: the choice still holds until the page is reloaded
    }
  };
  return [on, set];
}

export default function Margins({ onOff }) {
  // Which margin the cursor is in, so its "Turn off" button only shows there
  const [side, setSide] = useState(null);
  const left = useRef(null);
  const right = useRef(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.matchMedia("(min-width: 1900px) and (hover: hover)");
    const [lc, rc] = [left.current, right.current];
    const [lg, rg] = [lc.getContext("2d"), rc.getContext("2d")];
    let raf = 0;
    let W = 0;
    let H = 0;
    let before = 0;
    let mouse = null;
    let loose = 0;
    let awake = 0;
    const shown = [0, 0];
    const fade = (i, on) => (shown[i] = Math.min(1, Math.max(0, shown[i] + (on ? 0.08 : -0.02))));
    let ping = -1e4;
    const target = { x: 0, y: 0 };
    const wheel = { y: 0, v: 0 };
    let trace = [];

    function size() {
      W = Math.max(0, Math.floor((document.documentElement.clientWidth - CONTENT) / 2 - GAP));
      H = window.innerHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const [c, g] of [[lc, lg], [rc, rg]]) {
        c.width = W * dpr;
        c.height = H * dpr;
        c.style.width = `${W}px`;
        c.style.height = `${H}px`;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      wheel.y = H / 2;
      wheel.v = 0;
      trace = [];
      wake();
    }

    // The margin is a small room: every beam stops at a wall, or at the cursor
    function drawScan(now) {
      const over = mouse && mouse.x < W;
      if (over && !shown[0]) Object.assign(target, mouse);
      const show = fade(0, over);
      lg.clearRect(0, 0, W, H);
      if (!show) return false;
      if (over) {
        target.x += (mouse.x - target.x) * 0.3;
        target.y += (mouse.y - target.y) * 0.3;
      }
      const [ox, oy] = [26, H / 2];
      const [tx, ty] = [target.x - ox, target.y - oy];
      for (let deg = -88; deg <= 88; deg += 2) {
        const dx = Math.cos((deg * Math.PI) / 180);
        const dy = Math.sin((deg * Math.PI) / 180);
        let far = Math.min((W - 8 - ox) / dx, dy ? (H / 2 - 8) / Math.abs(dy) : Infinity);
        const along = tx * dx + ty * dy;
        const off = Math.abs(tx * dy - ty * dx);
        const hit = along > 0 && off < REACH;
        if (hit) far = Math.min(far, Math.max(12, along - Math.sqrt(REACH * REACH - off * off)));
        const [x, y] = [ox + dx * far, oy + dy * far];
        lg.globalAlpha = show * (hit ? 0.4 : 0.07);
        lg.strokeStyle = "#f0b44c";
        lg.lineWidth = 1;
        lg.beginPath();
        lg.moveTo(ox + dx * 12, oy + dy * 12);
        lg.lineTo(x, y);
        lg.stroke();
        lg.globalAlpha = show * (hit ? 1 : 0.45);
        lg.fillStyle = hit ? "#ffcb70" : "#8a6d45";
        lg.beginPath();
        lg.arc(x, y, hit ? 2.6 : 1.6, 0, Math.PI * 2);
        lg.fill();
      }
      // A click sends out a ping
      const ring = (now - ping) / 900;
      if (ring < 1) {
        lg.globalAlpha = show * (1 - ring) * 0.7;
        lg.strokeStyle = "#ffcb70";
        lg.lineWidth = 2;
        lg.beginPath();
        lg.arc(ox, oy, 12 + ring * W, -Math.PI / 2, Math.PI / 2);
        lg.stroke();
      }
      lg.globalAlpha = show;
      lg.fillStyle = "#c9c1b3";
      lg.beginPath();
      lg.arc(ox, oy, 9, 0, Math.PI * 2);
      lg.fill();
      lg.fillStyle = "#15100c";
      lg.beginPath();
      lg.arc(ox + 3, oy, 3, 0, Math.PI * 2);
      lg.fill();
      lg.globalAlpha = 1;
      return !over || ring < 1 || Math.hypot(mouse.x - target.x, mouse.y - target.y) > 0.3;
    }

    function drawWheel(now, dt) {
      const edge = document.documentElement.clientWidth - W;
      const over = mouse && mouse.x > edge;
      if (over && !shown[1]) {
        wheel.y = H / 2;
        wheel.v = 0;
        trace = [];
      }
      const show = fade(1, over);
      const goal = over ? mouse.y : wheel.y;
      const wild = now < loose;
      wheel.v += ((goal - wheel.y) * 90 - wheel.v * (wild ? 0.6 : 8)) * dt;
      wheel.y += wheel.v * dt;
      trace.push({ y: wheel.y, wild });
      if (trace.length > W / 1.5) trace.shift();

      rg.clearRect(0, 0, W, H);
      if (!show) return false;
      rg.globalAlpha = show;
      rg.lineWidth = 1;
      rg.strokeStyle = "#4a3a2e";
      rg.setLineDash([4, 6]);
      rg.beginPath();
      rg.moveTo(0, goal);
      rg.lineTo(W, goal);
      rg.stroke();
      rg.setLineDash([]);
      rg.lineWidth = 2;
      const x = (i) => W - 10 - (trace.length - 1 - i) * 1.5;
      for (let i = 1; i < trace.length; i++) {
        rg.strokeStyle = trace[i].wild ? "#f08a6b" : "#76cda0";
        rg.globalAlpha = (show * i) / trace.length;
        rg.beginPath();
        rg.moveTo(x(i - 1), trace[i - 1].y);
        rg.lineTo(x(i), trace[i].y);
        rg.stroke();
      }
      rg.globalAlpha = show;
      rg.fillStyle = wild ? "#f08a6b" : "#76cda0";
      rg.beginPath();
      rg.arc(W - 10, wheel.y, 4, 0, Math.PI * 2);
      rg.fill();
      return !over || wild || Math.abs(goal - wheel.y) > 0.3 || Math.abs(wheel.v) > 0.5 || trace.some((p) => Math.abs(p.y - wheel.y) > 1);
    }

    function tick(now) {
      const dt = Math.min(0.02, (now - before) / 1000 || 0.016);
      before = now;
      const busy = [drawScan(now), drawWheel(now, dt)].some(Boolean);
      // Stop completely once everything has settled
      raf = wide.matches && (busy || now < awake) ? requestAnimationFrame(tick) : 0;
    }

    function wake() {
      awake = performance.now() + 300;
      if (!raf && wide.matches) raf = requestAnimationFrame(tick);
    }
    const inside = (e) => e.clientX < W || e.clientX > document.documentElement.clientWidth - W;
    const move = (e) => {
      const was = mouse;
      mouse = e.pointerType === "mouse" && inside(e) ? { x: e.clientX, y: e.clientY } : null;
      setSide(mouse ? (mouse.x < W ? "left" : "right") : null);
      if (mouse || was) wake();
    };
    const out = () => {
      mouse = null;
      setSide(null);
      wake();
    };
    const press = (e) => {
      if (!mouse || e.target.closest("a, button, dialog, [role=dialog]")) return;
      if (mouse.x < W) ping = performance.now();
      else {
        loose = performance.now() + 2500;
        wheel.v += 900;
      }
      wake();
    };

    size();
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press);
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      document.documentElement.removeEventListener("pointerleave", out);
    };
  }, []);

  return (
    <div className="margins">
      <canvas ref={left} aria-hidden="true" />
      <canvas ref={right} aria-hidden="true" />
      {side && (
        <button type="button" className={`margins__off margins__off--${side}`} onClick={onOff}>
          Turn off
        </button>
      )}
    </div>
  );
}
