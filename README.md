# Strategic Marketing Solutions — Landing Page

Marketing strategy & system design landing page for **Eli Birdsall / Strategic Marketing Solutions**.
Dark, conversion-focused single-page site with a parallax hero, an interactive "growth system" chart,
an animated process timeline, and a strategy-call application form wired to Formspree.

## Project structure

```
strategic-marketing-solutions/
├── index.html        # page markup
├── styles.css        # all styling (design tokens, layout, animations)
├── script.js         # parallax, scroll reveals, chart tooltips, mobile nav, form
├── assets/           # logo mark, full logo, testimonial logo, favicon, icons, OG image
├── README.md
├── .gitignore
└── LICENSE.txt
```

Fonts (Bricolage Grotesque, Inter, IBM Plex Mono) load from Google Fonts via `<link>` — no build step.

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy

**GitHub Pages:** push to a repo, then Settings → Pages → Build from branch → `main` / root.
Also works on Netlify, Vercel, or Cloudflare Pages with no build command.

## SEO

Basic on-page SEO is built in: a keyword-focused title and meta description (primary keyword: Strategic Marketing Solutions),
Open Graph + Twitter cards, JSON-LD structured data (ProfessionalService + founder Eli Birdsall + service
offers + five-star client reviews), descriptive keyword-rich image filenames and alt text, plus robots.txt
and sitemap.xml.

**One required step before launch:** replace the placeholder domain `https://YOUR-DOMAIN.com` with your live
URL everywhere it appears — in `index.html` (canonical, og:url, og:image, JSON-LD), `robots.txt`, and
`sitemap.xml`.

## Application form (Formspree)

The "Apply for a Strategy Call" form posts to Formspree via `fetch()` (no page reload), with
loading, success, and error states, and resets on success.

- Endpoint: `https://formspree.io/f/mbdvkkwn` (set on the form's `action` attribute in `index.html`).
- Fields are sent with these labels: Name, Business Name, Website, Monthly Marketing Budget,
  Biggest Challenge, email (used by Formspree as reply-to), Phone.
- To change the destination, update the `action` URL on `#applyForm` in `index.html`.

## Editing notes

- Brand color is `--brand: #3553CF` (top of `styles.css`).
- Copy lives directly in `index.html`.
- Animations respect `prefers-reduced-motion`.

© Strategic Marketing Solutions / Eli Birdsall. All rights reserved.
