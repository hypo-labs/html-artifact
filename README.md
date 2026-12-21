# HTML Artifact

The [html-artifact skill](skills/html-artifact/SKILL.md) turns long-form documents, PRD and RFC maps, guides, and glossaries into standalone HTML pages. The pages work offline and include a table of contents, one paper-and-ink theme, and adjustable reading settings. A page ships in light and dark, or in one of the two.

## Install

Install the `html-artifact` skill with the [Skills CLI](https://skills.sh):

```bash
npx skills add getkoi/html-artifact --skill html-artifact
```

In a supported agent, provide your source material and ask it to create an offline reading page with the `html-artifact` skill.

## Generate a page from the command line

You can also run the generator from a local copy of the repository. It uses Node.js built-ins and needs no npm dependencies. Save this example as `content.json`:

```json
{
  "language": "en-US",
  "title": "Quick start",
  "typeAndDate": "Guide",
  "intro": "An example offline reading page.",
  "sectionsHtml": "<section><h2>Getting started</h2><p>Open this file in a browser.</p></section>",
  "sourcesHtml": "",
  "glossary": {}
}
```

From the repository root, run:

```bash
node skills/html-artifact/scripts/generate.cjs content.json page.html
```

The generator prints `warning:` lines for common mistakes, such as a section without an `h2`, a glossary term missing from the text, or a repeated ID. Add `--strict` to stop without writing the page. `sectionsHtml` and `sourcesHtml` also accept a list of lines, which keeps long JSON readable.

For complete content files, see the [examples](skills/html-artifact/examples): an RFC map in Portuguese with every layout block, and a searchable catalog in English.

Open `page.html` in a browser. Add `"colorMode": "light"` or `"colorMode": "dark"` to make the page in that mode alone: it then keeps the mode on every system and host, and its reading settings have no color mode picker. Leave the field out, or set it to `both`, for a page that follows the reader’s system and lets them choose.

Set `language` to `en-US` for US English or `pt-BR` for Brazilian Portuguese. If omitted, it defaults to `pt-BR`. This sets the page language and built-in interface labels; it does not translate your content.

In a text-only chat, supply the skill, [HTML template](skills/html-artifact/templates/artifact.html), source material, and the selected language’s writing guide and interface dictionary. Include only the layout guides needed for the page.

Content files use camelCase field names. Older files with uppercase names (`TITLE`, `SECTIONS_HTML`) or the original Portuguese ones (`TITULO`, `SECOES_HTML`) still work; when a file mixes them, the camelCase name wins.

## Check a page

The checks live in `scripts/check-page.js` ([how to run it by hand](skills/html-artifact/references/browser-check.md)), a plain script that runs inside the page in any browser. They cover the contents list, text contrast against the surface behind it in each color mode the page ships, the glossary card, the built-in search and its filters, remote resources, and the layout at 375 px with large text. Paste the file into a browser's console or an agent's browser tool; it returns a report with one `PASS` or `FAIL` line per check. Some tools only run scripts on pages served over http, so serve a local folder with `python3 -m http.server` if needed.

`scripts/check.cjs` runs the same checks through Playwright, and adds a blocked network, script errors, a 375 px viewport, and screenshots. It checks a one-mode page on a system that prefers the other mode. It needs the Playwright package, and when it is missing the script prints how to install it. For the browser, it uses one already on the system, trying Chrome, Edge, Brave, Vivaldi, Chromium, and Arc, in that order, and prints which one it used. Only when none is installed does it ask for Playwright’s own Chromium. Set `CHECK_BROWSER` to a channel (`chrome`, `msedge`) or to the path of any Chromium-based browser to choose one. Safari and the system Firefox cannot be used: Playwright drives only its own builds of those.

```bash
node skills/html-artifact/scripts/check.cjs page.html --screenshots shots
```

## Languages

The [shared references](skills/html-artifact/references) cover layout and authoring in English. The [writing guides](skills/html-artifact/references/writing) cover editorial choices for each language. The [dictionaries](skills/html-artifact/locales) hold interface text. Only the selected labels appear in the generated HTML.

To add a language, add its writing guide and dictionary, register the dictionary in the generator, and link both from the skill. Check word matching, typography, and reading direction in that language. Keep field names, element IDs, and stored setting values stable.

## Reading controls

The marks in the upper left open a table of contents built from headings `h2` through `h6`. Subtopics are indented. Open it with a mouse, touch, or keyboard. It stays open when you choose a topic. Reading settings in the lower right control the color mode (on pages that ship both), fonts, text size, and column width. Every setting works with scripts blocked, because the style rules read the chosen radio buttons with `:has()`. The browser remembers preferences for each page when local storage is available, and the same page open in another tab follows a change.

## Edit the layout

Find these style blocks by ID in the [template](skills/html-artifact/templates/artifact.html):

- `theme` defines the one theme as light and dark pairs of grays, after the [Koi design system](https://github.com/getkoi/koi/blob/main/site/DESIGN.md): paper and ink with no hue, square surfaces, 1px rules, and no shadows or glass. Each tone has `-fill` and `-stroke` for chart marks, `-surface` for backgrounds that hold text, and `-text` for tone-colored text. The font stacks name Work Sans, Spectral, and Source Code Pro first and fall back to system fonts, since the page loads nothing.
- `color-modes` follows the reader’s choice, the host’s `data-theme`, or the system preference, in that order. A host such as the claude.ai viewer owns `data-theme` on the root and may pin `color-scheme` there, so every rule restates the mode on `body`. `data-color-modes` on the root holds `light dark`, `light`, or `dark`; a one-mode page keeps its mode ahead of the host and the system. The generator drops the picker between the `color-mode-picker` comments for a one-mode page.
- `typography` sets the type scale in `rem`. Article sizes follow `--font-size-body`. The main heading and table of contents use fluid sizes.
- `reading-settings` holds the font stacks and maps each radio button in the settings panel to a custom property.
- `reading-components` styles the article, diagrams, tables, search, and glossary cards.
- `navigation-settings` styles the settings panel and the contents list. Pointer entry and exit thresholds live in `document-navigation`.
- `forced-colors-and-print` gives filled states a system color in forced colors, and sets the page for paper.

The scripts are `reading-preferences` (saves and restores the settings, and runs before the article is parsed so the page opens as the reader left it), the glossary, `document-navigation`, `document-search`, and `scroll-regions` (a figure, table, or formula that scrolls sideways takes keyboard focus and is named after its caption).

### Contents and reading surfaces

The contents list uses the system font selected under Captions and details. Styles and scripts travel with the HTML. The `--rail-top` token anchors the marks and the open panel at the same height. The `--font-size-toc` token scales from `0.9rem` to `1rem`. The panel is as wide as its longest label, up to `24rem`; longer labels wrap.

The open panel is still: a mono label with a position counter such as `04 / 08`, then one row per heading along a hairline spine. One ink marker rides the spine to the current topic, which also takes ink and weight; the row under the pointer takes a wash. Closed, the list is a column of hairline ticks, shorter for subtopics and longer and in ink for the current topic.

Settings, contents, and glossary cards are flat: the page background, a hairline, and no blur or shadow. When the reader asks for more contrast, the hairlines and the secondary text darken to ink.

## Test template changes

Run from the repository root. The skill itself needs no npm packages. Only the browser tests and `check.cjs` use Playwright, pinned in `package.json` so the package and its browser build match.

```bash
npm install
```

```bash
npm test
```

With Google Chrome installed, run the browser tests on it and skip the Chromium download:

```bash
PLAYWRIGHT_CHANNEL=chrome npm run test:browser
```

Otherwise, download the matching Chromium once (about 150 MB), then run them:

```bash
npx playwright install chromium
```

```bash
npm run test:browser
```

`test:browser` covers appearance, the contents list, the color mode picker and one-mode pages inside a host, and `check.cjs` on every bundled example.

Check previews, all four font settings, text sizes, and saved preferences after reloading. Test light and dark modes on a wide screen and at 500 px. Check that figures and tables use the same colors for the same categories.

Navigate the contents and glossary with a mouse, keyboard, and touch. Follow adjacent subtopics. Check reduced-motion highlighting and dismiss a glossary card with Escape, focus loss, and an outside tap. For pages with a search bar, run the [search checks](skills/html-artifact/references/search.md) at the end of that guide.
