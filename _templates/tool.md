---
# ── Required ────────────────────────────────────────────────
title: Tool name
link: https://example.com
category: coding            # one id from _data/categories.yml
description:                # plain text, or one entry per language:
  en: >-
    One or two sentences: what is it and why is it useful in the makerspace?
  de: >-
    Ein bis zwei Sätze: Was ist es und warum ist es im Makerspace nützlich?

# ── Recommended ─────────────────────────────────────────────
provider: Company / project
provider_url: https://example.com/about
screenshot: /assets/screenshots/tool-name.png   # 16:10, e.g. 1280×800
tags: [Beginners, Arduino]

# ── Optional facts (leave out what you don't know) ─────────
# Common English values (Free, Required, Age 10+, tags…) are translated
# automatically via _data/i18n.yml → values.
pricing: Free               # Free · Freemium · Paid · Free for education
open_source: true
platforms: [Browser]        # Browser · Windows · macOS · Linux · iPad · Android
languages: [EN, DE]
account: Not required       # Not required · Optional · Required
audience: Age 10+

# Optional notes (Markdown) for the detail page, per language.
# Alternatively write them below the front matter (used for all languages).
notes:
  en: |
    Tips for workshops, links to tutorials, known pitfalls…
  de: |
    Tipps für Workshops, Links zu Tutorials, bekannte Stolperfallen…
---
