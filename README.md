# Strategic Marketing Solutions — Landing Page

Marketing strategy & system design landing page for **Eli Birdsall / Strategic Marketing Solutions**.
Dark, conversion-focused single-page site with a parallax hero, an interactive "growth system" chart,
an animated process timeline, and a strategy-call application form.

## Project structure

```
strategic-marketing-solutions/
├── index.html        # page markup
├── styles.css        # all styling (design tokens, layout, animations)
├── script.js         # parallax, scroll reveals, chart tooltips, mobile nav, form
├── assets/
│   ├── logo-mark.png        # transparent blue mark (used in nav/footer)
│   ├── logo-full.png        # full original logo with wordmark
│   ├── apm-foundation.png   # testimonial logo (Sgt. APM Foundation)
│   ├── favicon.png
│   ├── apple-touch-icon.png
│   └── og-image.png         # social share preview (1200×630)
├── README.md
├── .gitignore
└── LICENSE.txt
```

Fonts (Bricolage Grotesque, Inter, IBM Plex Mono) load from Google Fonts via `<link>` — no build step required.

## Run locally

It's plain static HTML/CSS/JS. Either open `index.html` directly, or serve it:

```bash
# Python
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy

**GitHub Pages:** push to a repo, then Settings → Pages → Build from branch → `main` / root.
Your site publishes at `https://<user>.github.io/<repo>/`.

Works the same on Netlify, Vercel, or Cloudflare Pages — no framework or build command needed.

## Connect the application form

The "Apply for a Strategy Call" form currently validates input and shows a confirmation, but does
**not** send anywhere yet. In `script.js`, find the comment:

```
/* NOTE: wire this to your CRM / form endpoint ... */
```

Replace that section with a `fetch()` POST to your handler (Formspree, Zapier/Make webhook,
Netlify Forms, or your CRM API). Example:

```js
await fetch('https://YOUR-ENDPOINT', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(Object.fromEntries(new FormData(form)))
});
```

## Editing notes

- Brand color is `--brand: #3553CF` (defined at the top of `styles.css`).
- Copy lives directly in `index.html`.
- Animations respect `prefers-reduced-motion`.

© Strategic Marketing Solutions / Eli Birdsall. All rights reserved.
