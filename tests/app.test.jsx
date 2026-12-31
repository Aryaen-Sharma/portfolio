import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App.jsx";
import {
  experience,
  highlights,
  more,
  personal,
  profile,
  robotics,
  software,
  vexSeasons,
} from "../src/data.js";
import { media, show } from "./setup.js";

const TABS = { software, robotics, personal };
const BASE = "/portfolio/";

let root;

function mount(hash = "") {
  window.location.hash = hash;
  return render(<App />, { container: root });
}

function go(hash) {
  act(() => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  // useReveal() observes document.getElementById("root")
  root = document.createElement("div");
  root.id = "root";
  document.body.appendChild(root);
});

afterEach(() => {
  vi.useRealTimers();
  root?.remove();
  root = null;
});

describe("Home page", () => {
  it("shows profile name, the 4 experience rows, project cards, and more projects", () => {
    mount("#/");

    expect(screen.getByRole("heading", { level: 1, name: profile.name })).toBeTruthy();
    expect(document.title).toBe("Aryaen Sharma · Software & Robotics");

    const jobsWithShort = experience.filter((e) => e.short);
    expect(jobsWithShort).toHaveLength(4);
    for (const job of jobsWithShort) {
      const link = screen.getByRole("link", { name: new RegExp(`${job.company}.*${job.period}`) });
      expect(link.getAttribute("href")).toBe(`#/experience/${job.id}`);
      expect(link.textContent).toContain(job.role);
      expect(link.textContent).toContain(job.period);
    }

    for (const h of highlights) {
      const cardLink = screen.getByRole("link", { name: h.title });
      expect(cardLink.getAttribute("href")).toBe(h.href);
      const readMore = screen.getByRole("link", { name: `Read more about ${h.title}` });
      expect(readMore.getAttribute("href")).toBe(h.href);
    }

    for (const m of more) {
      const moreLink = screen.getByRole("link", { name: new RegExp(m.title) });
      expect(moreLink.getAttribute("href")).toBe(m.href);
    }

    const resumeLinks = profile.resumes.map((r) => `${BASE}${r.file}`);
    for (const href of resumeLinks) {
      expect(document.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }
  });
});

describe("Routing and fallbacks", () => {
  it("maps old #/projects/vibe links to the personal tab", () => {
    mount("#/projects/vibe");
    const personalTab = screen.getByRole("link", { name: /Personal apps/i, current: "page" });
    expect(personalTab).toBeTruthy();
    expect(document.title).toBe("Personal apps · Aryaen Sharma");

    go("#/projects/vibe/lelift");
    expect(screen.getByRole("heading", { level: 1, name: "LeLift" })).toBeTruthy();
    expect(document.title).toBe("LeLift · Aryaen Sharma");
  });

  it("falls back for unknown tab, unknown slug, and unknown page", () => {
    mount("#/projects/unknown");
    expect(screen.getByRole("link", { name: /Software/i, current: "page" })).toBeTruthy();
    expect(document.title).toBe("Software projects · Aryaen Sharma");

    go("#/projects/software/does-not-exist");
    expect(screen.getByRole("heading", { level: 1, name: "Projects" })).toBeTruthy();
    expect(screen.getByRole("link", { name: /Software/i, current: "page" })).toBeTruthy();

    go("#/not-a-real-page");
    expect(screen.getByRole("heading", { level: 1, name: profile.name })).toBeTruthy();
  });

  it("switches across all three project tabs", async () => {
    const user = userEvent.setup();
    mount("#/projects/software");

    expect(screen.getByRole("link", { name: new RegExp(`Software ?${software.length}`), current: "page" })).toBeTruthy();
    for (const p of software) {
      expect(screen.getByRole("heading", { level: 2, name: p.name })).toBeTruthy();
    }

    await user.click(screen.getByRole("link", { name: new RegExp(`Robotics ?${robotics.length}`) }));
    go("#/projects/robotics");
    expect(screen.getByRole("link", { name: /Robotics/i, current: "page" })).toBeTruthy();
    for (const p of robotics) {
      expect(screen.getByRole("heading", { level: 2, name: p.name })).toBeTruthy();
    }

    go("#/projects/personal");
    expect(screen.getByRole("link", { name: /Personal apps/i, current: "page" })).toBeTruthy();
    for (const p of personal) {
      expect(screen.getByRole("heading", { level: 2, name: p.name })).toBeTruthy();
    }
  });

  it("loads every project detail page with its name as h1, right title, and next project link", () => {
    mount("#/");

    for (const [tab, list] of Object.entries(TABS)) {
      list.forEach((project, idx) => {
        go(`#/projects/${tab}/${project.slug}`);
        expect(screen.getByRole("heading", { level: 1, name: project.name })).toBeTruthy();
        expect(document.title).toBe(`${project.name} · Aryaen Sharma`);

        const next = list[(idx + 1) % list.length];
        const nextLink = screen.getByRole("link", { name: new RegExp(`Next project.*${next.name}`, "i") });
        expect(nextLink.getAttribute("href")).toBe(`#/projects/${tab}/${next.slug}`);
      });
    }
  });
});

describe("Experience page", () => {
  it("starts with all jobs collapsed, toggles one, and supports Expand all / Collapse all", async () => {
    const user = userEvent.setup();
    mount("#/experience");

    expect(document.title).toBe("Experience · Aryaen Sharma");
    const expandable = experience.filter((e) => e.points?.length);
    const toggles = expandable.map((e) =>
      screen.getByRole("button", { name: new RegExp(`${e.company}, ${e.period}`) })
    );
    toggles.forEach((btn) => expect(btn.getAttribute("aria-expanded")).toBe("false"));

    // Toggle one job open and back closed
    await user.click(toggles[0]);
    expect(toggles[0].getAttribute("aria-expanded")).toBe("true");
    toggles.slice(1).forEach((btn) => expect(btn.getAttribute("aria-expanded")).toBe("false"));

    await user.click(toggles[0]);
    expect(toggles[0].getAttribute("aria-expanded")).toBe("false");

    // Expand all -> Collapse all
    const expandAll = screen.getByRole("button", { name: "Expand all" });
    await user.click(expandAll);
    toggles.forEach((btn) => expect(btn.getAttribute("aria-expanded")).toBe("true"));

    const collapseAll = screen.getByRole("button", { name: "Collapse all" });
    await user.click(collapseAll);
    toggles.forEach((btn) => expect(btn.getAttribute("aria-expanded")).toBe("false"));
  });

  it("opens only the targeted job and scrolls to it on #/experience/enginess", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    mount("#/experience/enginess");

    const enginessBtn = screen.getByRole("button", { name: /Enginess/ });
    expect(enginessBtn.getAttribute("aria-expanded")).toBe("true");

    const bell2Btn = screen.getByRole("button", { name: /Bell Canada, Sep – Dec 2025/ });
    expect(bell2Btn.getAttribute("aria-expanded")).toBe("false");

    const el = document.getElementById("enginess");
    act(() => {
      vi.advanceTimersByTime(60);
    });
    expect(el.classList.contains("is-in")).toBe(true);
    expect(el.scrollIntoView).toHaveBeenCalledWith({ block: "start" });
  });
});

