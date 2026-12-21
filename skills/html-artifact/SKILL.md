---
name: "html-artifact"
description: 'Reading page: one offline HTML file for long-form material read in order (guide, report, PRD or RFC map) or looked up (glossary, searchable catalog). Use when the user wants long text turned into a page to read or share.'
---

# Reading pages

## 1. Choose the language

Use the language the user names. If they name none, use the language they wrote the request in, whatever the language of the sources. Set `language` to `pt-BR` or `en-US`, and read only its writing guide: [pt-BR](references/writing/pt-BR.md) or [en-US](references/writing/en-US.md). Write the article, glossary, captions, accessible names, and search placeholder in that language. The generator supplies the interface labels.

## 2. Start from an example

Copy the structure of the closest example, and fill its fields as the [content file](#content-file) section describes:

- [guide.pt-BR.json](examples/guide.pt-BR.json): an RFC map with a callout, flow diagram, table with tags, bar chart, formula, code block, toggle checklist, cards, and glossary.
- [catalog.en-US.json](examples/catalog.en-US.json): a catalog of 23 entries with the built-in search and a category filter.

## 3. Write the sections

Every number, date, name, and claim traces to the supplied sources. Order the material by the reading flow in the language’s writing guide.

The page is paper and ink: grays, square surfaces, 1px rules, serif text under sans headings. Style custom parts with the template’s classes and the [palette](references/palette.md) tokens alone, so they match in every color mode.

Wrap each main topic in `<section>` and open it with an `<h2>`. Use `strong` for emphasis, `figcaption` for captions, `class="detail"` for supporting text, and `.key` for a section’s one main point, at most one per section. The page stands alone: keep web links, and turn repository-relative links and local file paths into plain text or `code`. When updating a page, keep its section IDs, so old links still work.

Read each guide the page calls for:

- [diagrams](references/diagrams.md): a flow, a comparison, or layers drawn as a figure.
- [charts](references/charts.md): numbers compared as bars or lines.
- [tables and cards](references/tables-and-cards.md): tabular data, or parallel items such as documents or teams.
- [formulas](references/formulas.md): math, inline or displayed.
- [code](references/code.md): a code block.
- [toggles](references/toggles.md): a yes-or-no checklist the reader fills in.
- [search](references/search.md): a reference page of about 20 entries or more.

Done when every part of the sources has a section or was left out on purpose, and the page meets the “Done when” line of the writing guide.

## 4. Generate

```bash
node <skill-directory>/scripts/generate.cjs content.json page.html
```

Run it until it prints no `warning:` lines. Save the page with a short descriptive name, such as `rfc-session-cache.html`, in the user’s working folder, with its content file beside it. Without Node, follow [text-only chats](references/text-only.md).

## 5. Check

```bash
node <skill-directory>/scripts/check.cjs page.html --screenshots <dir>
```

Run it until every line is `PASS`. It saves one screenshot per color mode the page ships, plus a narrow one. In each, every figure is legible and labels stay apart. Then compare the page against the sources, item by item, until every number, date, name, and link matches.

If it reports Playwright missing, ask the user before installing what it names. When they decline, or without Node, follow the [browser check](references/browser-check.md).

## 6. Deliver

Publish the checked page if the session can publish HTML artifacts; otherwise give the user its path. Name any check that did not run.

## Content file

| Field | Content |
| --- | --- |
| `language` | `pt-BR` or `en-US`. |
| `title`, `typeAndDate`, `intro` | Plain text. The generator escapes it. |
| `introHtml` | Optional. Replaces `intro` when the opening needs markup, such as one `<strong>` sentence. |
| `sectionsHtml`, `sourcesHtml` | HTML as one string, or a list of lines joined with line breaks. Escape source text inside it. |
| `glossary` | See [Glossary](#glossary). |
| `colorMode` | Optional. See [Color mode](#color-mode). |

### Glossary

Give every abbreviation and technical term a reader may not know an entry: `{ "term": { "x": "full name", "d": "definition in context", "s": "source" } }`. The key is the term exactly as the article spells it. Abbreviations in capitals are marked at every use; other terms once per section. Use `{}` when no term needs one.

When the sources use a term without defining it, the entry may define it from general knowledge, and `s` then says so. On a page that is itself a glossary, the cards are the entries, and `glossary` holds only other terms.

### Color mode

A page ships both color modes by default: it follows the reader’s system, and the reading settings carry a picker. Set `colorMode` to `light` or `dark` to make the page in that mode alone. It then holds that mode on every system and host, and has no picker.

Make a one-mode page when the user asks for one, or when the page carries figures drawn for a single background, such as screenshots or brand artwork.
