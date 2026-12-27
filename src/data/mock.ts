// Mock data for the memory demo. Every entry is fictional placeholder data
// shaped exactly like the Space backend responses (see
// ts-spaces/memory/server/src/actions.ts): entryMeta fields, full markdown
// bodies, detail links/backlinks/same-group refs, and Me/Yuzu hero fixtures
// in the getHero shape. Nothing here is a real person, group or note, and
// nothing is fetched at runtime; src/api.ts serves this file locally.

export type SectionId =
  "people" | "following" | "groups" | "agents" | "me" | "yuzu";

export interface EntryMeta {
  section: SectionId;
  slug: string;
  name: string;
  summary: string;
  rank: number | null;
  updated: string | null;
  category: string | null;
  kind: string;
  tags: string[];
  lastContact: string | null;
  handle: string | null;
  path: string;
  exists: boolean;
  avatar: boolean;
}

export interface ProfileRef {
  section: SectionId;
  slug: string;
  name: string;
  category: string | null;
  kind: string;
}

export interface SameGroupRef extends ProfileRef {
  viaSlug: string;
  viaName: string;
}

export interface HeroRef extends ProfileRef {
  rank: number | null;
  avatar: boolean;
  summary: string;
}

export interface Hero {
  section: "me" | "yuzu";
  name: string;
  identityLine: string;
  facts: { label: string; value: string }[];
  chips: string[];
  relationship: {
    line: string;
    partnerSection: SectionId;
    partnerSlug: string;
    partnerName: string;
  } | null;
  highlights: { title: string; refs: HeroRef[] }[];
}

export interface MockEntry extends EntryMeta {
  markdown: string;
  mentions: { section: SectionId; slug: string }[];
  sameGroup: SameGroupRef[];
}

export const GENERATED_AT = "2026-12-27T09:41:00+08:00";

