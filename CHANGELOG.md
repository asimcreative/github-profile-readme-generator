# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Fixed

- Preview: a heading that ends in a `#` that belongs to the word, such as `## I code in C#` or `# F#`, lost the `#` in the preview. Only a closing run of `#` after a space (`## Title ##`) is dropped now, as on GitHub.

## [1.0.1] - 2026-12-21

### Security

- Share links: compressed `#c=` hashes are now inflated as a stream and dropped as soon as they pass the 200 kB limit. Before, the whole payload was inflated in memory first and only then checked, so a short crafted link could still make the page allocate tens of megabytes.

### Fixed

- Picking more than 20 skills no longer loses the rest. The icons past the 20th were in the preview, but disappeared after a page reload and from share links.
- Social links pasted from the address bar now work with tracking parameters (`?originalSubdomain=pk`, `?s=20`), without `https://`, and for LinkedIn company pages, YouTube channel ids and numeric Facebook profiles. Before, those badges linked to addresses that do not exist, such as `linkedin.com/in/someone/%3ForiginalSubdomain%3Dpk`.

## [1.0.0] - 2026-12-16

### Added

- Form-driven GitHub profile README builder with a live, GitHub-styled preview in dark and light mode.
- capsule-render header banner and matching footer wave with gradient colours, 11 shapes, text and animation.
- readme-typing-svg intro with font, size, colour, width and centring options.
- 22 social platforms as shields.io badges in five styles, with custom logos for brands Simple Icons no longer ships.
- 75 verified skillicons.dev icons in six searchable groups.
- GitHub stats, top languages, streak and profile views cards, with optional self-hosted instance URLs.
- Featured projects table with add, remove and reorder.
- Minimal, Developer and Agency / Freelancer presets with undo.
- Copy to clipboard, download `README.md` and compressed share links in the URL hash.
- Autosave to `localStorage`, dark and light app themes, reduced-motion support and a 360px-friendly layout.
- Allow-list HTML sanitiser and safe Markdown renderer for the preview, with no third-party code.
- `node:test` suites for URL builders, Markdown builder, renderer, sanitiser rules, catalogues, state and sharing.

[1.0.1]: https://github.com/asimcreative/github-profile-readme-generator/releases/tag/v1.0.1
[1.0.0]: https://github.com/asimcreative/github-profile-readme-generator/releases/tag/v1.0.0
