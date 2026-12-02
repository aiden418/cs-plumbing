/**
 * When the Christmas look (src/content/christmas.ts) is on.
 *
 * Most pages are built once and served as they are, so the server cannot
 * decide this: a page built in December would still be dressed for Christmas
 * in March. The decision is made in the browser instead, from the visitor's
 * own calendar, by SEASON_SCRIPT: a tiny head script (rendered on every page
 * by components/layout/SeasonHead) that sets <html data-season="christmas">
 * before the first paint. Every Christmas style hangs on that attribute.
 *
 * The script is a plain ES5 string (no build step touches it) and is
 * unit-tested in node:vm by tests/season.test.ts, next to inSeason(), the
 * same rule written in TypeScript.
 *
 * Kept small: client code may import it. It reads only the settings file.
 */
import { christmas } from "@/content/christmas";

export type MonthDay = readonly [month: number, day: number];

export interface SeasonWindow {
  on: boolean;
  first: MonthDay;
  last: MonthDay;
}

/** A day of the year as one number that sorts by date: December 1 is 1201. */
const dayKey = ([month, day]: MonthDay) => month * 100 + day;

/**
 * Whether the calendar day of `date` (its local month and day) is inside the
 * window, first and last day included. A window may run over New Year.
 */
export function inSeason(date: Date, window: SeasonWindow = christmas): boolean {
  if (!window.on) return false;
  const day = dayKey([date.getMonth() + 1, date.getDate()]);
  const first = dayKey(window.first);
  const last = dayKey(window.last);
  return first <= last ? day >= first && day <= last : day >= first || day <= last;
}

/**
 * For the server: whether the season is on, or within `days` of it. The
 * server's clock is UTC and the homepage is rebuilt once a day, so it only
 * decides whether the greeting is in the HTML at all; the head script then
 * shows or hides it by the visitor's date.
 */
export function nearSeason(now: Date = new Date(), window: SeasonWindow = christmas, days = 2): boolean {
  for (let offset = -days; offset <= days; offset++) {
    const day = new Date(now);
    day.setDate(day.getDate() + offset);
    if (inSeason(day, window)) return true;
  }
  return false;
}

/**
 * The head script for a window, or "" when the look is switched off.
 * ?season=christmas and ?season=off override the calendar, for a look at
 * either state on any day.
 */
export function seasonScript(window: SeasonWindow = christmas): string {
  if (!window.on) return "";
  const first = dayKey(window.first);
  const last = dayKey(window.last);
  const inWindow = first <= last ? `k>=${first}&&k<=${last}` : `k>=${first}||k<=${last}`;
  return (
    "(function(w,d){try{" +
    "var m=/[?&]season=(christmas|off)(?:&|$)/.exec(w.location.search),t=new Date()," +
    "k=(t.getMonth()+1)*100+t.getDate();" +
    `if(m?m[1]==="christmas":(${inWindow}))` +
    'd.documentElement.setAttribute("data-season","christmas")' +
    "}catch(e){}})(window,document);"
  );
}

/** The head script, as rendered by SeasonHead on every page. */
export const SEASON_SCRIPT = seasonScript();
