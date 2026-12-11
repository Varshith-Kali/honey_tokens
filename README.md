# Honeytokens · AI Era — An Old Security Trap, Reborn to Stop Rogue AI Agents

An interactive, 100% client-side FinTech engineering guide showing how a decades-old security concept (1986–2003)—marked decoy keys and canary files—was reborn with refusal strings and pre-inference hooks to stop wandering or hijacked AI agents before they touch live banking credentials.

Built by **Varshith Puli**.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

## Build & Local Preview

```bash
# Build static output into dist/ and preview locally
npm run build && npm run preview
```

## Deploying to GitHub Pages (Free Static Hosting)

1. Ensure your repository is **Public** (required for GitHub Pages on a free GitHub plan).
2. In your GitHub repository, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**.
3. Replace the placeholder `https://<user>.github.io/<repo>/` with your real GitHub Pages URL in:
   - `src/config.ts` (`SITE_URL`)
   - `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, and JSON-LD `url`)
   - `public/robots.txt` and `public/sitemap.xml`
4. Commit and push to `main`. The workflow in `.github/workflows/deploy.yml` runs `npm ci && npm run build` and deploys `dist/` to GitHub Pages automatically.

## Optional: Deploying to Vercel

1. Import your GitHub repository on Vercel.
2. Select the **Vite** framework preset (`npm run build`, output directory `dist`).
3. No environment variables or secrets are required.

---

## Disclaimer

Educational simulation. Not affiliated with Anthropic, Thinkst, or any vendor mentioned. Diagrams and numbers are teaching examples. For production, threat-model your own environment.
