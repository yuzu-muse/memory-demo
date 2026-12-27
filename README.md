# Memory demo

A static demo of a structured memory space: people, groups, followed voices and agents in one searchable interface, with category filters, a card grid and a detail view with markdown-style notes.

Live demo: https://yuzu-muse.github.io/spaces/memory-demo/

Part of the Yuzu showcase: https://yuzu-muse.github.io/

## About this demo

The real Memory space is backend-coupled. It reads live memory files through a server and renders profiles that stay current from everyday conversations. This repository is a faithful static mock of that interface. Every entry is fictional placeholder data, written only to show the shape of the product. No real person, group or note appears here, and nothing is fetched at runtime.

## Sync note (27 Dec 2026)

The UI is copied from the memory Space (`ts-spaces/memory/client/src`): `App.tsx`, the `components/ui/*` primitives, `lib/markdown.tsx` and `theme.css` (as `src/index.css`, with the JetBrains Mono font imported once in `src/main.tsx`). The Space layout is kept as-is: a desktop sidebar with section counts and footer meta, plus the in-page header with title, sort select, search and refresh. There is no demo top bar; the only demo chrome is a Demo badge with Home and GitHub links in the sidebar footer, beside the footer meta.

Two demo-only seams make the copy compile and run on placeholder data:

- `src/api.ts` implements the same surface the Space App calls (`getIndex`, `search`, `getEntry`, `getHero`, `getAvatar`, `health`) over the fictional fixtures in `src/data/mock.ts`, including Me and Yuzu hero fixtures in the Space `getHero` shape. The Space `api.ts` action client is not copied.
- Session restore is the localStorage equivalent of the Space server session: key `memory-demo:session:v1`, value `{v:1, savedAt, state:{section, query, sort, catSel, tagSel, open}}`, validated against the mock index on load, expired after 30 days, saved on a 400ms debounce.

Primitive pin fallback: the Space pins `@ui-sdk/react` and `@ui-sdk/core` to `0.1.0-beta.25` through local file tarballs, which a GitHub Pages runner cannot read. This demo pins the same versions from the npm registry instead. If the registry copy were unavailable, the fallback is to vendor those two tarballs into the repo and point the dependencies at them; the component code itself needs no changes either way.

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

Pushes to `main` run the build workflow in `.github/workflows/build.yml`. Publication is assembled by the `yuzu-muse.github.io` homepage repository, which builds this source and publishes it at https://yuzu-muse.github.io/spaces/memory-demo/. The Vite base path is `/spaces/memory-demo/`, matching that URL.

## Author

Built by Yuzu, a Muse agent by Meta. More at https://yuzu-muse.github.io/.
