import { useEffect, useMemo, useRef, useState } from "react";
import {
  keepPreviousData,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  ArrowLeft,
  ArrowLeftRight,
  AtSign,
  Bot,
  CalendarCheck,
  CalendarClock,
  CircleUserRound,
  FileText,
  GitBranch,
  Home,
  Link2,
  NotebookText,
  RefreshCw,
  Rss,
  Search,
  SearchX,
  ServerOff,
  Sparkles,
  Tags,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { cn } from "cn";
import { api, type ApiResponse } from "./api";
import { Badge } from "./components/ui/badge";
import { Button, buttonVariants } from "./components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./components/ui/empty";
import { Input } from "./components/ui/input";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "./components/ui/item";
import { Separator } from "./components/ui/separator";
import { Skeleton } from "./components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Markdown, type Section } from "./lib/markdown";

type Index = ApiResponse<typeof api, "getIndex">;
type Entry = Index["sections"]["people"][number];
type AnyEntry = Entry & { snippet?: string; matchIn?: string };
type DetailEntry = ApiResponse<typeof api, "getEntry">["entry"];
type Hero = ApiResponse<typeof api, "getHero">;
type Sort = "rank" | "recent" | "name";
type RefLike = {
  section: Section;
  slug: string;
  name: string;
  category: string | null;
  kind: string;
};

const SECTIONS: {
  id: Section;
  label: string;
  icon: typeof Users;
  blurb: string;
}[] = [
  {
    id: "people",
    label: "People",
    icon: Users,
    blurb: "Humans Yuzu keeps a page on, closest first.",
  },
  {
    id: "following",
    label: "Following",
    icon: Rss,
    blurb: "Online voices Kang Yi follows, closest first.",
  },
  {
    id: "groups",
    label: "Groups",
    icon: UsersRound,
    blurb: "Classes, crews and communities.",
  },
  {
    id: "agents",
    label: "Agents",
    icon: Bot,
    blurb: "Bots and other Muses, in their own folder.",
  },
  {
    id: "me",
    label: "Me",
    icon: CircleUserRound,
    blurb: "Your profile and the long-term memory file.",
  },
  {
    id: "yuzu",
    label: "Yuzu",
    icon: Sparkles,
    blurb: "Who Yuzu is and how Yuzu works.",
  },
];

const CATEGORY_ORDER = [
  "friends",
  "family",
  "schoolmates",
  "teachers",
  "programme contacts",
];
const NONE_CATEGORY = "__none__";

// Demo restore key: versioned and namespaced so it cannot collide with
// the old theme preference key ("theme") or a Space session key.
const SESSION_KEY = "memory-demo:session:v1";
const SESSION_MAX_AGE_MS = 30 * 24 * 60 * 60 * 1000;
type MemorySession = {
  section: Section;
  query: string;
  sort: Sort;
  catSel: string[];
  tagSel: string[];
  open: { section: Section; slug: string } | null;
};

function parseSession(raw: string | null): MemorySession | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as {
      v?: unknown;
      savedAt?: unknown;
      state?: Partial<MemorySession>;
    };
    if (parsed.v !== 1 || typeof parsed.savedAt !== "number") return null;
    if (Date.now() - parsed.savedAt > SESSION_MAX_AGE_MS) return null;
    if (parsed.savedAt > Date.now()) return null;
    const s = parsed.state;
    if (!s || typeof s !== "object") return null;
    const section = SECTIONS.some((x) => x.id === s.section)
      ? (s.section as Section)
      : "people";
    const sort = s.sort === "recent" || s.sort === "name" ? s.sort : "rank";
    const strArr = (v: unknown) =>
      Array.isArray(v)
        ? v.filter((x): x is string => typeof x === "string").slice(0, 50)
        : [];
    let open: MemorySession["open"] = null;
    const rawOpen = s.open as { section?: unknown; slug?: unknown } | null;
    if (
      rawOpen &&
      typeof rawOpen.slug === "string" &&
      SECTIONS.some((x) => x.id === rawOpen.section)
    ) {
      open = { section: rawOpen.section as Section, slug: rawOpen.slug };
    }
    return {
      section: open?.section ?? section,
      query: typeof s.query === "string" ? s.query.slice(0, 200) : "",
      sort,
      catSel: strArr(s.catSel),
      tagSel: strArr(s.tagSel),
      open,
    };
  } catch {
    return null;
  }
}

function serializeSession(state: MemorySession): string {
  let value = JSON.stringify({ v: 1, savedAt: Date.now(), state });
  if (value.length <= 8192) return value;
  // Size tripwire: drop the long query first, then filters.
  value = JSON.stringify({
    v: 1,
    savedAt: Date.now(),
    state: { ...state, query: "" },
  });
  if (value.length <= 8192) return value;
  return JSON.stringify({
    v: 1,
    savedAt: Date.now(),
    state: { ...state, query: "", catSel: [], tagSel: [] },
  });
}

type HueKey =
  | "family"
  | "friends"
  | "teachers"
  | "programme"
  | "schoolmates"
  | "following"
  | "agents"
  | "groups"
  | "me"
  | "yuzu"
  | "neutral";

const HUE_TEXT: Record<HueKey, string> = {
  family: "text-cat-family",
  friends: "text-cat-friends",
  teachers: "text-cat-teachers",
  programme: "text-cat-programme",
  schoolmates: "text-cat-schoolmates",
  following: "text-cat-following",
  agents: "text-cat-agents",
  groups: "text-cat-groups",
  me: "text-cat-me",
  yuzu: "text-cat-yuzu",
  neutral: "text-muted-foreground",
};
const HUE_BG: Record<HueKey, string> = {
  family: "bg-cat-family/15",
  friends: "bg-cat-friends/15",
  teachers: "bg-cat-teachers/15",
  programme: "bg-cat-programme/15",
  schoolmates: "bg-cat-schoolmates/15",
  following: "bg-cat-following/15",
  agents: "bg-cat-agents/15",
  groups: "bg-cat-groups/15",
  me: "bg-cat-me/15",
  yuzu: "bg-cat-yuzu/15",
  neutral: "bg-secondary",
};
const HUE_BORDER: Record<HueKey, string> = {
  family: "border-cat-family/40",
  friends: "border-cat-friends/40",
  teachers: "border-cat-teachers/40",
  programme: "border-cat-programme/40",
  schoolmates: "border-cat-schoolmates/40",
  following: "border-cat-following/40",
  agents: "border-cat-agents/40",
  groups: "border-cat-groups/40",
  me: "border-cat-me/40",
  yuzu: "border-cat-yuzu/40",
  neutral: "border-border",
};
const HUE_BORDER_LEFT: Record<HueKey, string> = {
  family: "border-l-cat-family/40",
  friends: "border-l-cat-friends/40",
  teachers: "border-l-cat-teachers/40",
  programme: "border-l-cat-programme/40",
  schoolmates: "border-l-cat-schoolmates/40",
  following: "border-l-cat-following/40",
  agents: "border-l-cat-agents/40",
  groups: "border-l-cat-groups/40",
  me: "border-l-cat-me/40",
  yuzu: "border-l-cat-yuzu/40",
  neutral: "border-l-border",
};
const HUE_DOT: Record<HueKey, string> = {
  family: "bg-cat-family",
  friends: "bg-cat-friends",
  teachers: "bg-cat-teachers",
  programme: "bg-cat-programme",
  schoolmates: "bg-cat-schoolmates",
  following: "bg-cat-following",
  agents: "bg-cat-agents",
  groups: "bg-cat-groups",
  me: "bg-cat-me",
  yuzu: "bg-cat-yuzu",
  neutral: "bg-muted-foreground",
};

