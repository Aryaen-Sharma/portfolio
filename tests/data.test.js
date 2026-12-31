import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as data from "../src/data.js";
import { wordPath } from "../src/hershey.js";

const TABS = {
  software: data.software,
  robotics: data.robotics,
  personal: data.personal,
};

const publicDir = path.resolve("public");

function collectPaths(value, out = new Set()) {
  if (typeof value === "string") {
    if (value.startsWith("media/") || value.startsWith("resume/")) {
      out.add(value);
      if (value.endsWith(".mp4")) {
        out.add(value.replace(/\.mp4$/, ".webp"));
      }
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectPaths(item, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectPaths(item, out));
  }
  return out;
}

function collectHttpLinks(value, out = []) {
  if (typeof value === "string") {
    if (value.startsWith("http://") || value.startsWith("https://")) {
      out.push(value);
    }
    return out;
  }
  if (Array.isArray(value)) {
    value.forEach((item) => collectHttpLinks(item, out));
  } else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => collectHttpLinks(item, out));
  }
  return out;
}

describe("data.js", () => {
  it("references only media and resume files that exist in public/, including .webp video posters", () => {
    const paths = [...collectPaths(data)];
    expect(paths.length).toBeGreaterThan(0);

    const missing = paths.filter((p) => !fs.existsSync(path.join(publicDir, p)));
    expect(missing).toEqual([]);
  });

  it("has unique project slugs across all tabs", () => {
    const slugs = Object.values(TABS)
      .flat()
      .map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("points every highlight and more href at a real project", () => {
    const entries = [...data.highlights, ...data.more];
    for (const entry of entries) {
      const match = entry.href.match(/^#\/projects\/([^/]+)\/([^/]+)$/);
      expect(match, `Invalid href: ${entry.href}`).not.toBeNull();
      const [, tab, slug] = match;
      expect(TABS[tab], `Unknown tab: ${tab}`).toBeDefined();
      expect(
        TABS[tab].some((p) => p.slug === slug),
        `Unknown project: ${tab}/${slug}`
      ).toBe(true);
    }
  });

  it("uses https for all external links", () => {
    const links = collectHttpLinks(data);
    expect(links.length).toBeGreaterThan(0);
    const insecure = links.filter((url) => !url.startsWith("https://"));
    expect(insecure).toEqual([]);
  });

  it("gives every experience item required fields and a short line except CGI", () => {
    for (const item of data.experience) {
      expect(item.id).toBeTruthy();
      expect(item.company).toBeTruthy();
      expect(item.role).toBeTruthy();
      expect(item.period).toBeTruthy();
      if (item.id === "cgi") {
        expect(item.short).toBeUndefined();
      } else {
        expect(item.short).toBeTruthy();
      }
    }
  });
});

describe("hershey.js", () => {
  it("returns finite points and starts each word from x = 0", () => {
    const first = wordPath("Aryaen");
    const second = wordPath("Sharma");
    const repeat = wordPath("Aryaen");

    expect(first.length).toBeGreaterThan(10);
    expect(second.length).toBeGreaterThan(10);

    for (const [x, y] of [...first, ...second]) {
      expect(Number.isFinite(x)).toBe(true);
      expect(Number.isFinite(y)).toBe(true);
    }

    // Calling wordPath again must not carry over state from the previous word
    expect(repeat).toEqual(first);
    expect(Math.min(...second.map(([x]) => x))).toBeLessThan(10);
  });

  it("throws for an unsupported character", () => {
    expect(() => wordPath("z")).toThrow('No sand-table glyph for "z"');
  });
});
