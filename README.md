# Next.js + Webflow Cloud

Example app for [Webflow Cloud](https://webflow.com/cloud): a Next.js + React project with OpenNext for Cloudflare and Webflow deploy tooling.

[![Deploy to Webflow](https://webflow.com/img/deploy-dark.svg)](https://webflow.com/dashboard/cloud/deploy?repo=https://github.com/Webflow-Examples/hello-world-nextjs)

## Get a shareable link (deploy)

The fastest way to a public URL is Vercel — it builds Next.js natively, no config needed:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/git/external?repository-url=https://github.com/advaitrawat8-star/hello-world-nextjs)

1. Open [vercel.com/new](https://vercel.com/new) and import `advaitrawat8-star/hello-world-nextjs`.
2. Pick the branch `claude/ai-solutions-website-rzgd5d` (or merge it to `main` first).
3. Click **Deploy**. You get a link like `https://hello-world-nextjs.vercel.app`.

Other targets the repo is wired for: **Cloudflare** (`npm run deploy` via OpenNext, needs `wrangler login`) and **Webflow Cloud** (the Deploy button above).

## Project structure

```text
.
├── public/
│   ├── next.svg
│   └── webflow.svg
├── src/
│   └── app/
│       ├── favicon.ico
│       ├── globals.css
│       ├── layout.tsx
│       └── page.tsx
├── nextjs/
│   ├── public/
│   │   └── next.svg
│   ├── src/
│   │   └── app/
│   │       ├── favicon.ico
│   │       ├── globals.css
│   │       ├── layout.tsx
│   │       └── page.tsx
│   ├── cloudflare-env.d.ts
│   ├── eslint.config.mjs
│   ├── next.config.ts
│   ├── open-next.config.ts
│   ├── package.json
│   ├── postcss.config.mjs
│   ├── tsconfig.json
│   ├── webflow.json
│   └── wrangler.json
├── cloudflare-env.d.ts
├── eslint.config.mjs
├── next.config.ts
├── open-next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── webflow.json
└── wrangler.json
```

## Commands

| Command | Action |
| --- | --- |
| `npm install` | Install dependencies. |
| `npm run dev` | Start the Next.js dev server ([http://localhost:3000](http://localhost:3000)). |
| `npm run build` | Create a production build. |
| `npm run start` | Run the production server locally (after `npm run build`). |


## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [Webflow Cloud](https://webflow.com/cloud)
