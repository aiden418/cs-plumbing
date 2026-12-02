/**
 * The Christmas switch (src/lib/season.ts): the date rule in TypeScript, the
 * head script run in node:vm against a fake window, document and clock, and
 * the promise of src/app/styles/christmas.css that nothing shows out of
 * season.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { SEASON_SCRIPT, inSeason, nearSeason, seasonScript, type SeasonWindow } from "../src/lib/season";
import { christmas } from "../src/content/christmas";

const DECEMBER: SeasonWindow = { on: true, first: [12, 1], last: [1, 1] };
const day = (year: number, month: number, date: number, hour = 12, minute = 0) =>
  new Date(year, month - 1, date, hour, minute);

/** Runs a head script at `now` on a page with the given query string; returns <html data-season>. */
function run(script: string, now: Date, search = "", brokenWindow = false): string | null {
  const attributes: Record<string, string> = {};
  class FixedDate extends Date {
    constructor() {
      super(now.getTime());
    }
  }
  const context = vm.createContext({
    window: brokenWindow ? {} : { location: { search } },
    document: {
      documentElement: {
        setAttribute: (name: string, value: string) => {
          attributes[name] = value;
        },
      },
    },
    Date: FixedDate,
  });
  vm.runInContext(script, context);
  return attributes["data-season"] ?? null;
}

test("the season runs December 1 through January 1, first and last day included", () => {
  assert.equal(inSeason(day(2026, 11, 30, 23, 59), DECEMBER), false, "November 30, a minute before midnight");
  assert.equal(inSeason(day(2026, 12, 1, 0, 0), DECEMBER), true, "December 1, midnight");
  assert.equal(inSeason(day(2026, 12, 25), DECEMBER), true, "Christmas Day");
  assert.equal(inSeason(day(2026, 12, 31, 23, 59), DECEMBER), true, "New Year's Eve");
  assert.equal(inSeason(day(2027, 1, 1, 23, 59), DECEMBER), true, "New Year's Day, a minute before midnight");
  assert.equal(inSeason(day(2027, 1, 2, 0, 0), DECEMBER), false, "January 2, midnight");
  assert.equal(inSeason(day(2027, 7, 4), DECEMBER), false, "July");
});

test("the published settings are a real window and the script is built from them", () => {
  for (const [month, date] of [christmas.first, christmas.last]) {
    assert.ok(Number.isInteger(month) && month >= 1 && month <= 12, `month ${month}`);
    assert.ok(Number.isInteger(date) && date >= 1 && date <= 31, `day ${date}`);
  }
  assert.equal(SEASON_SCRIPT, seasonScript(christmas));
  assert.ok(christmas.greeting.title.length > 0);
  assert.match(christmas.greeting.body("Open all day"), /Open all day/, "the greeting prints the hours it is given");
});

test("the head script and inSeason() agree on every day of the year", () => {
  const script = seasonScript(DECEMBER);
  // 2028 is a leap year: February 29 is checked too.
  for (let d = day(2028, 1, 1); d.getFullYear() === 2028; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 12)) {
    const expected = inSeason(d, DECEMBER) ? "christmas" : null;
    assert.equal(run(script, d), expected, d.toDateString());
  }
});

test("a window inside one year works the same way", () => {
  const advent: SeasonWindow = { on: true, first: [12, 1], last: [12, 26] };
  const script = seasonScript(advent);
  for (const d of [day(2026, 11, 30), day(2026, 12, 1), day(2026, 12, 26), day(2026, 12, 27), day(2027, 1, 1)]) {
    assert.equal(run(script, d), inSeason(d, advent) ? "christmas" : null, d.toDateString());
  }
  assert.equal(inSeason(day(2026, 12, 27), advent), false);
  assert.equal(inSeason(day(2027, 1, 1), advent), false);
});

test("?season=christmas and ?season=off override the calendar; nothing else does", () => {
  const script = seasonScript(DECEMBER);
  const july = day(2027, 7, 4);
  const december = day(2026, 12, 10);
  assert.equal(run(script, july, "?season=christmas"), "christmas");
  assert.equal(run(script, july, "?utm_source=google&season=christmas"), "christmas");
  assert.equal(run(script, december, "?season=off"), null);
  assert.equal(run(script, december, "?season=off&x=1"), null);
  // not the parameter, or not one of its two values: the calendar decides
  assert.equal(run(script, july, "?preseason=christmas"), null);
  assert.equal(run(script, july, "?season=christmas-eve"), null);
  assert.equal(run(script, december, "?season=offline"), "christmas");
  assert.equal(run(script, december, "?season="), "christmas");
});

test("switched off: no script at all, and no day is in season", () => {
  const off: SeasonWindow = { ...DECEMBER, on: false };
  assert.equal(seasonScript(off), "");
  assert.equal(inSeason(day(2026, 12, 25), off), false);
  assert.equal(nearSeason(day(2026, 12, 25), off), false);
});

test("the script never throws, and is plain ES5", () => {
  const script = seasonScript(DECEMBER);
  assert.doesNotThrow(() => run(script, day(2026, 12, 10), "", true));
  assert.equal(run(script, day(2026, 12, 10), "", true), null, "no location: nothing is set");
  assert.doesNotMatch(script, /=>|`|\b(?:let|const)\b/);
});

test("the server keeps the greeting in the homepage HTML from two days before to two days after", () => {
  assert.equal(nearSeason(day(2026, 11, 28), DECEMBER), false);
  assert.equal(nearSeason(day(2026, 11, 29), DECEMBER), true);
  assert.equal(nearSeason(day(2026, 12, 15), DECEMBER), true);
  assert.equal(nearSeason(day(2027, 1, 3), DECEMBER), true);
  assert.equal(nearSeason(day(2027, 1, 4), DECEMBER), false);
  assert.equal(nearSeason(day(2027, 6, 1), DECEMBER), false);
});

test("christmas.css: nothing shows unless html[data-season=\"christmas\"] is set", () => {
  const css = readFileSync(new URL("../src/app/styles/christmas.css", import.meta.url), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, "");
  const rules = [...css.matchAll(/(?:^|[{}])\s*([^{}@]+?)\s*\{([^{}]*)\}/g)].map((m) => ({
    selectors: m[1].split(",").map((s) => s.trim()),
    body: m[2],
  }));
  assert.ok(rules.length >= 10, `read the rules of christmas.css (${rules.length})`);
  let hiddenByDefault = false;
  for (const rule of rules) {
    for (const selector of rule.selectors) {
      if (selector.startsWith('html[data-season="christmas"] ')) continue;
      // The greeting's own parts may be styled freely: they sit inside .xmas-band, which is hidden.
      assert.match(selector, /^\.xmas-band(?:-[a-z]+)?$/, `"${selector}" applies all year`);
      if (selector === ".xmas-band") {
        assert.match(rule.body, /display:\s*none/, ".xmas-band is hidden until the season is confirmed");
        hiddenByDefault = true;
      }
    }
  }
  assert.ok(hiddenByDefault, "a plain .xmas-band rule hides the greeting");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, "reduced motion is handled");
  assert.match(css, /@media print/, "nothing prints");
});
