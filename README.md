<h1 align="center">GitHub Profile README Generator: free online profile README maker with live preview</h1>

<p align="center">GitHub Profile README Generator is a free, open-source web tool for developers that builds a GitHub profile README people actually stop and read: animated banner, typing intro, social badges, skill icons, stats cards and a featured projects table, with a live preview. Built by <a href="https://www.asimsaleem.dev">Muhammad Asim Saleem</a>.</p>

<p align="center">
  <a href="https://asimcreative.github.io/github-profile-readme-generator/"><strong>Open the live demo</strong></a>
  ·
  <a href="#quick-start">Quick start</a>
  ·
  <a href="#customisation">Customise</a>
  ·
  <a href="#deploy-your-own-copy">Deploy</a>
</p>

<p align="center">
  <a href="https://github.com/asimcreative/github-profile-readme-generator/actions/workflows/ci.yml"><img src="https://github.com/asimcreative/github-profile-readme-generator/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/license-MIT-00a67d?style=flat-square" alt="MIT license" />
  <img src="https://img.shields.io/badge/build_step-none-00a67d?style=flat-square" alt="No build step" />
  <img src="https://img.shields.io/badge/dependencies-0-00a67d?style=flat-square" alt="Zero runtime dependencies" />
</p>

<p align="center">
  <img src="assets/screenshot.png" alt="The generator: a form on the left and a live GitHub-style README preview on the right" width="900" />
</p>

---

## Why this one

Most profile README generators either dump a wall of badges or lock you into one layout. This one keeps things simple:

- **What you see is what GitHub shows.** The preview is styled like GitHub's own Markdown, in dark or light mode.
- **Nothing to install, nothing to sign up for.** It is a single static page. Your form data stays in your browser; preview images such as stats cards load from their own services.
- **Share a setup with one link.** The whole form is compressed into the URL hash, so a link restores it exactly.
- **Tidy output.** Empty sections are skipped and user text is escaped, so the README you paste is clean and safe.

## Features

