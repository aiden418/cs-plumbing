/**
 * The Christmas look: a string of lights under the header on every page,
 * snow over the homepage photograph and a greeting right under it.
 *
 * It switches itself on and off by the calendar, on every page at once, with
 * no deploy: a small script in the page head reads the visitor's own date
 * (src/lib/season.ts) and the styles in src/app/styles/christmas.css only
 * apply while it says "Christmas". Change the dates and the words here.
 *
 * To look at it outside the season, add ?season=christmas to any address;
 * ?season=off shows the page without it.
 */
export const christmas = {
  /** `false` turns the whole look off, whatever the date. */
  on: true,
  /** The first and the last day it shows, every year, as [month, day]. */
  first: [12, 1],
  last: [1, 1],
  /**
   * The greeting under the homepage photograph. `hours` is the public hours
   * line from @/lib/business, so the greeting never states hours of its own.
   */
  greeting: {
    title: "Merry Christmas from our family to yours",
    body: (hours: string) =>
      `Thank you for trusting us with your home this year. Need a plumber over the holidays? ${hours}.`,
  },
} as const;
