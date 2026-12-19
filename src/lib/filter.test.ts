import { describe, expect, it } from "vitest";
import type { RssFeedItem } from "../types.ts";
import { compileFilter, filterItems } from "./filter.ts";

const item = (title: string, description = ""): RssFeedItem => ({
  title,
  description,
});

const items: RssFeedItem[] = [
  item("EWR (Newark) on 2026-12-18", "Description mentions Frankfurt"),
  item("Incident with Copilot", "This is an Actions incident"),
  item("Increased HTTP Response Times", "Some regions affected"),
  item("Network issue in São Paulo", "Traffic re-routed"),
];

describe("compileFilter", () => {
  it("returns undefined when both patterns are empty", () => {
    expect(compileFilter("", "")).toBeUndefined();
  });

  it("compiles include and exclude patterns case-insensitively", () => {
    const filter = compileFilter("ewr", "COPILOT");
    expect(filter?.include?.test("EWR (Newark)")).toBe(true);
    expect(filter?.exclude?.test("incident with copilot")).toBe(true);
  });

  it("throws on an invalid regular expression", () => {
    expect(() => compileFilter("(", "")).toThrowError();
  });
});

describe("filterItems", () => {
  it("returns all items when no filter is given", () => {
    expect(filterItems(items, undefined)).toEqual(items);
  });

  it("keeps only items whose title matches the include regex", () => {
    const filtered = filterItems(items, compileFilter("EWR|HTTP", ""));
    expect(filtered.map((entry) => entry.title)).toEqual([
      "EWR (Newark) on 2026-12-18",
      "Increased HTTP Response Times",
    ]);
  });

  it("drops items whose title matches the exclude regex", () => {
    const filtered = filterItems(items, compileFilter("", "Copilot|São Paulo"));
    expect(filtered.map((entry) => entry.title)).toEqual([
      "EWR (Newark) on 2026-12-18",
      "Increased HTTP Response Times",
    ]);
  });

  it("applies both regexes and lets exclude win", () => {
    const filtered = filterItems(
      items,
      compileFilter("EWR|Copilot|HTTP", "Copilot")
    );
    expect(filtered.map((entry) => entry.title)).toEqual([
      "EWR (Newark) on 2026-12-18",
      "Increased HTTP Response Times",
    ]);
  });

  it("matches titles only, not descriptions", () => {
    const filtered = filterItems(items, compileFilter("", "Frankfurt|Actions"));
    expect(filtered).toHaveLength(items.length);
  });
});