describe("Lightbox", () => {
  it("opens from a gallery picture, ignores clicks on the picture, closes on button and backdrop, and restores focus", async () => {
    const user = userEvent.setup();
    mount("#/projects/software/issue-tracker");

    const trigger = screen.getByRole("button", { name: "Enlarge: Issue detail with comments" });
    trigger.focus();
    await user.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Issue detail with comments" });
    expect(dialog.open).toBe(true);

    // Clicking inside the figure should keep it open
    const img = within(dialog).getByRole("img", { name: "Issue detail with comments" });
    await user.click(img);
    expect(dialog.open).toBe(true);

    // Clicking the close button closes it and returns focus
    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);

    // Reopen and close by clicking the backdrop (the dialog element itself)
    await user.click(trigger);
    const reopened = screen.getByRole("dialog", { name: "Issue detail with comments" });
    await user.click(reopened);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it("opens a video lightbox from 'Watch the demo' on the projects page", async () => {
    const user = userEvent.setup();
    mount("#/projects/software");

    const watchBtn = screen.getByRole("button", { name: /Watch the demo/i });
    await user.click(watchBtn);

    const dialog = screen.getByRole("dialog", { name: "Issue Tracker demo" });
    expect(dialog.open).toBe(true);
    const video = dialog.querySelector("video");
    expect(video.getAttribute("src")).toBe(`${BASE}media/issue-demo.mp4`);

    await user.click(within(dialog).getByRole("button", { name: "Close" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(watchBtn);
  });
});

describe("Clip video", () => {
  it("plays when on screen, pauses off screen, and stays paused after visitor pauses it", async () => {
    const user = userEvent.setup();
    mount("#/projects/software/issue-tracker");
    go("#/projects/personal/lelift");

    const video = document.querySelector(".clip video");
    expect(video.muted).toBe(true);
    expect(video.getAttribute("poster")).toBe(`${BASE}media/lelift-demo.webp`);

    act(() => show(video, true));
    expect(video.play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Pause demo" })).toBeTruthy();

    act(() => show(video, false));
    expect(video.pause).toHaveBeenCalledTimes(1);

    // Back on screen resumes automatically because visitor did not pause it
    act(() => show(video, true));
    expect(video.play).toHaveBeenCalledTimes(2);

    // Visitor pauses manually
    await user.click(screen.getByRole("button", { name: "Pause demo" }));
    expect(video.pause).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Play demo" })).toBeTruthy();

    // Leaving and re-entering the viewport must not restart it
    act(() => show(video, false));
    act(() => show(video, true));
    expect(video.play).toHaveBeenCalledTimes(2);

    // Visitor resumes manually
    await user.click(screen.getByRole("button", { name: "Play demo" }));
    expect(video.play).toHaveBeenCalledTimes(3);
  });

  it("never autoplays when reduced motion is preferred", () => {
    media.add("prefers-reduced-motion");
    mount("#/projects/personal/lelift");

    const video = document.querySelector(".clip video");
    act(() => show(video, true));
    expect(video.play).not.toHaveBeenCalled();
  });
});

describe("VEX seasons", () => {
  it("opens an older season's details and scrolls to it when its button is clicked", async () => {
    const user = userEvent.setup();
    mount("#/projects/robotics/vex");

    const oldest = vexSeasons[0];
    const seasonEl = document.getElementById(oldest.id);
    const details = seasonEl.querySelector("details");
    expect(details.open).toBe(false);

    const btn = screen.getByRole("button", { name: new RegExp(oldest.game) });
    await user.click(btn);
    expect(details.open).toBe(true);
    expect(seasonEl.scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "start" });

    // Reduced motion switches scroll behavior to auto
    media.add("prefers-reduced-motion");
    await user.click(btn);
    expect(seasonEl.scrollIntoView).toHaveBeenLastCalledWith({ behavior: "auto", block: "start" });
  });

  it("marks the season on screen, and the newest one again at the top of the page", () => {
    mount("#/projects/robotics/vex");
    const newestFirst = [...vexSeasons].reverse();
    const button = (s) => screen.getByRole("button", { name: new RegExp(s.game) });
    const place = (tops) =>
      newestFirst.forEach((s, i) => {
        document.getElementById(s.id).getBoundingClientRect = () => ({ top: tops[i] });
      });

    place([-2000, -900, 100, 1500, 2500]);
    fireEvent.scroll(window);
    expect(button(newestFirst[2]).getAttribute("aria-current")).toBe("true");
    expect(button(newestFirst[0]).getAttribute("aria-current")).toBe(null);

    place([900, 2000, 3000, 4000, 5000]);
    fireEvent.scroll(window);
    expect(button(newestFirst[0]).getAttribute("aria-current")).toBe("true");
  });

  it("puts the PID chart next to the text about it", () => {
    mount("#/projects/robotics/pid-sim-bot");
    const section = screen.getByRole("heading", { name: "Tuning" }).closest("section");
    expect(section.querySelector(".pid svg")).toBeTruthy();
  });
});

describe("Navigation, focus, and reveal", () => {
  it("adds is-solid to nav after scrolling past 30px", () => {
    mount("#/");
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav.classList.contains("is-solid")).toBe(false);

    Object.defineProperty(window, "scrollY", { configurable: true, value: 40 });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(nav.classList.contains("is-solid")).toBe(true);

    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(nav.classList.contains("is-solid")).toBe(false);
  });

  it("moves focus to main on skip link click and on page change, but not on first load", async () => {
    const user = userEvent.setup();
    mount("#/");

    const main = screen.getByRole("main");
    expect(document.activeElement).not.toBe(main);

    await user.click(screen.getByRole("button", { name: "Skip to content" }));
    expect(document.activeElement).toBe(main);

    document.body.focus();
    go("#/experience");
    expect(document.activeElement).toBe(screen.getByRole("main"));
  });

  it("adds is-in to data-reveal elements when shown", () => {
    mount("#/projects/software");
    const target = document.querySelector("[data-reveal]");
    expect(target.classList.contains("is-in")).toBe(false);

    act(() => show(target, true));
    expect(target.classList.contains("is-in")).toBe(true);
  });
});

describe("Side animations", () => {
  beforeEach(() => localStorage.clear());

  it("can be turned off from the footer, stay off on the next visit, and come back", async () => {
    const user = userEvent.setup();
    const first = mount("#/");
    expect(document.querySelector(".margins")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Turn side animations off" }));
    expect(document.querySelector(".margins")).toBe(null);

    first.unmount();
    window.location.hash = "#/experience";
    render(<App />);
    expect(document.querySelector(".margins")).toBe(null);
    await user.click(screen.getByRole("button", { name: "Turn side animations on" }));
    expect(document.querySelector(".margins")).toBeTruthy();
  });

  it("still works when the browser blocks storage", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    mount("#/");
    await userEvent.setup().click(screen.getByRole("button", { name: "Turn side animations off" }));
    expect(document.querySelector(".margins")).toBe(null);
  });
});