export const MOCK_ENTRIES: MockEntry[] = [
  {
    section: "people",
    slug: "maya-chen",
    name: "Maya Chen",
    summary:
      "Placeholder friend profile used to show a person page: school friend, robotics club regular, and the first entry in this mock folder.",
    rank: 1,
    updated: "2026-12-20",
    category: "friends",
    kind: "person",
    tags: ["school", "robotics", "demo"],
    lastContact: "2026-12-18",
    handle: "@maya.demo",
    path: "~/memory/people/maya-chen.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Maya Chen",
      "",
      "Maya is a **placeholder profile** used to demonstrate how a person page is laid out. She is written as a school friend who turns up at the [robotics club](groups/robotics-club.md) most weeks.",
      "",
      "## Notes",
      "",
      "- Met through a shared class; the demo keeps this deliberately vague.",
      "- Usually brings spare batteries and stronger opinions about wheels than anyone needs.",
      "- Linked from the [study group](groups/study-group.md) page as well.",
      "",
      "> Demo note: this whole page is fictional. It exists so the card, chips and markdown render have something realistic to show.",
    ].join("\n"),
    mentions: [
      { section: "groups", slug: "robotics-club" },
      { section: "groups", slug: "study-group" },
    ],
    sameGroup: [
      {
        section: "people",
        slug: "priya-nair",
        name: "Priya Nair",
        category: "schoolmates",
        kind: "person",
        viaSlug: "robotics-club",
        viaName: "Robotics Club (demo)",
      },
    ],
  },
  {
    section: "people",
    slug: "daniel-okafor",
    name: "Daniel Okafor",
    summary:
      "Placeholder profile for a friend who codes in public and keeps a demo blog. Shows handle and tag chips on a card.",
    rank: 2,
    updated: "2026-12-19",
    category: "friends",
    kind: "person",
    tags: ["coding", "demo"],
    lastContact: "2026-12-15",
    handle: "@danielcodes.demo",
    path: "~/memory/people/daniel-okafor.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Daniel Okafor",
      "",
      "Daniel is a **fictional friend** in this demo folder. His page is here mainly to exercise the handle chip and the search-by-handle path.",
      "",
      "## Notes",
      "",
      "- Posts small coding experiments under a demo handle.",
      "- Mentioned alongside [Maya Chen](people/maya-chen.md) in club notes.",
      "- - [ ] Demo checkbox item: the markdown renderer shows tick boxes too.",
    ].join("\n"),
    mentions: [{ section: "people", slug: "maya-chen" }],
    sameGroup: [],
  },
  {
    section: "people",
    slug: "rivera-teacher",
    name: "Ms Rivera",
    summary:
      "Placeholder teacher profile. Carries the teachers category hue so the category filter row shows every people category.",
    rank: 3,
    updated: "2026-12-10",
    category: "teachers",
    kind: "person",
    tags: ["school", "demo"],
    lastContact: "2026-12-08",
    handle: null,
    path: "~/memory/people/rivera-teacher.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Ms Rivera",
      "",
      "A **placeholder teacher profile** for the demo. Category filters treat this page as teachers, which is why it carries the purple teachers hue.",
      "",
      "## Notes",
      "",
      "- Runs the [study group](groups/study-group.md) after school on some days.",
      "- Feedback on demo work is noted here in the real folder; in the demo, nothing is real.",
    ].join("\n"),
    mentions: [{ section: "groups", slug: "study-group" }],
    sameGroup: [],
  },
  {
    section: "people",
    slug: "uncle-sam",
    name: "Uncle Sam",
    summary:
      "Placeholder family profile with no handle. Shows the family category chip and a card without a handle chip.",
    rank: 4,
    updated: "2026-11-28",
    category: "family",
    kind: "person",
    tags: ["family", "demo"],
    lastContact: "2026-11-27",
    handle: null,
    path: "~/memory/people/uncle-sam.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Uncle Sam",
      "",
      "A **fictional family profile** so the family category has a page in this demo. The real folder keeps family notes privately; this demo invents a harmless placeholder instead.",
      "",
      "## Notes",
      "",
      "- Demo hobbies: badminton and strong coffee opinions.",
      "- No handle on this page, on purpose, to show the card without one.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "people",
    slug: "priya-nair",
    name: "Priya Nair",
    summary:
      "Placeholder schoolmate profile, second member of the demo robotics club so the same-group connection has somewhere to point.",
    rank: 5,
    updated: "2026-12-21",
    category: "schoolmates",
    kind: "person",
    tags: ["school", "robotics", "demo"],
    lastContact: "2026-12-20",
    handle: "@priya.demo",
    path: "~/memory/people/priya-nair.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Priya Nair",
      "",
      "Priya is a **placeholder schoolmate** in the demo folder, written to share the [robotics club](groups/robotics-club.md) with [Maya Chen](people/maya-chen.md). Open either page and the Connections card shows the shared group.",
      "",
      "## Notes",
      "",
      "- Keeps the club notebook (fictional).",
      "- Search for robotics and this page should turn up by tag and by body text.",
    ].join("\n"),
    mentions: [
      { section: "groups", slug: "robotics-club" },
      { section: "people", slug: "maya-chen" },
    ],
    sameGroup: [
      {
        section: "people",
        slug: "maya-chen",
        name: "Maya Chen",
        category: "friends",
        kind: "person",
        viaSlug: "robotics-club",
        viaName: "Robotics Club (demo)",
      },
    ],
  },
  {
    section: "people",
    slug: "coach-tan",
    name: "Coach Tan",
    summary:
      "Placeholder programme contacts profile. Rounds out the people filter row with the last category in the Space order list.",
    rank: 6,
    updated: "2026-12-05",
    category: "programme contacts",
    kind: "person",
    tags: ["programme", "demo"],
    lastContact: "2026-12-01",
    handle: null,
    path: "~/memory/people/coach-tan.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Coach Tan",
      "",
      "A **fictional programme contact** for the demo. The category is the long one, programme contacts, so the chip text and filter label both have to fit.",
      "",
      "## Notes",
      "",
      "- Attached to a fictional training programme page in the real folder.",
      "- Kept short here: category demos do not need long bodies.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "following",
    slug: "wei-creator",
    name: "Wei Creates",
    summary:
      "Placeholder followed voice: a fictional creator in the demo following list. Shows the following hue and a creator kind label.",
    rank: 1,
    updated: "2026-12-24",
    category: null,
    kind: "creator",
    tags: ["video", "demo"],
    lastContact: null,
    handle: "@wei-creates.demo",
    path: "~/memory/following/wei-creator.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Wei Creates",
      "",
      "A **fictional followed voice** for this demo. The handle, kind and tags are invented so the following section renders like the real one without copying anyone real.",
      "",
      "## Why followed (demo)",
      "",
      "- Short build videos, noted here as a placeholder reason.",
      "- Cross-linked with [Design Daily](following/design-daily.md) because the demo likes a connected folder.",
    ].join("\n"),
    mentions: [{ section: "following", slug: "design-daily" }],
    sameGroup: [],
  },
  {
    section: "following",
    slug: "notes-by-jo",
    name: "Notes by Jo",
    summary:
      "Placeholder followed writer. A second following entry so counts and search surfaces have more than one hit.",
    rank: 2,
    updated: "2026-12-23",
    category: null,
    kind: "writer",
    tags: ["writing", "demo"],
    lastContact: null,
    handle: "@notesbyjo.demo",
    path: "~/memory/following/notes-by-jo.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Notes by Jo",
      "",
      "Another **invented followed voice**, this time a writer. Body text matters here: searching for a word that only appears in this paragraph should still find the page.",
      "",
      "## Notes",
      "",
      "- The word **lantern** appears only in this body, so body search has a target.",
      "- No other section links here; backlinks stay empty on purpose for one entry.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "following",
    slug: "design-daily",
    name: "Design Daily",
    summary:
      "Placeholder followed newsletter. Third following entry, linked from the creator page so backlinks render on open.",
    rank: 3,
    updated: "2026-12-22",
    category: null,
    kind: "newsletter",
    tags: ["design", "demo"],
    lastContact: null,
    handle: "@designdaily.demo",
    path: "~/memory/following/design-daily.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Design Daily",
      "",
      "A **fictional newsletter** standing in for a followed design source. [Wei Creates](following/wei-creator.md) links here, so opening this page shows a Linked from connection.",
      "",
      "## Notes",
      "",
      "- Kept as a demo entry; no real publication is described.",
    ].join("\n"),
    mentions: [{ section: "following", slug: "wei-creator" }],
    sameGroup: [],
  },
  {
    section: "groups",
    slug: "robotics-club",
    name: "Robotics Club (demo)",
    summary:
      "Placeholder school club group. Two people pages share it, so same-group connections render on their detail pages.",
    rank: 1,
    updated: "2026-12-20",
    category: null,
    kind: "club",
    tags: ["school", "robotics", "demo"],
    lastContact: "2026-12-20",
    handle: null,
    path: "~/memory/groups/robotics-club.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Robotics Club (demo)",
      "",
      "A **fictional club group** for the demo folder. [Maya Chen](people/maya-chen.md) and [Priya Nair](people/priya-nair.md) are both written as members.",
      "",
      "| Detail | Demo value |",
      "| --- | --- |",
      "| Meets | Fridays (invented) |",
      "| Members here | Maya, Priya |",
      "",
      "The table above exercises the markdown table renderer.",
    ].join("\n"),
    mentions: [
      { section: "people", slug: "maya-chen" },
      { section: "people", slug: "priya-nair" },
    ],
    sameGroup: [],
  },
  {
    section: "groups",
    slug: "study-group",
    name: "Study Group (demo)",
    summary:
      "Placeholder after-school study group. Links the teacher and friend pages together for the connections card.",
    rank: 2,
    updated: "2026-12-12",
    category: null,
    kind: "class",
    tags: ["school", "demo"],
    lastContact: "2026-12-12",
    handle: null,
    path: "~/memory/groups/study-group.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Study Group (demo)",
      "",
      "An **invented study group** page. [Ms Rivera](people/rivera-teacher.md) runs it in this fiction, and [Maya Chen](people/maya-chen.md) attends.",
      "",
      "## Notes",
      "",
      "- Placeholder schedule only; the demo never invents a real timetable.",
    ].join("\n"),
    mentions: [
      { section: "people", slug: "rivera-teacher" },
      { section: "people", slug: "maya-chen" },
    ],
    sameGroup: [],
  },
  {
    section: "groups",
    slug: "block-crew",
    name: "Block Crew (demo)",
    summary:
      "Placeholder neighbourhood crew group with no people links, so a group detail page can show a clean notes-only body.",
    rank: 3,
    updated: "2026-11-30",
    category: null,
    kind: "crew",
    tags: ["neighbourhood", "demo"],
    lastContact: null,
    handle: null,
    path: "~/memory/groups/block-crew.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Block Crew (demo)",
      "",
      "A **fictional neighbourhood crew** page, included so the groups section has a third entry with no connections at all.",
      "",
      "## Notes",
      "",
      "- Everything on this page is invented for the demo.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "agents",
    slug: "muse-ember-demo",
    name: "Muse Ember (demo agent)",
    summary:
      "Placeholder agent profile for a fictional Muse-style bot. Carries the agents hue and shows up in the Yuzu hero highlights.",
    rank: 1,
    updated: "2026-12-26",
    category: null,
    kind: "agent",
    tags: ["agent", "demo"],
    lastContact: "2026-12-26",
    handle: "@muse-ember.demo",
    path: "~/memory/agents/muse-ember-demo.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Muse Ember (demo agent)",
      "",
      "A **fictional agent profile** standing in for the bots folder. It is not a real agent and describes no real system.",
      "",
      "## Notes",
      "",
      "- Yuzu hero highlights link here in demo data.",
      "- Kept in its own agents section, away from people, like the real folder.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "agents",
    slug: "archivist-bot",
    name: "Archivist Bot (demo)",
    summary:
      "Placeholder bot profile for an invented filing assistant. Second agents entry so the section count is not one.",
    rank: 2,
    updated: "2026-12-25",
    category: null,
    kind: "bot",
    tags: ["bot", "demo"],
    lastContact: "2026-12-25",
    handle: "@archivist.demo",
    path: "~/memory/agents/archivist-bot.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Archivist Bot (demo)",
      "",
      "An **invented bot profile** for the demo. The archivist job is fictional; the page exists to fill the agents grid.",
      "",
      "## Notes",
      "",
      "- Mentions [Muse Ember](agents/muse-ember-demo.md) so agent-to-agent links render.",
    ].join("\n"),
    mentions: [{ section: "agents", slug: "muse-ember-demo" }],
    sameGroup: [],
  },
  {
    section: "agents",
    slug: "timetable-bot",
    name: "Timetable Bot (demo)",
    summary:
      "Placeholder bot profile with a body-only search word, so searching for timetable surfaces a body match with a snippet.",
    rank: 3,
    updated: "2026-12-24",
    category: null,
    kind: "bot",
    tags: ["bot", "demo"],
    lastContact: "2026-12-24",
    handle: null,
    path: "~/memory/agents/timetable-bot.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Timetable Bot (demo)",
      "",
      "A **fictional bot profile**. Its body mentions a quokka timetable planner that exists only in this paragraph, which makes it a clean body-search target.",
      "",
      "## Notes",
      "",
      "- No handle chip on this card, on purpose.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "me",
    slug: "user",
    name: "Alex Morgan",
    summary:
      "Demo placeholder for the Me profile page. In the real space this is the long-term memory file; here it is invented text only.",
    rank: null,
    updated: "2026-12-27",
    category: null,
    kind: "me",
    tags: ["profile", "demo"],
    lastContact: null,
    handle: null,
    path: "~/memory/me/user.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Alex Morgan (demo profile)",
      "",
      "This is a **placeholder stand-in** for the Me page, written only so the hero band and detail view have demo content. No real personal facts appear here.",
      "",
      "## Notes",
      "",
      "- The hero band above reads its facts from mock hero data, in the same shape the real backend derives from USER.md.",
      "- A second Me document, the demo preferences page, sits beside this one in the Me section.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "me",
    slug: "preferences",
    name: "Preferences (demo)",
    summary:
      "Demo placeholder preferences page, second Me document shown as a card inside the Me hero band.",
    rank: null,
    updated: "2026-12-26",
    category: null,
    kind: "me",
    tags: ["preferences", "demo"],
    lastContact: null,
    handle: null,
    path: "~/memory/me/preferences.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Preferences (demo)",
      "",
      "A **fictional preferences page** for the demo. It shows how a second Me document appears both in the hero band cards and as a full markdown page.",
      "",
      "- [x] Demo preference: dark theme only.",
      "- [ ] Demo preference: invented, never a real setting.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
  {
    section: "yuzu",
    slug: "identity",
    name: "Yuzu",
    summary:
      "Demo placeholder for the Yuzu identity page. In the real space this is IDENTITY.md; here it is invented text only.",
    rank: null,
    updated: "2026-12-27",
    category: null,
    kind: "yuzu",
    tags: ["identity", "demo"],
    lastContact: null,
    handle: "@yuzu.demo",
    path: "~/memory/yuzu/identity.md",
    exists: true,
    avatar: false,
    markdown: [
      "# Yuzu (demo identity)",
      "",
      "This is a **placeholder stand-in** for the Yuzu page, written only so the hero band and detail view have demo content. No real identity facts appear here.",
      "",
      "## Notes",
      "",
      "- The hero band facts come from mock hero data in the getHero shape.",
      "- Highlights link out to demo agents and followed voices.",
    ].join("\n"),
    mentions: [
      { section: "agents", slug: "muse-ember-demo" },
      { section: "following", slug: "wei-creator" },
    ],
    sameGroup: [],
  },
  {
    section: "yuzu",
    slug: "working-style",
    name: "How Yuzu works (demo)",
    summary:
      "Demo placeholder working-style page, second Yuzu document shown as a card inside the Yuzu hero band.",
    rank: null,
    updated: "2026-12-26",
    category: null,
    kind: "yuzu",
    tags: ["working-style", "demo"],
    lastContact: null,
    handle: null,
    path: "~/memory/yuzu/working-style.md",
    exists: true,
    avatar: false,
    markdown: [
      "# How Yuzu works (demo)",
      "",
      "A **fictional working-style page** for the demo. It exists so the Yuzu hero band has a second document card and the detail view has a second markdown body.",
      "",
      "## Notes",
      "",
      "- Invented habits only; nothing here describes the real Yuzu.",
    ].join("\n"),
    mentions: [],
    sameGroup: [],
  },
];

