---
layout: ../../layouts/BlogPostLayout.astro
date: 2026-12-09
authors:
  - Atmospheris
title: "Atmospheris: the ISO standard atmosphere as code"
description: "A Ruby reference implementation of ISO 2533 and its addenda, ICAO Doc 7488/3, and ISO 5878 that generates the official standard-atmosphere data tables by computation, validates every published cell, and serves a JavaScript implementation of the same semantics."
---

Aviation, aerospace, and geodesy compute against a shared abstraction: the
standard atmosphere. An aircraft's altimeter calibration, a launch vehicle's
trajectory analysis, a sound-speed calculation, and a hypsometrical pressure
measurement all assume one agreed model of how temperature, pressure,
density, and their companion properties vary with altitude. That model is
published as international standards — ISO 2533 for the standard atmosphere,
ISO 5878 for the reference atmospheres of aerospace use — and it is published
in a particular form: tables of values at fixed altitudes, computed when the
standards were written and fixed in print since.

The tabular form serves the standards' documentary purpose and burdens
their computational use. A program that needs the standard atmosphere at an
arbitrary altitude has historically transcribed selected table cells into
source code, and every transcription is a decision to trust one digit
setting at one altitude, invisible to the next reader and unreconcilable
with the neighboring rows. Two systems that transcribed different cells, or
the same cell with different precision, report different atmospheres, and
nothing in either code base identifies the disagreement as an
implementation choice rather than a physical one. The burden compounds in
safety-adjacent uses, where an altimeter or an instrumentation spec cites
the standard and a reviewer must then re-derive, by hand and separately,
that the cited value was transcribed correctly.

Interpolation between transcribed rows introduces a second, quieter error.
The published tables step at intervals chosen for print, and a program that
linearly interpolates between them reproduces neither the standard's
piecewise model nor its published values; the standard defines functions,
and the tables are samples of them. A computing system that wants the
standard — not a sketch of it — needs the functions, with the tables as
their verification.

Atmospheris implements the standards as code, so that the values in the
standard and the values in a computing system derive from the same source.
It is a Ruby reference implementation of ISO 2533:1975 and its addenda, of
the ICAO manual of the standard atmosphere extended to 80 kilometres, and
of ISO 5878, which generates the official data tables of the standard
atmosphere series by computation, validates its output against the printed
tables cell by cell, and exposes the same algorithms as a callable
interface. The project is maintained by Ribose as a service to ISO/TC
20/SC 6, the committee responsible for the standard, and the same
semantics are provided in JavaScript for use in the browser.

## The standards corpus

The implementation covers the corpus as it is actually published. ISO
2533:1975 defines the standard atmosphere from 2 kilometres below sea level
to 80 kilometres above it; its first addendum, ISO 2533:1975/ADD 1:1985,
provides the hypsometrical tables that relate altitude to pressure in both
hectopascals and millimetres of mercury; its second addendum, ISO
2533:1975/ADD 2:1997, extends the tables down to 5,000 metres below sea
level and provides the feet-based tables up to 262,500 feet. ICAO Doc
7488/3, the manual of the ICAO standard atmosphere, extends the same model
to 80 kilometres, 262,500 feet, and is the aviation-side presentation of
the identical physics. ISO 5878, with its 1983 addenda, defines reference
atmospheres for aerospace vehicle use: annual and seasonal profiles at 15,
30, 45, 60, and 80 kilometres, wind distributions modelled by the circular
normal distribution associated with Rice, and humidity profiles.

A second edition of the standard atmosphere is in progress as ISO/DIS
2533, which cancels and replaces the 1975 edition and its addenda, extends
the geopotential range to 5 kilometres below sea level, and consolidates
the hypsometrical tables in hectopascals; the corresponding revision of
ISO 5878, at committee draft, adds machine-readable electronic inserts to
the printed reference atmospheres. The implementation participates in that
revision: its gem specification identifies it as the reference
implementation used in the development of the revised ISO 2533, and it
already provides the tables of the draft edition under their own module,
so that the values proposed for the second edition are produced by the
same code that reproduces the first.

## Nine layers, stated constants

The physical model of ISO 2533 divides the atmosphere into layers, and the
implementation states them as data. Nine temperature layers carry the
model: sea level begins at 288.15 kelvins and 101,325 pascals; temperature
falls linearly to 216.65 kelvins at 11 kilometres, holds isothermal to 20
kilometres, rises through the stratopause to 270.65 kelvins at 47 and 51
kilometres, and falls again through 214.65 kelvins at 71 kilometres to
196.65 kelvins at 80 kilometres, with the lowest layer of the tables
beginning at 2 kilometres below sea level and 301.15 kelvins. The
accompanying constants are those of the standard: gravitational
acceleration of 9.80665 metres per second squared, the gas constant of
8.31432, the radius of the standard earth of 6,356,766 metres, the ratio
of specific heats of 1.4, and the Sutherland constant of 110.4 kelvins for
viscosity. The implementation declares these values once, in one module,
and every derived property cites them, so the constants of the standard
appear in code exactly once, under their standard names.

## The interface

The Ruby interface mirrors the structure of the standard. An algorithms
module exposes more than twenty direct computations — temperature at a
layer from geopotential altitude, pressure in hectopascals from
geopotential altitude, speed of sound, and the inverse hypsometrical
computations that recover altitude from a measured pressure — and two
precision classes separate the ordinary double-precision path from a
high-precision path built on arbitrary-precision decimal arithmetic, with
operating modes that select reduced, normal, or high precision per call.
The interface is versioned with the Ruby language floor of 3.0 and its
dependencies are the minimum that the mathematics requires.

