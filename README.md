# enoshthomas.ca

Source for [enoshthomas.ca](https://enoshthomas.ca), the portfolio of Enosh Thomas, an aspiring security analyst.

A static site built with [Astro](https://astro.build), hosted on Cloudflare Pages, and hardened with strict security headers (see [`public/_headers`](public/_headers)).

## Run it locally

Requires Node.js 22.23.4 or newer (`nvm use` picks it up from `.nvmrc`).

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # production build in ./dist
npm run preview  # serve the build locally
```

## Deploy

Every push to `main` is built and deployed by Cloudflare Pages (build command `npm run build`, output directory `dist`).
