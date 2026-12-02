import { InlineScript } from "@/components/ui/InlineScript";
import { SEASON_SCRIPT } from "@/lib/season";

/**
 * The head script from src/lib/season.ts, rendered in <head> on every page:
 * during the Christmas season it sets <html data-season="christmas"> before
 * the first paint. Nothing is rendered when the look is switched off.
 */
export default function SeasonHead() {
  if (!SEASON_SCRIPT) return null;
  return <InlineScript id="cs-season" html={SEASON_SCRIPT} />;
}
