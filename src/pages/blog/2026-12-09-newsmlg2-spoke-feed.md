---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Atmospheris


title: "Atmospheris: the ISO 2533 standard atmosphere as code"
description: "A Ruby reference implementation of ISO 2533, ICAO Doc 7488/3, and ISO 5878 — generating the official standard-atmosphere data tables."
---

Aviation and aerospace computations depend on the standard atmosphere, which
is published as tables: ISO 2533:1975 together with its addenda ISO
2533:1975/ADD 1:1985 and ISO 2533:1975/ADD 2:1997, extended by ICAO Doc 7488/3
(1994) to 80 kilometres (262,500 feet), and accompanied by ISO 5878 reference
atmospheres for aerospace use, including wind distributions modelled by the
Rice, or circular normal, method.

Atmospheris implements these standards as a
Ruby reference implementation that generates the official ISO 2533 series data
tables, so that the values in the standard and the values in a computing
system derive from the same source. A JavaScript implementation of the same
semantics serves use in the browser, and both implementations are validated
against the published tables.

Atmospheris is maintained under the atmospheris
organization; the generated tables and the implementations are available on
this site and in the repository.
