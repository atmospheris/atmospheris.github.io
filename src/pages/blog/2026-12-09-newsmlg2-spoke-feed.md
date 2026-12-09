---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Atmospheris

title: "Atmospheris: the standard atmosphere as code"
description: "ISO 2533 and ICAO Doc 7488/3 as a Ruby reference implementation — generating the official series data tables."
---

The Standard Atmosphere is a table before it is a document. Atmospheris implements ISO 2533 and ICAO Doc 7488/3 as a Ruby reference implementation that generates the official ISO 2533 series data tables — so the numbers in the standard and the numbers in your code come from the same source.

A JavaScript implementation of the same semantics serves browser use, and both are validated against the published tables.

Atmospheris is maintained under the [atmospheris organization](https://github.com/atmospheris); the generated tables and the implementation are on this site and in the repository.
