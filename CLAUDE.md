# enoshthomas.ca

Portfolio site for Enosh Thomas (aspiring security analyst). The approved design and build plan live in `docs/design.md` and `docs/Build plan.md` (kept local, not committed).

## Stack (fixed)

- Astro, TypeScript (strict), plain CSS with custom properties, vanilla `<script>` islands. Three.js for the Phase 5 desk scene only.
- Do not add React, Vue, Svelte, Tailwind, a CSS framework or a UI kit, even if a skill suggests one. The `frontend-design` skill in `.claude/skills/` is design guidance only; apply its ideas in Astro + plain CSS.
- All colours, fonts, spacing, radii and the type scale live in `src/styles/tokens.css`. Do not hard-code them elsewhere.
- Content comes from `src/content/` (collections defined in `src/content.config.ts`) and `src/data/site.json`. Pages read from those files; do not hard-code content in components.

## When the skill and the design doc disagree

The design doc wins. It deliberately specifies things the skill calls generic defaults, and Enosh approved them: the brass-on-charcoal palette (`#111214` background), IBM Plex Mono for labels, menu and terminal, `// SECTION` markers, `~/path` menu links, scroll fade-ins and card hover lifts. Use the skill for the choices the design leaves to the builder.

## Security constraints (the site's CSP depends on these)

- No inline scripts or styles, and no `style=` attributes. `astro.config.mjs` sets `inlineStylesheets: 'never'` and `assetsInlineLimit: 0` so everything ships as files.
- No third-party scripts, fonts, trackers or CDNs. Fonts are self-hosted: IBM Plex Sans 400/600 and Mono 400/500, Latin WOFF2 from `@fontsource`, declared in `src/styles/fonts.css`. Add a weight there before using it.
- The phone number must never appear on the site.
- The 3D model is quantized, not Draco/Meshopt, so the CSP needs no `'wasm-unsafe-eval'`; its textures are separate files, so no `blob:`. Keep it that way, and don't create Workers (Trusted Types blocks them).
- After changing the scene, run `npm run render:scene` so the still and `src/styles/scene-hotspots.css` match it. The menu avatar is a background-removed crop of `assets-src/avatar_front.png` (`src/assets/avatar.png`), not a render.

## Commands

Node 22.23.4 or newer (`nvm use`). `npm run dev`, `npm run build`, `npx astro check`.
