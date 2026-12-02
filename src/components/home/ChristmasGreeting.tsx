import Container from "@/components/ui/Container";
import { TreePine } from "@/components/ui/icons";
import { BUSINESS } from "@/lib/business";
import { nearSeason } from "@/lib/season";
import { christmas } from "@/content/christmas";

/**
 * The Christmas greeting: one evergreen band right under the homepage
 * photograph. Words: src/content/christmas.ts.
 *
 * Two switches. The server leaves it out of the HTML unless the season is on
 * or about to be (the homepage is rebuilt daily), so the words are not in the
 * page for the rest of the year. In the browser it stays hidden until the
 * head script has set html[data-season="christmas"] (christmas.css), which
 * follows the visitor's own date.
 */
export default function ChristmasGreeting() {
  if (!nearSeason()) return null;
  const { title, body } = christmas.greeting;
  return (
    <div className="xmas-band">
      <Container className="xmas-band-row">
        <p className="xmas-band-title">
          <TreePine className="xmas-band-icon size-6" />
          {title}
        </p>
        <p className="xmas-band-body">{body(BUSINESS.hours.open)}</p>
      </Container>
    </div>
  );
}