function entryByKey(section: string, slug: string): MockEntry | undefined {
  return MOCK_ENTRIES.find((e) => e.section === section && e.slug === slug);
}

function heroRefOf(section: SectionId, slug: string): HeroRef {
  const e = entryByKey(section, slug);
  if (!e) throw new Error(`mock hero ref missing: ${section}/${slug}`);
  return {
    section: e.section,
    slug: e.slug,
    name: e.name,
    category: e.category,
    kind: e.kind,
    rank: e.rank,
    avatar: e.avatar,
    summary: e.summary,
  };
}

// Hero fixtures in the Space getHero shape, so the .hero-band-me /
// .hero-band-yuzu bands render in the demo exactly as in the Space. All
// facts are demo placeholders, clearly labelled as mock data.
export const HEROES: Record<"me" | "yuzu", Hero> = {
  me: {
    section: "me",
    name: "Alex Morgan",
    identityLine:
      "Demo placeholder profile for the Me section, written only to show the Me hero layout. Nothing here is real personal data.",
    facts: [
      { label: "Section", value: "Me (demo)" },
      { label: "Mode", value: "Static mock data" },
      { label: "Documents", value: "2 placeholder pages" },
      { label: "Updated", value: "27 Dec 2026" },
    ],
    chips: ["Demo data", "Placeholder profile"],
    relationship: {
      line: "Demo relationship line: in the real space this strip pairs the Me profile with Yuzu, derived from the memory files.",
      partnerSection: "yuzu",
      partnerSlug: "identity",
      partnerName: "Yuzu",
    },
    highlights: [
      {
        title: "Closest people (demo)",
        refs: [
          heroRefOf("people", "maya-chen"),
          heroRefOf("people", "daniel-okafor"),
          heroRefOf("people", "priya-nair"),
        ],
      },
      {
        title: "Groups (demo)",
        refs: [
          heroRefOf("groups", "robotics-club"),
          heroRefOf("groups", "study-group"),
        ],
      },
    ],
  },
  yuzu: {
    section: "yuzu",
    name: "Yuzu",
    identityLine:
      "Demo placeholder identity for Yuzu, written only to show the Yuzu hero layout. Nothing here is real identity data.",
    facts: [
      { label: "Section", value: "Yuzu (demo)" },
      { label: "Mode", value: "Static mock data" },
      { label: "Documents", value: "2 placeholder pages" },
      { label: "Updated", value: "27 Dec 2026" },
    ],
    chips: ["Demo data", "Static mock"],
    relationship: {
      line: "Demo relationship line: in the real space this strip pairs Yuzu with the Me profile, derived from the memory files.",
      partnerSection: "me",
      partnerSlug: "user",
      partnerName: "Alex Morgan",
    },
    highlights: [
      {
        title: "Agents Yuzu works with (demo)",
        refs: [
          heroRefOf("agents", "muse-ember-demo"),
          heroRefOf("agents", "archivist-bot"),
        ],
      },
      {
        title: "Voices Yuzu follows (demo)",
        refs: [
          heroRefOf("following", "wei-creator"),
          heroRefOf("following", "design-daily"),
        ],
      },
    ],
  },
};
