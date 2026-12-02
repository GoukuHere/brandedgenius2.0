import { NAV as NAV_EN } from "@/content/en/site";
import { KW_FORMATS } from "@/content/pages/ki-workshop";
import { UU_EXPERTISE, UU_PROCESS } from "@/content/pages/uber-uns";
import { UC_ITEMS, UC_PROJECTS } from "@/content/pages/use-cases";
import { NAV } from "@/content/site";
import { BLOG, LEGAL, LISTS, WIKI } from "@/content/wp";
import { PAGES, type PageKey } from "@/i18n/config";
import { absolute, SITE_NAME, SITE_URL, slashed } from "@/lib/seo";

/*
  /llms.txt (2026-12-03): a short guide to the site for AI assistants and agents, in the format of llmstxt.org: the
  name, a summary, the key facts and the main pages with one line each. It lets no crawler in or out (robots.txt does
  that) and changes nothing on the pages.

  Every fact is the client's own, from his pages (Über uns, Leistungen, Use Cases, KI-Workshop, Kontakt) and the
  Impressum; no results or figures from the pages are repeated here. The addresses and names come from the navigation,
  the lists and counts from the content, so the file follows the site. German first, like the site, with the English
  pages under their own heading. Prerendered at build time (it reads no request data). The header keeps the file
  itself out of search results: it is for the tools that fetch it, and people should find the pages.
*/

const list = (items: readonly string[]) => items.join(", ");

/** One line of a list of links, as llmstxt.org describes it: "- [name](url): notes". */
const link = (name: string, url: string, note?: string) => `- [${name}](${url})${note ? `: ${note}` : ""}`;

/** What each of the six pages holds, in a line, from the page itself. */
const NOTES: Record<PageKey, string> = {
  home: "Überblick über das Angebot, Anwendungsbeispiele, den Ablauf einer Zusammenarbeit und das Workshop-Angebot",
  leistungen:
    "KI-Agenten und Workflows, Chatbots für WhatsApp und Telegram, KI-Callbots für eingehende und ausgehende Anrufe sowie die Automatisierung von Marketing und Vertrieb, angebunden an bestehende Systeme wie CRM, E-Mail, Kalender und Datenbanken",
  useCases: `${UC_ITEMS.length} Kundenprojekte als Case Studies, jeweils mit Ausgangssituation und Lösungsansatz. Themen: ${list(
    UC_PROJECTS.filters.filter((filter) => filter.id !== "all").map((filter) => filter.label)
  )}`,
  kiWorkshop:
    "KI-Workshops für Unternehmen mit Roman Tränkle als Trainer: Themen, Zielgruppen im Unternehmen, Formate, Ablauf und häufige Fragen. Preise auf Anfrage, je nach Dauer, Teilnehmerzahl und Format",
  uberUns: `Mission, Gründer und Leistungsbereiche sowie das Vorgehen in ${UU_PROCESS.steps.length} Schritten: ${list(
    UU_PROCESS.steps.map((step) => step.title)
  )}`,
  kontakt: "Kontaktformular für Projektanfragen und die Buchung eines Erstgesprächs",
};

const pages = (Object.keys(PAGES) as PageKey[]).map((key) => {
  const de = slashed(PAGES[key].de);
  const en = slashed(PAGES[key].en);
  return {
    key,
    de: { href: de, name: NAV.find((item) => item.href === de)?.label ?? key },
    en: { href: en, name: NAV_EN.find((item) => item.href === en)?.label ?? key },
  };
});

const LLMS_TXT = [
  `# ${SITE_NAME}`,
  "> Branded Genius ist eine deutsche Agentur für KI, Automatisierung und digitales Wachstum mit Sitz in Pforzheim. Sie entwickelt KI-Agenten, Chatbots, KI-Callbots und automatisierte Workflows für Marketing, Vertrieb, Kundenservice und interne Prozesse und bietet KI-Workshops für Unternehmen an.",
  [
    "- Gründer und KI-Trainer: Roman Tränkle",
    "- Standort: Pforzheim, Deutschland",
    `- Kontakt: Kontaktformular auf ${absolute(PAGES.kontakt.de)} oder E-Mail an info@brandedgenius.de. Das Erstgespräch ist kostenlos.`,
    `- Leistungsbereiche: ${list(UU_EXPERTISE.areas.map((area) => area.title))}`,
    `- Workshop-Formate: ${list(KW_FORMATS.items.map((format) => format.title))}`,
    "- Sprachen: Die Website ist auf Deutsch, ihre Hauptseiten gibt es auch auf Englisch. Blog, KI-Wikipedia und Rechtstexte sind nur auf Deutsch.",
  ].join("\n"),
  ["## Seiten", "", ...pages.map((page) => link(page.de.name, absolute(page.de.href), NOTES[page.key]))].join("\n"),
  ["## English", "", ...pages.map((page) => link(page.en.name, absolute(page.en.href), `English version of ${page.de.name}`))].join("\n"),
  [
    "## Wissen",
    "",
    link("Blog", absolute(LISTS.blog.path), `${BLOG.length} Artikel. ${LISTS.blog.description.trim()}`),
    link("KI-Wikipedia", absolute(LISTS.wikipedia.path), `${WIKI.length} Einträge zu Begriffen der KI. ${LISTS.wikipedia.description.trim()}`),
  ].join("\n"),
  [
    "## Optional",
    "",
    link("Impressum", absolute(LEGAL.impressum.path)),
    link("Datenschutzerklärung", absolute(LEGAL.datenschutzerklarung.path)),
    link("AGB", absolute(LEGAL.agb.path)),
    link("Sitemap", `${SITE_URL}/sitemap.xml`, "alle Adressen der Website"),
  ].join("\n"),
].join("\n\n") + "\n";

export async function GET() {
  return new Response(LLMS_TXT, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
