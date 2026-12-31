import { describe, expect, it } from "vitest";
import { detectProjectType, findVagueWords } from "./index";

const words = (text: string) => findVagueWords(text, "request").map((q) => q.text);

describe("findVagueWords", () => {
  it("finds the listed words in any case, with exact positions", () => {
    const text = "A MODERN, simple site ASAP. Attractive, pretty and good.";
    const found = findVagueWords(text, "reply");
    expect(found.map((q) => q.text)).toEqual(["MODERN", "simple", "ASAP", "Attractive", "pretty", "good"]);
    for (const q of found) {
      expect(text.slice(q.start, q.end)).toBe(q.text);
      expect(q.source).toBe("reply");
    }
  });

  it("keeps positions right after emoji and accented letters", () => {
    const text = "🎂 Café İstanbul wants a modern look";
    const [q] = findVagueWords(text, "request");
    expect(text.slice(q.start, q.end)).toBe("modern");
  });

  it("matches whole words only", () => {
    expect(words("We modernise goodness and simplest things")).toEqual([]);
  });

  it("ignores greetings and everyday phrases", () => {
    expect(words("Good morning! Sounds good. I'm pretty sure.")).toEqual([]);
  });

  it("finds nothing in empty text", () => {
    expect(words("")).toEqual([]);
  });
});

describe("detectProjectType", () => {
  it.each([
    ["I run a bakery and want a modern website", "website"],
    ["We need a mobile app for our gym", "mobile-app"],
    ["Please design a logo for my cafe", "logo"],
    ["I want a website with our logo on top", "website"],
    ["Need a logo for my app", "logo"],
    ["Can you build a web app for bookings?", "website"],
    ["I want a website, not an app", "website"],
    ["Message me on WhatsApp, I am happy to talk", "other"],
    ["Please edit my wedding video", "other"],
    ["Do you make websites? I would like a logo", "other"],
    ["", "other"],
  ])("%s -> %s", (text, type) => {
    expect(detectProjectType(text)).toBe(type);
  });
});
