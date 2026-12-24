# stevenstills.com

Personal portfolio site for a data and statistics specialist in the energy
sector. Vite + React + TypeScript, deployed to GitHub Pages with a custom domain.

## Run locally

```bash
npm install
npm run dev
```

## Build and deploy

```bash
npm run build     # type-check, then build to dist/
```

Push to `main` and `.github/workflows/deploy.yml` builds and publishes `dist/`.
The workflow copies `index.html` to `404.html` so client-side routes resolve on
GitHub Pages. Repo settings: Pages source = GitHub Actions; custom domain from
`public/CNAME`.

## Structure

```
index.html                 app shell
src/main.tsx, App.tsx      entry and routes
src/ui.css, styles.css     tokens and styling
src/pages/                 Home, Articles, About and Squad
src/articles/<slug>/       one folder per article: details, text and figures, picture
src/components/            page shell, panels, cards, motion
src/components/charts/     charts shared by the articles
src/components/maps/       UK map and the live Hormuz map
src/lib/, src/data/        helpers and shared data
scripts/                   data preparation, checks, link previews
public/                    photos, link previews, custom domain (CNAME)
archive/                   retired articles with their data, images and scripts; not built or deployed
```
