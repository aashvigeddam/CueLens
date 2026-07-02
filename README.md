# stroop-landing-page

This is a [Next.js](https://nextjs.org) project bootstrapped with [v0](https://v0.app).

## Built with v0

This repository is linked to a [v0](https://v0.app) project. You can continue developing by visiting the link below -- start new chats to make changes, and v0 will push commits directly to this repo. Every merge to `main` will automatically deploy.

[Continue working on v0 →](https://v0.app/chat/projects/prj_GMUo1nnLVlSPNeYwAepJb32feGjb)

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

## Deployment

**Deploy on Vercel** (recommended — required for AI analysis).

This app uses a server-side API route (`/api/analyze`) that calls the Anthropic API. It cannot be deployed as a static site (e.g. GitHub Pages) because that would disable the API route and AI analysis.

### Vercel settings

| Setting | Value |
|---|---|
| Framework preset | Next.js |
| Install command | `npm install` |
| Build command | `npm run build` |
| Output directory | *(leave blank — Next.js default)* |

### Required environment variable

Add this in Vercel → Project → Settings → Environment Variables:

```
ANTHROPIC_API_KEY=sk-ant-...
```

Without this key the app automatically falls back to mock analysis results — it will not crash, but real AI analysis will not run.

### Local development

Copy `.env.example` to `.env.local` and fill in your key:

```bash
cp .env.example .env.local
# edit .env.local and set ANTHROPIC_API_KEY
npm install
npm run dev
```

## Learn More

To learn more, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.
- [v0 Documentation](https://v0.app/docs) - learn about v0 and how to use it.