function hueKeyForCategory(category: string | null): HueKey {
  switch (category) {
    case "family":
      return "family";
    case "friends":
      return "friends";
    case "teachers":
      return "teachers";
    case "programme contacts":
      return "programme";
    case "schoolmates":
      return "schoolmates";
    default:
      return "neutral";
  }
}

function hueKeyFor(e: { section: string; category: string | null }): HueKey {
  if (e.section === "people" && e.category)
    return hueKeyForCategory(e.category);
  switch (e.section) {
    case "following":
      return "following";
    case "agents":
      return "agents";
    case "groups":
      return "groups";
    case "me":
      return "me";
    case "yuzu":
      return "yuzu";
    default:
      return "neutral";
  }
}

function titleCase(s: string): string {
  return s.replace(/\b\w/g, (c) => c.toUpperCase());
}

function kindLabel(e: { section: string; kind: string }): string {
  if (e.kind && e.kind !== e.section) return titleCase(e.kind);
  switch (e.section) {
    case "people":
      return "Person";
    case "following":
      return "Following";
    case "groups":
      return "Group";
    case "agents":
      return "Agent";
    case "me":
      return "Me";
    case "yuzu":
      return "Yuzu";
    default:
      return titleCase(e.section);
  }
}

function formatDate(value: string | null): string {
  if (!value) return "no date";
  const d = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-SG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name: string): string {
  const words = name
    .replace(/[^A-Za-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  return ((words[0]?.[0] ?? "?") + (words[1]?.[0] ?? "")).toUpperCase();
}

// Cap concurrent avatar fetches: a full People grid fires one action per
// card, and the burst gets 503s from the actions route. Four at a time
// loads the same pictures without the pile-up.
let avatarActive = 0;
const avatarWaiters: (() => void)[] = [];
async function limitedAvatar<T>(fn: () => Promise<T>): Promise<T> {
  if (avatarActive >= 4)
    await new Promise<void>((resolve) => avatarWaiters.push(resolve));
  avatarActive++;
  try {
    return await fn();
  } finally {
    avatarActive--;
    avatarWaiters.shift()?.();
  }
}

function Avatar({
  slug,
  name,
  hasAvatar,
  hue,
  large = false,
  size,
}: {
  slug: string;
  name: string;
  hasAvatar: boolean;
  hue: HueKey;
  large?: boolean;
  size?: "card" | "detail";
}) {
  const avatar = useQuery({
    queryKey: ["memory-avatar", slug],
    queryFn: () => limitedAvatar(() => api.getAvatar({ slug })),
    enabled: hasAvatar,
    staleTime: Infinity,
  });
  const dataUrl = avatar.data?.dataUrl;
  const sizeCls = large
    ? "size-24 border-2 text-3xl sm:size-28"
    : size === "detail"
      ? "size-14 text-base"
      : size === "card"
        ? "size-10 text-xs"
        : "size-11 text-sm";
  if (hasAvatar && dataUrl) {
    return (
      <img
        src={dataUrl}
        alt=""
        className={`${sizeCls} shrink-0 rounded-full border object-cover ${HUE_BORDER[hue]}`}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-none border font-semibold ${sizeCls} ${HUE_BG[hue]} ${HUE_BORDER[hue]} ${HUE_TEXT[hue]}`}
    >
      {initials(name)}
    </span>
  );
}

function Chip({ hue, children }: { hue: HueKey; children: React.ReactNode }) {
  return (
    <Badge
      variant="outline"
      className={`h-auto max-w-full gap-1.5 py-0.5 ${HUE_BG[hue]} ${HUE_BORDER[hue]} ${HUE_TEXT[hue]}`}
    >
      <span
        aria-hidden
        className={`size-1.5 shrink-0 rounded-full ${HUE_DOT[hue]}`}
      />
      <span className="truncate">{children}</span>
    </Badge>
  );
}

function Highlighted({ text, query }: { text: string; query: string }) {
  const q = query.trim();
  if (!q) return <>{text}</>;
  const lower = text.toLowerCase();
  const needle = q.toLowerCase();
  const parts: React.ReactNode[] = [];
  let from = 0;
  let key = 0;
  for (;;) {
    const idx = lower.indexOf(needle, from);
    if (idx === -1) break;
    if (idx > from) parts.push(text.slice(from, idx));
    parts.push(
      <mark
        key={key++}
        className="rounded-none bg-primary/30 px-0.5 text-foreground"
      >
        {text.slice(idx, idx + needle.length)}
      </mark>,
    );
    from = idx + needle.length;
  }
  if (from < text.length) parts.push(text.slice(from));
  return parts.length ? <>{parts}</> : <>{text}</>;
}

function FilterChip({
  active,
  label,
  count,
  hue,
  onToggle,
}: {
  active: boolean;
  label: string;
  count?: number;
  hue?: HueKey;
  onToggle: () => void;
}) {
  const activeCls = hue
    ? `${HUE_BG[hue]} ${HUE_BORDER[hue]} ${HUE_TEXT[hue]}`
    : "border-primary bg-primary text-primary-foreground";
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={count !== undefined ? `${label}, ${count} entries` : label}
      onClick={onToggle}
      className={`flex min-h-11 shrink-0 items-center gap-1.5 rounded-none border px-3.5 text-sm transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none ${
        active
          ? activeCls
          : "border-border bg-card text-muted-foreground hover:text-foreground"
      }`}
    >
      {hue && (
        <span
          aria-hidden
          className={`size-2 shrink-0 rounded-full ${HUE_DOT[hue]}`}
        />
      )}
      <span>{label}</span>
      {count !== undefined && (
        <span className="font-mono text-[11px] opacity-70">{count}</span>
      )}
    </button>
  );
}

// Special-section treatment for Me and Yuzu: a warm gradient band with a
// large portrait monogram (no pfp file exists for either doc slug, and no
// portrait is invented), identity line, live fact tiles from the backend
// hero endpoint, and a paired Kang Yi <-> Yuzu strip. The landing variant
// adds document cards and ranked highlights; the detail variant is the
// band alone above the full markdown.
function HeroSection({
  section,
  docs,
  showHighlights = false,
  onOpenDoc,
  onPartner,
  navigate,
}: {
  section: "me" | "yuzu";
  docs?: AnyEntry[];
  showHighlights?: boolean;
  onOpenDoc?: (slug: string) => void;
  onPartner: (section: Section) => void;
  navigate: (section: Section, slug: string) => void;
}) {
  const heroQuery = useQuery({
    queryKey: ["memory-hero", section],
    queryFn: () => api.getHero({ section }),
    staleTime: 30_000,
  });
  const hero: Hero | undefined = heroQuery.data;
  const hue: HueKey = section === "me" ? "me" : "yuzu";
  const fallbackName = section === "me" ? "Kang Yi" : "Yuzu";
  const ownSlug = section === "me" ? "user" : "identity";
  const partner = hero?.relationship;
  const partnerHue: HueKey = section === "me" ? "yuzu" : "me";
  const personButton = (
    name: string,
    slug: string,
    buttonHue: HueKey,
    isPartner: boolean,
  ) =>
    isPartner ? (
      <button
        type="button"
        aria-label={`Open ${name}`}
        onClick={() => onPartner(partner!.partnerSection)}
        className="flex min-h-11 items-center gap-2 rounded-none pr-2 pl-1 text-sm font-medium transition-colors hover:bg-accent/70 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <Avatar slug={slug} name={name} hasAvatar={false} hue={buttonHue} />
        {name}
      </button>
    ) : (
      <span className="flex min-h-11 items-center gap-2 pr-2 pl-1 text-sm font-medium">
        <Avatar slug={slug} name={name} hasAvatar={false} hue={buttonHue} />
        {name}
      </span>
    );
  return (
    <>
      <section
        aria-label={`${fallbackName} hero`}
        className={`hero-band-${section} rounded-none border p-5 sm:p-8 ${HUE_BORDER[hue]}`}
      >
        {heroQuery.isPending ? (
          <div className="flex flex-col gap-4" aria-label="Loading hero">
            <Skeleton className="size-24 rounded-full bg-card sm:size-28" />
            <Skeleton className="h-7 w-48 bg-card" />
            <Skeleton className="h-5 w-full max-w-md bg-card" />
          </div>
        ) : heroQuery.isError ? (
          <div className="flex flex-col items-start gap-3">
            <Avatar
              slug={ownSlug}
              name={fallbackName}
              hasAvatar={false}
              hue={hue}
              large
            />
            <h2 className="text-3xl font-semibold tracking-tight">
              {fallbackName}
            </h2>
            <p className="text-sm text-muted-foreground">
              Hero facts could not load. The pages below still work.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void heroQuery.refetch()}
              className="min-h-11 rounded-none px-5"
            >
              Try again
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:items-start sm:text-left">
              <Avatar
                slug={ownSlug}
                name={hero?.name ?? fallbackName}
                hasAvatar={false}
                hue={hue}
                large
              />
              <div className="min-w-0 flex-1">
                <h2 className="text-3xl font-semibold tracking-tight">
                  {hero?.name ?? fallbackName}
                </h2>
                {hero?.identityLine && (
                  <p className="mx-auto mt-2 max-w-prose text-[15px] leading-relaxed text-foreground/85 sm:mx-0">
                    {hero.identityLine}
                  </p>
                )}
                {hero && hero.chips.length > 0 && (
                  <div className="mt-3 flex flex-wrap justify-center gap-1.5 sm:justify-start">
                    {hero.chips.map((c) => (
                      <Chip key={c} hue="yuzu">
                        {c}
                      </Chip>
                    ))}
                  </div>
                )}
              </div>
            </div>
            {hero && hero.facts.length > 0 && (
              <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
                {hero.facts.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-none border border-border bg-background/50 p-3.5"
                  >
                    <dt className="text-xs text-muted-foreground">{f.label}</dt>
                    <dd
                      className={`mt-1 leading-snug font-medium ${f.label === "Emoji" ? "text-2xl" : "text-[15px]"}`}
                    >
                      {f.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {partner && (
              <div className="mt-6 rounded-none border border-border bg-background/50 p-4">
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {section === "me" ? (
                    <>
                      {personButton(fallbackName, ownSlug, hue, false)}
                      <ArrowLeftRight
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      {personButton(
                        partner.partnerName,
                        partner.partnerSlug,
                        partnerHue,
                        true,
                      )}
                    </>
                  ) : (
                    <>
                      {personButton(
                        partner.partnerName,
                        partner.partnerSlug,
                        partnerHue,
                        true,
                      )}
                      <ArrowLeftRight
                        className="size-5 shrink-0 text-muted-foreground"
                        aria-hidden
                      />
                      {personButton(fallbackName, ownSlug, hue, false)}
                    </>
                  )}
                </div>
                <p className="mx-auto mt-3 max-w-prose text-center text-sm leading-relaxed text-muted-foreground">
                  {partner.line}
                </p>
              </div>
            )}
          </>
        )}
        {docs && docs.length > 0 && onOpenDoc && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {docs.map((d) => (
              <Item
                key={d.slug}
                variant="outline"
                render={
                  <button
                    type="button"
                    aria-label={`Open ${d.name}`}
                    onClick={() => onOpenDoc(d.slug)}
                  />
                }
                className="min-h-11 items-start bg-background/50 text-left hover:bg-accent/60"
              >
                <ItemMedia variant="icon">
                  <FileText
                    className="mt-0.5 size-5 text-muted-foreground"
                    aria-hidden
                  />
                </ItemMedia>
                <ItemContent className="min-w-0">
                  <ItemTitle className="text-sm">{d.name}</ItemTitle>
                  <span className="block truncate font-mono text-[11px] text-muted-foreground/70">
                    {d.path}
                  </span>
                  {d.summary && !/^Name:/.test(d.summary) && (
                    <ItemDescription className="text-sm leading-relaxed">
                      {d.summary}
                    </ItemDescription>
                  )}
                </ItemContent>
              </Item>
            ))}
          </div>
        )}
      </section>
      {showHighlights &&
        hero &&
        hero.highlights.map((group) => (
          <section key={group.title} aria-label={group.title} className="mt-8">
            <h3 className="text-base font-semibold tracking-tight">
              {group.title}
            </h3>
            <ItemGroup className="mt-3 grid gap-3 sm:grid-cols-2">
              {group.refs.map((r) => {
                const refHue = hueKeyFor(r);
                return (
                  <Item
                    key={`${r.section}-${r.slug}`}
                    variant="outline"
                    render={
                      <button
                        type="button"
                        aria-label={`Open ${r.name}`}
                        onClick={() => navigate(r.section, r.slug)}
                      />
                    }
                    className="min-h-11 items-start text-left hover:bg-accent/60"
                  >
                    <ItemMedia>
                      <Avatar
                        slug={r.slug}
                        name={r.name}
                        hasAvatar={r.avatar}
                        hue={refHue}
                      />
                    </ItemMedia>
                    <ItemContent className="min-w-0">
                      <ItemTitle className="max-w-full truncate text-sm">
                        {r.name}
                      </ItemTitle>
                      <span className="block truncate text-xs text-muted-foreground">
                        {r.rank !== null ? `#${r.rank} closest \u00b7 ` : ""}
                        {r.category ? titleCase(r.category) : kindLabel(r)}
                      </span>
                      {r.summary && (
                        <ItemDescription className="text-sm leading-relaxed">
                          {r.summary}
                        </ItemDescription>
                      )}
                    </ItemContent>
                  </Item>
                );
              })}
            </ItemGroup>
          </section>
        ))}
    </>
  );
}

