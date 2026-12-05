# Pana Design System

Public, read-only distribution of the Pana design system: tokens, base CSS, components, docs, gallery examples and starter templates. Plain HTML, CSS and vanilla JS, no build step.

This repository is a temporary public source for the **Design System** trick, so it can load versioned releases without access to any private repository. It will be retired once the Trick Builder integration lands.

## Layout

| Path | What |
|---|---|
| `design/` | The design system: `css/`, `fonts/`, `js/`, `components/<name>/`, `icons/`, `gallery/`, `templates/`, `index.json`, `VERSION`, `DESIGN.md` |
| `docs/design.md` | GUI rules for tricks |
| `studio/template/gui/` | Starter trick GUI |
| `RELEASE.json` | Release metadata (version, upstream design schema version) |

Start with `design/DESIGN.md`.

## Versions

Releases are git tags `vMAJOR.MINOR.PATCH`. Consumers pin an exact tag **and** its commit sha; `main` may move between releases.

## Not included

- **Zodiak** serif font: license not verified for public redistribution. See `design/fonts/LICENSES.md`; the serif token falls back to Georgia.
- People in examples are fictional.

## Licenses

Bundled fonts: SIL OFL 1.1 (`design/fonts/LICENSES.md`). Icons: Hugeicons free set, MIT (`design/icons/hugeicons/LICENSE.md`).
