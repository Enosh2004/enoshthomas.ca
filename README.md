# enoshthomas.ca

Source for [enoshthomas.ca](https://enoshthomas.ca), the portfolio of Enosh Thomas, an aspiring security analyst.

A static site built with [Astro](https://astro.build) and plain CSS, hosted on Cloudflare Pages. No trackers, no third-party scripts, and a strict self-only Content Security Policy with Trusted Types (see [`public/_headers`](public/_headers)).

## Run it locally

Requires Node.js 22.23.4 or newer (`nvm use` picks the version from `.nvmrc`).

```sh
npm install
npm run dev       # http://localhost:4321
npx astro check   # type-check
npm run build     # production build in ./dist
```

Every push to `main` is checked by GitHub Actions and deployed by Cloudflare Pages.

## Updating the content

All content lives in Markdown and JSON files. The build checks every file against a schema, so a missing or misspelt field stops the build with a message naming the file.

### Add a project

Create `src/content/projects/<slug>.md`. The file name becomes the page URL (`/projects/<slug>`), and a card appears on the homepage.

```md
---
title: Home SOC Lab
order: 4              # position on the page, 1 first
featured: false       # optional; a featured card spans the full width
summary: One or two sentences for the card.
tags: [Blue team, SIEM]
tech: [Wazuh, Linux]
links:                # optional
  repo: https://github.com/Enosh2004/example
  demo: https://example.com
cover: ./images/soc-lab.png   # optional; needs coverAlt
coverAlt: Wazuh dashboard showing the first alert
---

## The problem
## What I built
## How I tested or attacked it
## What I learned
```

### Add a lab log entry

Create `src/content/lab/<date>-<short-name>.md`. Entries show newest first in the Lab section and in the terminal's `lab status`. Once the first entry exists it replaces the setup checklist.

```md
---
date: 2027-01-15
project: home-soc-lab   # a file name from src/content/lab-projects/
status: Wazuh manager installed
level: ok               # ok | pending | alert
---
A short note on what happened.
```

### Everything else

| What | Where |
| --- | --- |
| Name, headline, About, skills, certifications, contact | `src/data/site.json` |
| Lab projects ("Building", "Next up", "Done") | `src/content/lab-projects/` |
| Jobs | `src/content/experience/` |
| Colours, fonts, spacing | `src/styles/tokens.css` |
| Résumé download | `public/Enosh-Thomas-Resume.pdf` (keep the phone number off it) |
| Security contact | `public/.well-known/security.txt` (renew `Expires` before 2027-12-01) |
| The 3D desk scene | `src/scripts/desk-scene/` (see below) |

## The 3D desk scene

The homepage scene is a Three.js island in `src/scripts/desk-scene/`: the avatar (`public/models/desk/`, posed seated in code from its rig), the desk and props built from simple shapes, and canvas-drawn monitor screens. It loads only after the page has settled, on screens wider than 52rem with a GPU and motion allowed. Everyone else, and everyone while it loads, sees a still render with the same links.

After changing the scene, re-render the still, the menu-bar avatar and the link positions over the still:

```sh
npm run dev                              # in another terminal
npx playwright-core install chromium     # once
DEV_URL=http://localhost:4321 npm run render:scene
```

Add `?force-3d` to the URL to run the live scene on a machine without a GPU (it will be slow there; that's why it's off by default).

## Security

Found a problem? See [`/.well-known/security.txt`](public/.well-known/security.txt).