The table generators are the implementation's public answer to the
tabular form of the standard. Each edition and addendum is served by its
own module — the 1975 tables 5, 6, and 7; the 1985 hypsometrical tables in
both pressure units; the 1997 feet tables; the draft second edition's
metre and feet tables — and each generator emits the complete table of
its document as data: nineteen property collections wrapped in UnitsML
units, serialized to YAML and to XML under the standard's own namespace,
`urn:iso:std:iso:2533:tech:xsd`. A consumer that needs the official
table of the standard as machine-readable data can therefore generate it
from the algorithms rather than transcribe it from the printed page, and
the XML namespace means the result identifies itself as belonging to the
standard it implements.

The generators are also how the implementation anchors itself to its
sources during development: a table generator is run over the altitude
grid of its document, its output is diffed against the printed values,
and the diff is the concrete record of agreement. The property classes
that carry the emitted rows are shared between the generators and the
point-computation interface, so a table row and a direct computation of
the same altitude cannot diverge; there is one statement of each formula
in the code base, and the tables are that statement rendered at the
standard's altitudes.

## ISO 5878: wind and reference atmospheres

The reference atmospheres of ISO 5878 introduce statistics, and the
implementation carries them. The Rice distribution — the circular normal
distribution in which the addendum models wind speed — is implemented
with its probability density, cumulative distribution, quantile, and mean
functions, supported by the modified Bessel functions of the first kind
that its mathematics requires. On top of the distribution, the
implementation provides wind observation records, the derived wind
computations of the addendum, surface parameter records, and atmosphere
profiles, and a model registry indexes the standard's published
atmospheres — the annual model at 15 kilometres and the winter, summer,
warm, and cold seasonal models at 30, 45, 60, and 80 kilometres — under
the names the standard gives them. A trajectory analysis that needs the
cold model at 60 kilometres asks the registry for that model, and receives
the profile the standard defines rather than an approximation of it.

The wind model deserves its own statement, because it is the part of the
corpus most often reimplemented badly. The addendum's wind statistics are
not a Gaussian over speed: they model the vector of the horizontal wind in
circular normal form, whose density involves the modified Bessel function
of the first kind, and the implementation provides that function rather
than an approximation of it, so that the quantiles a user computes from
the distribution agree with the tables of the addendum rather than with a
convenient substitute. The derived-wind computations of the addendum —
from observed wind statistics to the parameters of the model at altitude —
are exposed under the addendum's own procedure names, and the humidity
addendum's profiles are carried as data alongside them.

## Validation against the printed tables

The implementation's correctness is defined against the tables, and its
test suite is built the same way. The fixtures are generated from the
algorithms and checked against the source documents: each test case
corresponds to a cell of a printed table of ISO 2533 or its addenda, and
the assertion requires agreement at the significant digits the document
publishes — four to six significant figures, exactly as the printed tables
state them. The suite is explicit about its exceptions: a small number of
published cells disagree with the standards' own formulas, the discrepancies
are recorded as errata of the source documents, and the affected cells are
listed by altitude and property rather than silently skipped. A `rake`
task regenerates the fixture tables, so a change to the algorithms
re-renders the comparison corpus and the review of any change includes the
cells it moves.

The validation policy answers the question a table-anchored suite always
faces — which side wins when the table and the formula disagree — with a
stated rule rather than a judgment call. The formulas are authoritative,
because they are what the standard defines and what the committee controls;
the tables are evidence, because they are what the standard published; and
a disagreement is recorded as an erratum, named, and carried visibly until
the revision process resolves it. A user of the implementation therefore
inherits not only the computations but the known list of places where the
printed record and the model differ.

The JavaScript implementation follows the same semantics — the nineteen
properties, the hypsometrical altitude-from-pressure computation of
Addendum 1, the inverse computations over twenty-eight properties, the
Rice distribution with its Bessel foundations — as a dependency-free
library, so that a browser application and a Ruby service computing the
standard atmosphere produce the same numbers by the same route.

## The site as an interface

This site exposes the implementation directly. The calculator computes the
nineteen properties of the standard atmosphere for any altitude in its
range, from 2 kilometres below sea level to 80 kilometres above it; the
table generator produces a table for an arbitrary range and step, with
export to CSV; the charts and the three-dimensional explorer
render the atmosphere's behavior where tables are hard to read; and the
wind calculator applies the ISO 5878 models interactively. Each facility
runs on the same implementation this announcement describes, which makes
the site both a service and a demonstration: a value computed here can be
reproduced exactly by the gem, and a figure displayed here is generated
from the same algorithms the tables are generated from.

## Availability

Atmospheris is developed in the open under the atmospheris organization.
The Ruby implementation is published on RubyGems as `atmospheris`,
currently at version 0.6.0 under the BSD 2-Clause license, and installs
with `gem install atmospheris`; the JavaScript implementation is available
in the organization's repositories, and the API pages of this site document
both interfaces, method by method, against the clauses of the standards
they implement; and the generated tables, and the standards references are
published on this site. The project maintains the discipline its subject
demands: one statement of the constants, one set of algorithms, one corpus
of table-anchored tests, and a published account of every place where the
printed standard and its own formulas disagree.