| | |
| --- | --- |
| **Header banner** | [capsule-render](https://github.com/kyechan99/capsule-render) banner with an 11-shape picker, two-colour gradient, optional title, subtitle and animation. |
| **Typing intro** | [readme-typing-svg](https://github.com/DenverCoder1/readme-typing-svg) URL builder: lines, font, size, colour, width and centring, with correct encoding of `;`, `+`, `&` and `#`. |
| **Social badges** | 22 platforms rendered as [shields.io](https://shields.io) badges in five styles. Paste a full profile URL or just the handle. |
| **About me** | Bio (Markdown allowed), "currently working on", "learning", "ask me about" and a fun fact. Emoji bullets are optional. |
| **Tech stack** | 75 [skillicons.dev](https://skillicons.dev) icons in six groups, searchable and grouped, kept in the order you pick them. Every id is checked against the service. |
| **GitHub stats** | Stats, top languages and [streak](https://github.com/DenverCoder1/github-readme-streak-stats) cards with 12 shared themes, plus a profile views counter. Point them at your own self-hosted instances if the public ones are rate limited. |
| **Featured projects** | A Markdown table of your best work with add, remove and reorder. |
| **Footer** | Matching footer wave in your banner colours. |
| **Presets** | Minimal, Developer and Agency / Freelancer starting points, with undo. |
| **Output** | Live preview, raw Markdown tab, copy to clipboard, download `README.md`, share link. |
| **Comfort** | Dark and light themes, autosave to `localStorage`, keyboard-friendly tabs, works down to 360px wide, respects reduced motion. |

## Quick start

Use the hosted version at **https://asimcreative.github.io/github-profile-readme-generator/**, or run it locally:

```bash
git clone https://github.com/asimcreative/github-profile-readme-generator.git
cd github-profile-readme-generator
npm start          # serves the folder at http://localhost:3000
```

There is no build step. Any static file server works (`python -m http.server`, PHP's built-in server, Laragon, nginx...). ES modules do not load from `file://`, so open it through a server rather than double-clicking `index.html`.

### Putting the README on your profile

1. Create a **public** repository named exactly like your GitHub username, for example `octocat/octocat`.
2. Add a `README.md` to it and paste your new Markdown (or upload the downloaded file).
3. Commit. Your profile page now shows it.

## Customisation

Everything you are likely to change lives in small, commented modules:

| To change... | Edit |
| --- | --- |
| Skills on offer | `SKILLS` in [`js/lib/catalog.js`](js/lib/catalog.js). Use the icon id from skillicons.dev. |
| Social platforms, colours, URL patterns | `SOCIALS` in [`js/lib/catalog.js`](js/lib/catalog.js). `logo` is a Simple Icons slug or a data URI. |
| Default form values and presets | `defaultState()` and `PRESETS` in [`js/lib/state.js`](js/lib/state.js). |
| Banner shapes, fonts, card themes | The exported lists in [`js/lib/urls.js`](js/lib/urls.js). |
| README layout and section order | `SECTIONS` and the section functions in [`js/lib/markdown.js`](js/lib/markdown.js). |
| Look and feel | CSS variables at the top of [`css/styles.css`](css/styles.css). |

Adding a new form field takes two steps: add the key to `defaultState()` and `normalizeState()`, then add an input with `data-bind="section.key"` to `index.html`. The binding code picks it up automatically (`data-type="number"` or `data-type="lines"` for non-string values).

## Deploy your own copy

It is a folder of static files, so any static host works.

**GitHub Pages**

1. Fork or push this repository to GitHub.
2. Go to **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save.
3. Your copy is live at `https://<you>.github.io/github-profile-readme-generator/` a minute later.

**Netlify / Vercel / Cloudflare Pages:** import the repository, leave the build command empty and set the output directory to the repository root.

If you host it at another address, update the `canonical` and `og:` URLs in `index.html` and `GENERATOR_URL` in `js/lib/markdown.js`.

## How it works

```
form input ──▶ state (plain object) ──▶ buildReadme() ──▶ Markdown
                     │                                       │
             localStorage / #hash                  markdownToHtml()
                                                             │
                                                     sanitizeHtml()
                                                             │
                                                        live preview
```

- **URL builders** (`urls.js`) are pure functions with clamped numbers, validated colours and service-specific encoding: `+` for spaces in the typing SVG, `%20` for capsule-render, doubled `-` and `_` for shields.io paths.
- **The Markdown builder** (`markdown.js`) HTML-escapes anything that lands inside a tag, escapes table cells, and only lets `http(s)` links through.
- **The preview renderer** (`render.js`) is a small GitHub-flavoured Markdown subset. Its output is passed through an allow-list sanitiser (`sanitize.js`) that rebuilds the DOM from parsed nodes, keeping only known tags, attributes and safe URLs. No third-party code is loaded.
- **Share links** deflate the JSON state with the browser's `CompressionStream` and base64url-encode it into the hash. Hashes never reach a server.

## Project structure

```
.
├── index.html            # the whole app: form, preview, actions
├── css/
│   └── styles.css        # themes, layout, GitHub-like preview styles
├── js/
│   ├── app.js            # UI wiring: binding, rendering, actions, tabs, theme
│   └── lib/
│       ├── catalog.js    # skills and social platforms
│       ├── markdown.js   # state ➜ README.md
│       ├── render.js     # Markdown ➜ HTML (preview)
│       ├── sanitize.js   # allow-list HTML sanitiser
│       ├── share.js      # share links and localStorage
│       ├── state.js      # defaults, presets, normalisation
│       └── urls.js       # image service URL builders
├── tests/                # node:test suites for every module in js/lib
└── assets/               # favicon, social preview image, screenshot
```

## Tests

The logic modules are pure and run in Node as well as the browser. Tests use the built-in `node:test` runner, so there is nothing to install:

```bash
npm test
```

They cover URL encoding for every service, Markdown escaping, the renderer and link safety, state normalisation, presets and share-link round trips.

## FAQ

### Is this GitHub profile README generator free?

Yes. It is free and open source under the MIT license, with no sign-up and no account. It is a single static page, and your form is autosaved in your own browser.

### How do I add the README to my GitHub profile?

Create a public repository named exactly like your GitHub username, for example `octocat/octocat`, add a `README.md`, paste the Markdown (or upload the downloaded file) and commit. See [Putting the README on your profile](#putting-the-readme-on-your-profile).

### Why are my GitHub stats cards not showing?

The stats and streak cards are images from the public github-readme-stats and github-readme-streak-stats services, which can be rate limited or briefly down. Check that your GitHub username is filled in, or point the cards at your own self-hosted instances in the GitHub stats section.

### Is my data sent anywhere?

The form is never sent to a server: it is saved in `localStorage`, and share links keep it in the URL hash. The preview does load the banner, badge, icon and stats images from their public services, so those image URLs, which include details such as your username and colours, reach those services.

### Can I host my own copy?

Yes. It is a folder of static files with no build step, so GitHub Pages, Netlify, Vercel or Cloudflare Pages all work. See [Deploy your own copy](#deploy-your-own-copy).

## Contributing

Issues and pull requests are welcome.

- Keep it dependency-free and build-free. That is the point.
- Add or update tests in `tests/` for any change to `js/lib/`.
- Adding a skill icon? Check it renders at `https://skillicons.dev/icons?i=<id>` first.
- Adding a social platform? Check the badge at `https://img.shields.io/badge/Test-000?logo=<slug>` shows a logo.
- Run `npm test` before opening a pull request.

## Credits

This tool builds URLs for these excellent free services. Please star them too: [capsule-render](https://github.com/kyechan99/capsule-render), [readme-typing-svg](https://github.com/DenverCoder1/readme-typing-svg), [shields.io](https://github.com/badges/shields), [skill-icons](https://github.com/tandpfun/skill-icons), [github-readme-stats](https://github.com/anuraghazra/github-readme-stats), [github-readme-streak-stats](https://github.com/DenverCoder1/github-readme-streak-stats) and [github-profile-views-counter](https://github.com/antonkomarev/github-profile-views-counter).

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem

<p align="center"><sub>Built by <a href="https://www.asimsaleem.dev">Muhammad Asim Saleem</a></sub></p>
