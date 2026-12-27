// Mock seam for the demo. This file keeps the exact surface the Space App
// calls (getIndex, search, getEntry, getHero, getAvatar, health, with
// Space-shaped responses) but serves src/data/mock.ts locally instead of
// POSTing to the Space backend. The App therefore stays copy-paste from
// ts-spaces/memory/client/src/App.tsx; only this file differs from the
// Space src/api.ts, which creates an action client against the server.

import {
  GENERATED_AT,
  HEROES,
  MOCK_ENTRIES,
  type EntryMeta,
  type Hero,
  type MockEntry,
  type ProfileRef,
  type SectionId,
} from "./data/mock";

export type ApiResponse<
  TApi extends Record<string, (...args: never[]) => unknown>,
  TKey extends keyof TApi,
> = Awaited<ReturnType<TApi[TKey]>>;

const SECTIONS: SectionId[] = [
  "people",
  "following",
  "groups",
  "agents",
  "me",
  "yuzu",
];

function metaOf(e: MockEntry): EntryMeta {
  return {
    section: e.section,
    slug: e.slug,
    name: e.name,
    summary: e.summary,
    rank: e.rank,
    updated: e.updated,
    category: e.category,
    kind: e.kind,
    tags: e.tags,
    lastContact: e.lastContact,
    handle: e.handle,
    path: e.path,
    exists: e.exists,
    avatar: e.avatar,
  };
}

function refOf(e: MockEntry): ProfileRef {
  return {
    section: e.section,
    slug: e.slug,
    name: e.name,
    category: e.category,
    kind: e.kind,
  };
}

function findEntry(section: string, slug: string): MockEntry | undefined {
  return MOCK_ENTRIES.find((e) => e.section === section && e.slug === slug);
}

const getIndex = async (_args: Record<string, never>) => {
  const sections = Object.fromEntries(
    SECTIONS.map((id) => [
      id,
      MOCK_ENTRIES.filter((e) => e.section === id).map(metaOf),
    ]),
  ) as Record<SectionId, EntryMeta[]>;
  return { generatedAt: GENERATED_AT, sections };
};

type SearchResult = EntryMeta & {
  snippet: string;
  matchIn: "name" | "summary" | "tags" | "body";
};

const search = async (args: { q: string }) => {
  const q = args.q.trim().toLowerCase();
  const results: SearchResult[] = [];
  if (!q) return { query: args.q, results };
  for (const e of MOCK_ENTRIES) {
    const inName = e.name.toLowerCase().includes(q);
    const inSummary = e.summary.toLowerCase().includes(q);
    const inTags =
      e.tags.some((t) => t.toLowerCase().includes(q)) ||
      (e.category?.toLowerCase().includes(q) ?? false) ||
      e.kind.toLowerCase().includes(q) ||
      (e.handle?.toLowerCase().includes(q) ?? false);
    const bodyLine = e.markdown
      .split("\n")
      .find((line) => line.toLowerCase().includes(q));
    if (!inName && !inSummary && !inTags && !bodyLine) continue;
    let snippet = e.summary;
    let matchIn: SearchResult["matchIn"] = "summary";
    if (inName) {
      matchIn = "name";
    } else if (inSummary) {
      matchIn = "summary";
    } else if (inTags) {
      matchIn = "tags";
    } else if (bodyLine) {
      matchIn = "body";
      const plain = bodyLine.replace(/[#>*`\u005b\u005d()]/g, "").trim();
      snippet =
        plain.length > 160 ? `${plain.slice(0, 157).trimEnd()}...` : plain;
    }
    results.push({ ...metaOf(e), snippet, matchIn });
  }
  return { query: args.q, results };
};

const getEntry = async (args: { section: SectionId; slug: string }) => {
  const e = findEntry(args.section, args.slug);
  if (!e) return { entry: null };
  const links = e.mentions
    .map((m) => findEntry(m.section, m.slug))
    .filter((x): x is MockEntry => !!x)
    .map(refOf);
  const backlinks = MOCK_ENTRIES.filter((other) =>
    other.mentions.some((m) => m.section === e.section && m.slug === e.slug),
  ).map(refOf);
  return {
    entry: {
      ...metaOf(e),
      markdown: e.markdown,
      links,
      backlinks,
      sameGroup: e.sameGroup,
    },
  };
};

const getHero = async (args: { section: "me" | "yuzu" }): Promise<Hero> => {
  return HEROES[args.section];
};

// Demo has no avatar files; the Space App only calls this for entries with
// avatar: true, and every mock entry sets false, so this always resolves
// to the monogram fallback. Kept so the api surface matches the Space.
const getAvatar = async (_args: { slug: string }) => {
  return { dataUrl: null as string | null };
};

const health = async (_args: Record<string, never>) => {
  return { ok: true };
};

export const api = {
  getIndex,
  search,
  getEntry,
  getHero,
  getAvatar,
  health,
};