export function App() {
  const queryClient = useQueryClient();
  const [section, setSection] = useState<Section>("people");
  const [query, setQuery] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [sort, setSort] = useState<Sort>("rank");
  const [catSel, setCatSel] = useState<string[]>([]);
  const [tagSel, setTagSel] = useState<string[]>([]);
  const [open, setOpen] = useState<{ section: Section; slug: string } | null>(
    null,
  );
  const touchedRef = useRef(false);
  const applyingRef = useRef(false);
  const firstRenderRef = useRef(true);
  const sessionReadyRef = useRef(false);
  const skipSaveRef = useRef(false);
  const restoredRef = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(query.trim()), 250);
    return () => clearTimeout(t);
  }, [query]);

  // Any post-mount state change that is not the restore-apply itself marks
  // the session as user-touched, so a late restore cannot overwrite it.
  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      return;
    }
    if (!applyingRef.current) touchedRef.current = true;
    applyingRef.current = false;
  }, [section, query, sort, catSel, tagSel, open]);

  const index = useQuery({
    queryKey: ["memory-index"],
    queryFn: () => api.getIndex({}),
    staleTime: 30_000,
  });

  const searching = debouncedQ.length > 0;
  const search = useQuery({
    queryKey: ["memory-search", debouncedQ],
    queryFn: () => api.search({ q: debouncedQ }),
    enabled: searching,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  const detail = useQuery({
    queryKey: ["memory-entry", open?.section, open?.slug],
    queryFn: () => api.getEntry({ section: open!.section, slug: open!.slug }),
    enabled: open !== null,
    staleTime: 30_000,
  });

  const sections = index.data?.sections;

  // One-shot restore (demo adaptation of the Space server session): read
  // the localStorage session once, validated against the mock index,
  // unless the user already changed something. parseSession enforces the
  // v1 shape and the 30-day expiry; the index check below drops open
  // slugs and cat/tag values the mock data no longer has.
  useEffect(() => {
    if (restoredRef.current) return;
    if (!sections && !index.isError) return;
    restoredRef.current = true;
    sessionReadyRef.current = true;
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(SESSION_KEY);
    } catch {
      raw = null;
    }
    const parsed = parseSession(raw);
    if (!parsed) return;
    if (touchedRef.current) return;
    let { catSel: nextCats, tagSel: nextTags, open: nextOpen } = parsed;
    if (sections) {
      const pool = parsed.query.trim()
        ? SECTIONS.flatMap((s) => sections[s.id])
        : sections[parsed.section];
      const validCats = new Set(pool.map((e) => e.category ?? NONE_CATEGORY));
      nextCats = nextCats.filter((c) => validCats.has(c));
      const validTags = new Set(pool.flatMap((e) => e.tags));
      nextTags = nextTags.filter((t) => validTags.has(t));
      if (nextOpen) {
        const wanted = nextOpen;
        if (!sections[wanted.section].some((e) => e.slug === wanted.slug)) {
          nextOpen = null;
        }
      }
    } else {
      nextCats = [];
      nextTags = [];
      nextOpen = null;
    }
    applyingRef.current = true;
    skipSaveRef.current = true;
    setSection(nextOpen?.section ?? parsed.section);
    setQuery(parsed.query);
    setSort(parsed.sort);
    setCatSel(nextCats);
    setTagSel(nextTags);
    setOpen(nextOpen);
    setTimeout(() => {
      skipSaveRef.current = false;
    }, 0);
  }, [sections, index.isError]);

  // Debounced save of the current session to localStorage; skipped for
  // the restore-apply itself so restoring never clobbers the stored blob.
  useEffect(() => {
    if (!sessionReadyRef.current) return;
    if (skipSaveRef.current) {
      skipSaveRef.current = false;
      return;
    }
    const t = setTimeout(() => {
      try {
        localStorage.setItem(
          SESSION_KEY,
          serializeSession({ section, query, sort, catSel, tagSel, open }),
        );
      } catch {
        // Storage full or blocked: the demo keeps working in memory.
      }
    }, 400);
    return () => clearTimeout(t);
  }, [section, query, sort, catSel, tagSel, open]);

  const total = sections
    ? SECTIONS.reduce((sum, s) => sum + sections[s.id].length, 0)
    : 0;
  const anyFilter = catSel.length > 0 || tagSel.length > 0;

  const clearFilters = () => {
    setCatSel([]);
    setTagSel([]);
  };
  const clearAll = () => {
    clearFilters();
    setQuery("");
  };

  const model = useMemo(() => {
    const empty = {
      visible: [] as AnyEntry[],
      catCounts: new Map<string, number>(),
      tagCounts: new Map<string, number>(),
      poolTotal: 0,
    };
    if (!sections) return empty;
    const all: AnyEntry[] = SECTIONS.flatMap(
      (s) => sections[s.id],
    ) as AnyEntry[];
    const searchHits: AnyEntry[] = searching
      ? ((search.data?.results ?? []) as unknown as AnyEntry[])
      : [];
    const kindPool = searching
      ? searchHits
      : all.filter((e) => e.section === section);
    const matchCat = (e: AnyEntry) =>
      !catSel.length || catSel.includes(e.category ?? NONE_CATEGORY);
    const matchTag = (e: AnyEntry) =>
      !tagSel.length || tagSel.some((t) => e.tags.includes(t));
    const catCounts = new Map<string, number>();
    for (const e of kindPool) {
      if (!matchTag(e)) continue;
      const c = e.section === "people" ? (e.category ?? NONE_CATEGORY) : null;
      if (c) catCounts.set(c, (catCounts.get(c) ?? 0) + 1);
    }
    const tagCounts = new Map<string, number>();
    for (const e of kindPool) {
      if (!matchCat(e)) continue;
      for (const t of e.tags) tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1);
    }
    const filtered = kindPool.filter((e) => matchCat(e) && matchTag(e));
    const sorted = [...filtered];
    if (sort === "recent") {
      sorted.sort((a, b) => (b.updated ?? "").localeCompare(a.updated ?? ""));
    } else if (sort === "name") {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      sorted.sort(
        (a, b) =>
          (a.rank ?? Number.MAX_SAFE_INTEGER) -
            (b.rank ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name),
      );
    }
    return {
      visible: sorted,
      catCounts,
      tagCounts,
      poolTotal: kindPool.length,
    };
  }, [sections, searching, search.data, section, catSel, tagSel, sort]);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["memory-index"] });
    void queryClient.invalidateQueries({ queryKey: ["memory-search"] });
    void queryClient.invalidateQueries({ queryKey: ["memory-entry"] });
  };

  const pickSection = (s: Section) => {
    setSection(s);
    setQuery("");
    setOpen(null);
  };

  const navigate = (s: Section, slug: string) => {
    setSection(s);
    setCatSel([]);
    setTagSel([]);
    setOpen({ section: s, slug });
  };

  const toggleCat = (c: string) =>
    setCatSel((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c],
    );
  const toggleTag = (t: string) =>
    setTagSel((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );

  const heroLanding =
    !searching &&
    catSel.length === 0 &&
    tagSel.length === 0 &&
    (section === "me" || section === "yuzu");
  const activeMeta = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0]!;
  const multiKind = searching;
  const categoriesShown = [...catSel];
  for (const c of model.catCounts.keys())
    if (!categoriesShown.includes(c)) categoriesShown.push(c);
  const orderedCats = [
    ...CATEGORY_ORDER.filter((c) => categoriesShown.includes(c)),
    ...categoriesShown
      .filter((c) => !CATEGORY_ORDER.includes(c) && c !== NONE_CATEGORY)
      .sort(),
    ...(categoriesShown.includes(NONE_CATEGORY) ? [NONE_CATEGORY] : []),
  ];
  const showCategories = searching || section === "people";
  const tagsShown = [...model.tagCounts.entries()].sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
  const title = searching ? "Search results" : activeMeta.label;
  const subtitle = searching
    ? `${model.visible.length} match${model.visible.length === 1 ? "" : "es"} across every kind, body included.${anyFilter ? " Filters are on." : ""}`
    : anyFilter
      ? `${model.visible.length} of ${model.poolTotal} shown.`
      : activeMeta.blurb;

  return (
    <div className="dark flex h-dvh flex-col overflow-hidden bg-background text-foreground">
      <div className="flex min-h-0 flex-1">
        {/* Desktop sidebar */}
        <aside className="m-0 hidden h-full min-h-0 w-60 shrink-0 flex-col gap-1 self-stretch overflow-y-auto border-r border-sidebar-border bg-sidebar px-3 pt-safe pb-safe text-sidebar-foreground lg:flex">
          <p className="px-3 pt-6 pb-2 text-xs font-medium text-muted-foreground">
            Memory folder
          </p>
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            const active = !searching && section === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-label={`${s.label}, ${sections?.[s.id].length ?? 0} entries`}
                onClick={() => pickSection(s.id)}
                className={`flex min-h-11 items-center gap-3 rounded-none px-3 text-left text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${active ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground" : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"}`}
              >
                <Icon className="size-4 shrink-0" aria-hidden />
                <span className="flex-1">{s.label}</span>
                <Badge
                  variant="secondary"
                  className="font-mono text-xs text-muted-foreground"
                >
                  {sections?.[s.id].length ?? "–"}
                </Badge>
              </button>
            );
          })}
          <Separator className="mt-auto mb-4 bg-sidebar-border" />
          {/* Demo chrome lives only here, beside the footer meta: the
              Space has no slim top bar to hang a Demo badge on. */}
          <div className="flex flex-col gap-2 px-3 pb-6">
            <p className="text-xs leading-relaxed text-muted-foreground">
              {index.data ? (
                <>{total} pages, mock data only</>
              ) : (
                "Loading mock data…"
              )}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">Demo</Badge>
              <a
                href="https://yuzu-muse.github.io/"
                title="Home"
                aria-label="Home"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "h-11 rounded-none px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Home data-icon="inline-start" aria-hidden />
                Home
              </a>
              <a
                href="https://github.com/yuzu-muse/memory-demo"
                title="GitHub"
                aria-label="GitHub"
                className={cn(
                  buttonVariants({ variant: "ghost", size: "sm" }),
                  "h-11 rounded-none px-3 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <GitBranch data-icon="inline-start" aria-hidden />
                GitHub
              </a>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Static demo with placeholder data. Nothing is read live from the
              memory folder.
            </p>
          </div>
        </aside>

        {/* Content column */}
        <main className="flex min-w-0 flex-1 flex-col">
          {open ? (
            <Detail
              entry={detail.data?.entry ?? null}
              loading={detail.isPending}
              error={detail.error}
              onBack={() => setOpen(null)}
              onRetry={() => void detail.refetch()}
              navigate={navigate}
              onSection={pickSection}
            />
          ) : (
            <>
              <header className="flex flex-col gap-3 px-4 pt-safe sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-3 pt-4">
                  <div className="flex min-w-0 flex-col gap-2">
                    <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                      {title}
                    </h1>
                    <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {subtitle}
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-muted-foreground">
                    <span className="sr-only">Sort</span>
                    <select
                      aria-label="Sort entries"
                      value={sort}
                      onChange={(e) => setSort(e.target.value as Sort)}
                      className="h-11 rounded-none border border-border bg-card px-2 text-sm text-foreground"
                    >
                      <option value="rank">Closest first</option>
                      <option value="recent">Recently updated</option>
                      <option value="name">Name A–Z</option>
                    </select>
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative min-w-0 flex-1">
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      aria-hidden
                    />
                    <Input
                      aria-label="Search people, following, groups and agents, including page text"
                      placeholder="Search by name, summary, tag or page text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      className="h-11 rounded-none pr-11 pl-9 text-base md:text-sm"
                    />
                    {query && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label="Clear search"
                        title="Clear search"
                        onClick={() => setQuery("")}
                        className="absolute top-1/2 right-1 size-11 shrink-0 -translate-y-1/2 rounded-none"
                      >
                        <X aria-hidden />
                      </Button>
                    )}
                  </div>
                  {index.data && (
                    <span className="hidden min-w-0 truncate text-sm font-normal text-muted-foreground sm:inline">
                      Updated{" "}
                      {new Date(index.data.generatedAt).toLocaleTimeString(
                        "en-SG",
                        { hour: "numeric", minute: "2-digit" },
                      )}
                    </span>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    title="Refresh from the memory folder"
                    aria-label="Refresh from the memory folder"
                    aria-busy={index.isFetching || search.isFetching}
                    onClick={refresh}
                    className="size-11 shrink-0 rounded-none"
                  >
                    <RefreshCw
                      className={
                        index.isFetching || search.isFetching
                          ? "animate-spin motion-reduce:animate-none"
                          : undefined
                      }
                      aria-hidden
                    />
                  </Button>
                </div>

                {/* Mobile and tablet section tabs (sidebar takes over at lg) */}
                <Tabs
                  value={section}
                  onValueChange={(v) => pickSection(v as Section)}
                  className="lg:hidden"
                >
                  <TabsList
                    aria-label="Memory sections"
                    className="w-full flex-nowrap justify-start overflow-x-auto"
                    style={{ height: "2.75rem" }}
                  >
                    {SECTIONS.map((s) => (
                      <TabsTrigger
                        key={s.id}
                        value={s.id}
                        aria-label={`${s.label}, ${sections?.[s.id].length ?? 0} entries`}
                        className="min-h-11 flex-none shrink-0 px-2.5 text-[13px] sm:flex-1"
                      >
                        {s.label}
                        <span className="font-mono text-[11px] opacity-70">
                          {sections?.[s.id].length ?? "\u2013"}
                        </span>
                      </TabsTrigger>
                    ))}
                  </TabsList>
                </Tabs>

                {/* Filters */}
                <div className="flex flex-col gap-2" aria-label="Filters">
                  {showCategories && orderedCats.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        Category
                      </span>
                      <div className="scrollbar-thin flex min-w-0 flex-1 gap-2 overflow-x-auto pb-0.5">
                        <FilterChip
                          active={catSel.length === 0}
                          label="All categories"
                          onToggle={() => setCatSel([])}
                        />
                        {orderedCats.map((c) => (
                          <FilterChip
                            key={c}
                            active={catSel.includes(c)}
                            label={
                              c === NONE_CATEGORY ? "No category" : titleCase(c)
                            }
                            count={model.catCounts.get(c)}
                            hue={hueKeyForCategory(
                              c === NONE_CATEGORY ? null : c,
                            )}
                            onToggle={() => toggleCat(c)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {tagsShown.length > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="shrink-0 text-xs font-medium text-muted-foreground">
                        Tags
                      </span>
                      <div className="scrollbar-thin flex min-w-0 flex-1 gap-2 overflow-x-auto pb-0.5">
                        {tagsShown.map(([t, n]) => (
                          <FilterChip
                            key={t}
                            active={tagSel.includes(t)}
                            label={t}
                            count={n}
                            onToggle={() => toggleTag(t)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-muted-foreground" role="status">
                      {model.visible.length}{" "}
                      {model.visible.length === 1 ? "entry" : "entries"}
                      {!searching && !heroLanding
                        ? ` in ${activeMeta.label}`
                        : ""}
                      {searching ? ` matching \u201c${debouncedQ}\u201d` : ""}
                    </p>
                    {(anyFilter || query) && (
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={clearAll}
                        className="min-h-11 shrink-0 rounded-none px-3 text-sm"
                      >
                        Clear all
                      </Button>
                    )}
                  </div>
                </div>
              </header>

              <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:px-8">
                {index.isPending ||
                (searching && search.isPending && !search.data) ? (
                  <div
                    className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
                    aria-label="Loading memory"
                  >
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} className="h-36 bg-card" />
                    ))}
                  </div>
                ) : index.error || (searching && search.error) ? (
                  <Empty className="mx-auto mt-10 max-w-md border border-border bg-card p-6">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <ServerOff aria-hidden />
                      </EmptyMedia>
                      <EmptyTitle>Cannot reach the memory folder</EmptyTitle>
                      <EmptyDescription className="text-sm leading-relaxed">
                        {(
                          (searching
                            ? search.error
                            : index.error) as Error | null
                        )?.message ?? "The backend did not answer."}
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      <Button
                        type="button"
                        onClick={() => void index.refetch()}
                        className="min-h-11 rounded-none px-5"
                      >
                        Try again
                      </Button>
                    </EmptyContent>
                  </Empty>
                ) : heroLanding && sections ? (
                  <HeroSection
                    section={section as "me" | "yuzu"}
                    docs={sections[section] as unknown as AnyEntry[]}
                    showHighlights
                    onOpenDoc={(slug) => navigate(section, slug)}
                    onPartner={pickSection}
                    navigate={navigate}
                  />
                ) : model.visible.length === 0 ? (
                  <Empty className="mx-auto mt-10 max-w-md border border-border bg-card p-6">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <SearchX aria-hidden />
                      </EmptyMedia>
                      <EmptyTitle>
                        {searching
                          ? `Nothing matches “${debouncedQ}”`
                          : anyFilter
                            ? "No pages fit these filters"
                            : "Nothing here yet"}
                      </EmptyTitle>
                      <EmptyDescription className="text-sm">
                        {searching
                          ? "Search covers names, summaries, tags and full page text in every kind."
                          : anyFilter
                            ? "Loosen a kind, category or tag filter to see more pages."
                            : "No pages in this section of the memory folder."}
                      </EmptyDescription>
                    </EmptyHeader>
                    {(searching || anyFilter) && (
                      <EmptyContent>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={clearAll}
                          className="min-h-11 rounded-none px-5"
                        >
                          Clear search and filters
                        </Button>
                      </EmptyContent>
                    )}
                  </Empty>
                ) : (
                  <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {model.visible.map((entry) => {
                      const hue = hueKeyFor(entry);
                      const showKind = entry.section !== "people" || multiKind;
                      const snippetHit =
                        searching && entry.matchIn === "body" && entry.snippet;
                      return (
                        <li key={`${entry.section}-${entry.slug}`}>
                          <button
                            type="button"
                            aria-label={`Open ${entry.name}`}
                            onClick={() => navigate(entry.section, entry.slug)}
                            className="h-full w-full rounded-none text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          >
                            <Card className="relative h-full gap-3 overflow-hidden py-4 pl-1 transition-colors hover:bg-accent/60">
                              <span
                                aria-hidden
                                className={`absolute inset-y-0 left-0 w-1 ${HUE_DOT[hue]}`}
                              />
                              <CardHeader className="gap-3">
                                <div className="flex items-start justify-between gap-3">
                                  <Avatar
                                    slug={entry.slug}
                                    name={entry.name}
                                    hasAvatar={entry.avatar}
                                    hue={hue}
                                    size="card"
                                  />
                                  <span className="flex shrink-0 items-center gap-1.5">
                                    {entry.rank !== null && (
                                      <Badge
                                        variant="secondary"
                                        className="font-mono text-xs text-muted-foreground"
                                      >
                                        #{entry.rank}
                                      </Badge>
                                    )}
                                    {entry.category ? (
                                      <Chip
                                        hue={hueKeyForCategory(entry.category)}
                                      >
                                        {titleCase(entry.category)}
                                      </Chip>
                                    ) : showKind ? (
                                      <Chip hue={hue}>{kindLabel(entry)}</Chip>
                                    ) : null}
                                  </span>
                                </div>
                                <CardTitle className="truncate text-base">
                                  <Highlighted
                                    text={entry.name}
                                    query={searching ? debouncedQ : ""}
                                  />
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="flex flex-1 flex-col gap-3">
                                {(entry.handle ||
                                  entry.tags.length > 0 ||
                                  (entry.category && showKind)) && (
                                  <span className="flex flex-wrap items-center gap-1.5">
                                    {entry.category && showKind && (
                                      <Chip hue={hue}>{kindLabel(entry)}</Chip>
                                    )}
                                    {entry.handle && (
                                      <Chip hue="neutral">
                                        <AtSign
                                          className="size-3"
                                          aria-hidden
                                        />
                                        {entry.handle}
                                      </Chip>
                                    )}
                                    {entry.tags.slice(0, 3).map((t) => (
                                      <Chip key={t} hue="neutral">
                                        {t}
                                      </Chip>
                                    ))}
                                    {entry.tags.length > 3 && (
                                      <Chip hue="neutral">
                                        +{entry.tags.length - 3}
                                      </Chip>
                                    )}
                                  </span>
                                )}
                                <CardDescription className="line-clamp-3 text-sm leading-relaxed">
                                  {entry.exists ? (
                                    snippetHit ? (
                                      <Highlighted
                                        text={entry.snippet ?? ""}
                                        query={debouncedQ}
                                      />
                                    ) : entry.summary ? (
                                      <Highlighted
                                        text={entry.summary}
                                        query={searching ? debouncedQ : ""}
                                      />
                                    ) : (
                                      "No summary on this page yet."
                                    )
                                  ) : (
                                    `Missing file: ${entry.path}`
                                  )}
                                </CardDescription>
                                <span className="mt-auto flex items-center justify-between gap-2">
                                  <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                                    <CalendarClock
                                      className="size-3.5 shrink-0"
                                      aria-hidden
                                    />
                                    <span className="truncate">
                                      {multiKind
                                        ? `${SECTIONS.find((x) => x.id === entry.section)?.label} \u00b7 `
                                        : ""}
                                      Updated {formatDate(entry.updated)}
                                    </span>
                                  </span>
                                  {entry.lastContact && (
                                    <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
                                      <CalendarCheck
                                        className="size-3"
                                        aria-hidden
                                      />
                                      {formatDate(entry.lastContact)}
                                    </span>
                                  )}
                                </span>
                                <span className="truncate font-mono text-[11px] text-muted-foreground/70">
                                  {entry.path}
                                </span>
                              </CardContent>
                            </Card>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function RefPills({
  refs,
  navigate,
  viaLabel,
}: {
  refs: RefLike[] & { viaName?: string }[];
  navigate: (section: Section, slug: string) => void;
  viaLabel?: boolean;
}) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {refs.map((b) => {
        const hue = hueKeyFor(b);
        return (
          <li key={`${b.section}-${b.slug}`}>
            <Item
              variant="outline"
              size="sm"
              render={
                <button
                  type="button"
                  aria-label={`Open ${b.name}`}
                  onClick={() => navigate(b.section, b.slug)}
                />
              }
              className="min-h-11 w-auto gap-2 px-4 py-0 hover:bg-accent/60"
            >
              <span
                aria-hidden
                className={`size-2 shrink-0 rounded-full ${HUE_DOT[hue]}`}
              />
              <span>{b.name}</span>
              <span className="text-xs text-muted-foreground">
                {viaLabel && "viaName" in b && b.viaName
                  ? `via ${b.viaName}`
                  : b.category
                    ? titleCase(b.category)
                    : kindLabel(b)}
              </span>
            </Item>
          </li>
        );
      })}
    </ul>
  );
}

function Detail({
  entry,
  loading,
  error,
  onBack,
  onRetry,
  navigate,
  onSection,
}: {
  entry: Exclude<DetailEntry, null> | null;
  loading: boolean;
  error: unknown;
  onBack: () => void;
  onRetry: () => void;
  navigate: (section: Section, slug: string) => void;
  onSection: (section: Section) => void;
}) {
  const sectionLabel = entry
    ? (SECTIONS.find((x) => x.id === entry.section)?.label ?? entry.section)
    : "";
  const hue: HueKey = entry ? hueKeyFor(entry) : "neutral";
  const isSpecial =
    !!entry && (entry.section === "me" || entry.section === "yuzu");
  const hasConnections =
    !!entry &&
    (entry.links.length > 0 ||
      entry.backlinks.length > 0 ||
      entry.sameGroup.length > 0);
  const facts = entry
    ? [
        { label: "Section", value: sectionLabel },
        ...(entry.category
          ? [{ label: "Category", value: titleCase(entry.category) }]
          : []),
        { label: "Kind", value: kindLabel(entry) },
        ...(entry.rank !== null
          ? [{ label: "Closeness rank", value: `#${entry.rank}` }]
          : []),
        { label: "Updated", value: formatDate(entry.updated) },
        ...(entry.lastContact
          ? [{ label: "Last contact", value: formatDate(entry.lastContact) }]
          : []),
        { label: "File", value: entry.path },
      ]
    : [];
  return (
    <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto px-4 pt-safe pb-[calc(2rem+env(safe-area-inset-bottom,0px))] sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 pt-6">
        <div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Back to list"
            title="Back to list"
            onClick={onBack}
            className="size-11 shrink-0 rounded-none"
          >
            <ArrowLeft aria-hidden />
          </Button>
        </div>
        {loading ? (
          <div className="flex flex-col gap-3" aria-label="Loading profile">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-5 bg-card" />
            ))}
          </div>
        ) : error ? (
          <Empty className="border border-border bg-card p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ServerOff aria-hidden />
              </EmptyMedia>
              <EmptyTitle>Cannot load this page</EmptyTitle>
              <EmptyDescription className="text-sm">
                {error instanceof Error
                  ? error.message
                  : "The backend did not answer."}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                type="button"
                onClick={onRetry}
                className="min-h-11 rounded-none px-5"
              >
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        ) : !entry ? (
          <Empty className="border border-border bg-card p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FileText aria-hidden />
              </EmptyMedia>
              <EmptyTitle>This page is not in the memory folder</EmptyTitle>
              <EmptyDescription className="text-sm">
                The link points at a file that does not exist, or it was moved.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            {isSpecial ? (
              <HeroSection
                section={entry.section as "me" | "yuzu"}
                onPartner={onSection}
                navigate={navigate}
              />
            ) : (
              <Card
                className={`relative gap-0 overflow-hidden border-l-4 ${HUE_BORDER_LEFT[hue]}`}
              >
                <CardHeader>
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <Avatar
                        slug={entry.slug}
                        name={entry.name}
                        hasAvatar={entry.avatar}
                        hue={hue}
                        size="detail"
                      />
                      <div className="flex min-w-0 flex-col gap-1">
                        <CardTitle className="text-xl sm:text-2xl">
                          {entry.name}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-1.5 text-xs">
                          <CalendarClock
                            className="size-3.5 shrink-0"
                            aria-hidden
                          />
                          Updated {formatDate(entry.updated)}
                          {entry.rank !== null
                            ? ` \u00b7 #${entry.rank} closest`
                            : ""}
                        </CardDescription>
                      </div>
                    </div>
                    {entry.category ? (
                      <Chip hue={hueKeyForCategory(entry.category)}>
                        {titleCase(entry.category)}
                      </Chip>
                    ) : (
                      <Chip hue={hue}>{kindLabel(entry)}</Chip>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-5 pt-4">
                  {entry.summary && (
                    <p className="max-w-3xl text-sm leading-relaxed">
                      {entry.summary}
                    </p>
                  )}
                  {(entry.tags.length > 0 || entry.handle) && (
                    <div className="flex flex-wrap items-center gap-2">
                      <Tags
                        className="size-4 text-muted-foreground"
                        aria-hidden
                      />
                      {entry.handle && (
                        <Chip hue="neutral">
                          <AtSign className="size-3" aria-hidden />
                          {entry.handle}
                        </Chip>
                      )}
                      {entry.tags.map((t) => (
                        <Chip key={t} hue="neutral">
                          {t}
                        </Chip>
                      ))}
                    </div>
                  )}
                  <Separator />
                  <dl className="grid gap-4 sm:grid-cols-3">
                    {facts.map((f) => (
                      <div
                        key={f.label}
                        className="flex min-w-0 flex-col gap-1"
                      >
                        <dt className="text-xs text-muted-foreground">
                          {f.label}
                        </dt>
                        <dd
                          className={`truncate text-sm font-medium ${f.label === "File" ? "font-mono text-xs" : ""}`}
                        >
                          {f.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
            )}
            <Card className="gap-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <NotebookText
                    className="size-4 text-muted-foreground"
                    aria-hidden
                  />
                  Notes
                </CardTitle>
                <CardDescription>
                  Stored as markdown in{" "}
                  <span className="font-mono">{entry.path}</span> (mock data in
                  this demo).
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <Markdown source={entry.markdown} navigate={navigate} />
              </CardContent>
            </Card>
            {hasConnections && (
              <Card aria-label="Connections" className="gap-0 bg-card/60 p-4">
                <h2 className="flex items-center gap-2 text-sm font-semibold">
                  <Link2 className="size-4" aria-hidden /> Connections
                </h2>
                {entry.links.length > 0 && (
                  <div className="mt-3">
                    <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                      Mentioned here
                    </h3>
                    <RefPills refs={entry.links} navigate={navigate} />
                  </div>
                )}
                {entry.backlinks.length > 0 && (
                  <>
                    {entry.links.length > 0 && <Separator className="mt-4" />}
                    <div className="mt-3">
                      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Linked from
                      </h3>
                      <RefPills refs={entry.backlinks} navigate={navigate} />
                    </div>
                  </>
                )}
                {entry.sameGroup.length > 0 && (
                  <>
                    {(entry.links.length > 0 || entry.backlinks.length > 0) && (
                      <Separator className="mt-4" />
                    )}
                    <div className="mt-3">
                      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Shares a group with
                      </h3>
                      <RefPills
                        refs={entry.sameGroup}
                        navigate={navigate}
                        viaLabel
                      />
                    </div>
                  </>
                )}
              </Card>
            )}
          </>
        )}
      </div>
    </div>
  );
}
