# 🛠️ Maker Tools

A curated list of useful tools for makerspaces, workshops and education.

**Live site:** https://opensenselab.github.io/tools/

The site is a small [Jekyll](https://jekyllrb.com) page hosted on GitHub Pages.
There is no database and no build pipeline to maintain: **every tool is one
Markdown file** in [`_tools/`](_tools).

---

## ➕ Add a tool

1. **Copy the template** [`_templates/tool.md`](_templates/tool.md) to
   `_tools/<tool-name>.md` (lowercase, dashes – e.g. `_tools/fritzing.md`).
   The file name becomes the URL: `/tool/fritzing/`.
2. **Fill in the front matter.** Only `title`, `link`, `category` and
   `description` are required; leave out anything you don't know.

   ```yaml
   ---
   title: Fritzing
   link: https://fritzing.org
   category: electronics          # see _data/categories.yml
   description:
     en: Draw breadboard layouts, schematics and PCBs – great for documenting student projects.
     de: Steckbrett-Aufbauten, Schaltpläne und Platinen zeichnen – ideal zur Projektdokumentation.
   provider: Friends-of-Fritzing Foundation
   provider_url: https://fritzing.org/about
   screenshot: /assets/screenshots/fritzing.png
   tags: [Breadboard, PCB, Documentation]
   pricing: Paid                  # Free · Freemium · Paid · Free for education
   open_source: true
   platforms: [Windows, macOS, Linux]
   languages: [EN, DE]
   account: Not required
   audience: Age 12+
   ---

   Optional Markdown below the front matter shows up as "Notes & tips"
   on the tool's detail page (or use a `notes:` field with `en`/`de`, see
   the template).
   ```

3. **Add a screenshot** (16:10, ideally 1280×800) to
   `assets/screenshots/<tool-name>.png` – or let the script take one:

   ```bash
   node scripts/screenshot.mjs fritzing      # uses the `link:` from the file
   node scripts/screenshot.mjs --all         # all tools that have no screenshot yet
   ```

   The script needs Node 22+ and Google Chrome, no `npm install`. It removes
   cookie banners and pop-ups automatically, but always check the image.
   Without a `screenshot:` field the card shows a placeholder with the openSenseLab leaf.

4. Commit and push – GitHub Pages rebuilds the site within a minute.

You can do all of this in the GitHub web editor too: open `_tools/`,
click **Add file → Create new file**, paste the template, and upload the
screenshot to `assets/screenshots/`.

Not comfortable with Git? [Suggest a tool via an issue](../../issues/new?template=suggest-tool.yml).

## 🌍 Languages (i18n)

The site is bilingual (English / German). Visitors switch with the **EN | DE**
button in the header; the choice is remembered, and the browser language is
used on the first visit. Links can force a language: `…/tools/?lang=de`.

- **Tool texts:** `description` and `notes` can be plain text (shown in every
  language) or one entry per language:

  ```yaml
  description:
    en: Online simulator for Arduino and ESP32.
    de: Online-Simulator für Arduino und ESP32.
  ```

  A missing language falls back to English.
- **Field values** such as `Free`, `Required`, `Age 10+` or tags are written
  in English and translated automatically through the `values` list in
  [`_data/i18n.yml`](_data/i18n.yml). Add new terms there.
- **Page texts** (headings, buttons, footer) are in `ui` in the same file.
- **Category labels** have `en`/`de` entries in
  [`_data/categories.yml`](_data/categories.yml).
- **Add a language:** add it under `languages` in `_data/i18n.yml` and add the
  new key next to the existing `en`/`de` entries. The first language listed is
  the default.

All languages are rendered into the same page and the switch only shows or
hides them, so this works on GitHub Pages without any plugin.

## 🏷️ Categories

Categories (translated labels) live in [`_data/categories.yml`](_data/categories.yml).
Add a new entry there and use its `id` in a tool's `category:` field. Empty
categories are hidden automatically.

## 🎨 Customizing

| What                    | Where                                   |
| ----------------------- | --------------------------------------- |
| Title, tagline, URLs    | [`_config.yml`](_config.yml)            |
| Colors, fonts, layout   | [`assets/css/main.css`](assets/css/main.css) (variables at the top) |
| Card markup             | [`_includes/tool-card.html`](_includes/tool-card.html) |
| Detail page             | [`_layouts/tool.html`](_layouts/tool.html) |
| Search & filter         | [`assets/js/filter.js`](assets/js/filter.js) |
| Translations            | [`_data/i18n.yml`](_data/i18n.yml), [`assets/js/i18n.js`](assets/js/i18n.js) |

The design follows the [openSenseLab](https://opensenselab.org) style: Akrobat
(headlines) and Satoshi (text) are self-hosted in `assets/fonts/`, brand green
`#4eaf47`, the logo is in `assets/img/`. The page loads no external fonts,
scripts or trackers.

## 💻 Run locally

```bash
bundle install
bundle exec jekyll serve
# → http://localhost:4000/tools/
```

## 🚀 Deploy

In the repository settings go to **Pages → Build and deployment**, choose
**Deploy from a branch**, branch `main`, folder `/ (root)`.
If the repository is renamed or moved, update `url`, `baseurl` and
`repository` in `_config.yml`.
