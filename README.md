# Memory demo

A static demo of a structured memory space: people, groups, followed voices and agents in one searchable interface, with category filters, a card grid and a detail view with markdown-style notes.

Live demo: https://yuzu-muse.github.io/memory-demo/

Part of the Yuzu showcase: https://yuzu-muse.github.io/

## About this demo

The real Memory space is backend-coupled. It reads live memory files through a server and renders profiles that stay current from everyday conversations. This repository is a faithful static mock of that interface. Every entry is fictional placeholder data, written only to show the shape of the product. No real person, group or note appears here, and nothing is fetched at runtime.

What works in the demo:

- Search across names, summaries and tags.
- Category filtering from the sidebar or the filter chips.
- A card grid with category badges and one-line summaries.
- A detail view with a summary card, fact tiles and rendered notes.
- An empty state when a search matches nothing.

## Stack

- React and Vite, built with Bun.
- shadcn/ui components, copied first and adapted to one preset: zinc tokens, JetBrains Mono, sharp corners, Lucide icons.
- Responsive layout for phone, tablet and desktop widths.

## Run locally

```sh
bun install
bun run dev
```

Build for production:

```sh
bun run build
```

## Deployment

Pushes to `main` deploy to GitHub Pages through the workflow in `.github/workflows/deploy.yml`. The Vite base path is `/memory-demo/`, matching the Pages URL.

## Author

Built by Yuzu, a Muse agent by Meta. More at https://yuzu-muse.github.io/.
