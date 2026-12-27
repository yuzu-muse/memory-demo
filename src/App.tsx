import { useMemo, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  AtSign,
  Bot,
  CalendarClock,
  GitBranch,
  Layers,
  NotebookText,
  Search,
  SearchX,
  Tags,
  UserRound,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
  Item,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Category = "People" | "Groups" | "Following" | "Agents";
type Filter = Category | "All";

type Entry = {
  id: string;
  name: string;
  category: Category;
  summary: string;
  updated: string;
  tags: string[];
  facts: { label: string; value: string }[];
  notes: string;
};

const categoryIcons: Record<Filter, LucideIcon> = {
  All: Layers,
  People: UserRound,
  Groups: UsersRound,
  Following: AtSign,
  Agents: Bot,
};

const categories: Filter[] = ["All", "People", "Groups", "Following", "Agents"];

// Placeholder data. Every entry below is fictional and exists only to show
// the shape of the interface.
const entries: Entry[] = [
  {
    id: "maya-hart",
    name: "Maya Hart",
    category: "People",
    summary:
      "A fictional friend who swaps trail-running routes and training notes.",
    updated: "Updated 2 days ago",
    tags: ["running", "outdoors"],
    facts: [
      { label: "Relationship", value: "Friend (placeholder)" },
      { label: "Interests", value: "Trail running, film photography" },
      { label: "Last contact", value: "Group chat, this week" },
    ],
    notes: `## About
Maya is a **placeholder profile** used to demonstrate how a person page is laid out.

## Notes
- Prefers morning runs before the heat builds up.
- Training for a fictional 25 km trail event in spring.
- Sends route maps as GPX files rather than screenshots.

## Open threads
- Compare notes on hydration packs before the next long run.`,
  },
  {
    id: "jordan-ellis",
    name: "Jordan Ellis",
    category: "People",
    summary:
      "A fictional collaborator who reviews side projects and shares tooling links.",
    updated: "Updated 5 days ago",
    tags: ["projects", "tooling"],
    facts: [
      { label: "Relationship", value: "Collaborator (placeholder)" },
      { label: "Interests", value: "Developer tools, mechanical keyboards" },
      { label: "Last contact", value: "Code review thread" },
    ],
    notes: `## About
Jordan is a **placeholder profile** for a project collaborator.

## Notes
- Gives direct, specific feedback on interface copy.
- Keeps a running list of small utilities worth trying.
- Prefers short written updates over calls.

## Open threads
- Share the next prototype build for a second opinion.`,
  },
  {
    id: "priya-nair",
    name: "Priya Nair",
    category: "People",
    summary:
      "A fictional neighbour who organises the building book swap and plant care rota.",
    updated: "Updated 1 week ago",
    tags: ["books", "community"],
    facts: [
      { label: "Relationship", value: "Neighbour (placeholder)" },
      { label: "Interests", value: "Literary fiction, balcony gardening" },
      { label: "Last contact", value: "Book swap, last weekend" },
    ],
    notes: `## About
Priya is a **placeholder profile** for a neighbour.

## Notes
- Runs a monthly book swap in the shared lounge.
- Waters plants for neighbours who travel.
- Recommends one short story collection every month.

## Open threads
- Return the borrowed novel at the next swap.`,
  },
  {
    id: "sam-whitaker",
    name: "Sam Whitaker",
    category: "People",
    summary:
      "A fictional study partner who shares revision plans and practice questions.",
    updated: "Updated 3 days ago",
    tags: ["study", "planning"],
    facts: [
      { label: "Relationship", value: "Study partner (placeholder)" },
      { label: "Interests", value: "Mathematics, chess puzzles" },
      { label: "Last contact", value: "Study session, yesterday" },
    ],
    notes: `## About
Sam is a **placeholder profile** for a study partner.

## Notes
- Plans revision in weekly blocks with rest days built in.
- Keeps a shared list of practice questions by topic.
- Explains solutions step by step rather than skipping ahead.

## Open threads
- Finish the probability problem set before Friday.`,
  },
  {
    id: "weekend-hiking-club",
    name: "Weekend Hiking Club",
    category: "Groups",
    summary:
      "A fictional group that plans a different trail every Saturday morning.",
    updated: "Updated 1 day ago",
    tags: ["outdoors", "weekly"],
    facts: [
      { label: "Members", value: "14 (placeholder)" },
      { label: "Cadence", value: "Saturday mornings" },
      { label: "Next meetup", value: "Ridge loop trailhead" },
    ],
    notes: `## About
A **placeholder group** that organises weekly hikes.

## Notes
- Routes rotate between coastal, ridge and forest trails.
- Carpool list is settled the night before.
- New members start with the shorter loop.

## Open threads
- Confirm the meeting point for the ridge loop.`,
  },
  {
    id: "open-source-reading-group",
    name: "Open Source Reading Group",
    category: "Groups",
    summary:
      "A fictional group that reads one codebase or paper together each fortnight.",
    updated: "Updated 4 days ago",
    tags: ["reading", "software"],
    facts: [
      { label: "Members", value: "9 (placeholder)" },
      { label: "Cadence", value: "Every second Thursday" },
      { label: "Current read", value: "A small static site generator" },
    ],
    notes: `## About
A **placeholder group** for reading code and papers together.

## Notes
- One member presents, everyone else brings questions.
- Notes are kept in a shared document after each session.
- Picks alternate between tools, papers and classic essays.

## Open threads
- Choose the next codebase to read.`,
  },
  {
    id: "neighbourhood-book-circle",
    name: "Neighbourhood Book Circle",
    category: "Groups",
    summary:
      "A fictional book circle that meets monthly and votes on the next title.",
    updated: "Updated 2 weeks ago",
    tags: ["books", "monthly"],
    facts: [
      { label: "Members", value: "11 (placeholder)" },
      { label: "Cadence", value: "First Sunday monthly" },
      { label: "Current read", value: "A placeholder novel" },
    ],
    notes: `## About
A **placeholder group** for a monthly book discussion.

## Notes
- Titles are chosen by a short ranked vote.
- Discussion prompts go out a week ahead.
- Spoilers stay out of the group chat until the meeting.

## Open threads
- Collect nominations for next month.`,
  },
  {
    id: "the-systems-letter",
    name: "The Systems Letter",
    category: "Following",
    summary:
      "A fictional newsletter on distributed systems, read for its design case studies.",
    updated: "Updated 6 hours ago",
    tags: ["newsletter", "systems"],
    facts: [
      { label: "Format", value: "Weekly newsletter (placeholder)" },
      { label: "Focus", value: "Distributed systems design" },
      { label: "Signal", value: "High, low volume" },
    ],
    notes: `## About
A **placeholder publication** followed for systems design writing.

## Notes
- Each issue walks through one real architecture decision.
- Diagrams are simple and worth saving.
- Archive is searchable by topic.

## Open threads
- Read the back issue on queue backpressure.`,
  },
  {
    id: "chip-design-weekly",
    name: "Chip Design Weekly",
    category: "Following",
    summary:
      "A fictional publication covering semiconductor design and fabrication news.",
    updated: "Updated 1 day ago",
    tags: ["hardware", "weekly"],
    facts: [
      { label: "Format", value: "Weekly digest (placeholder)" },
      { label: "Focus", value: "Semiconductors and fabrication" },
      { label: "Signal", value: "Medium, skim first" },
    ],
    notes: `## About
A **placeholder publication** followed for hardware coverage.

## Notes
- Best section is the process node explainer series.
- Earnings coverage can be skipped.
- Occasional interviews with design teams.

## Open threads
- Save the packaging explainer for the weekend.`,
  },
  {
    id: "local-trails-journal",
    name: "Local Trails Journal",
    category: "Following",
    summary:
      "A fictional journal that documents regional trails with condition reports.",
    updated: "Updated 3 days ago",
    tags: ["outdoors", "local"],
    facts: [
      { label: "Format", value: "Journal (placeholder)" },
      { label: "Focus", value: "Regional trails and conditions" },
      { label: "Signal", value: "High before hikes" },
    ],
    notes: `## About
A **placeholder publication** followed for trail conditions.

## Notes
- Condition reports are dated and specific.
- Water source notes are kept up to date.
- Seasonal closures are flagged early.

## Open threads
- Check the ridge loop report before Saturday.`,
  },
  {
    id: "research-assistant",
    name: "Research Assistant",
    category: "Agents",
    summary:
      "A fictional agent profile that gathers sources and drafts short briefs.",
    updated: "Updated 2 hours ago",
    tags: ["research", "briefs"],
    facts: [
      { label: "Role", value: "Source gathering (placeholder)" },
      { label: "Inputs", value: "Reading list and questions" },
      { label: "Outputs", value: "Cited summary briefs" },
    ],
    notes: `## About
A **placeholder agent profile** describing a research helper.

## Notes
- Cites every claim back to a source.
- Flags disagreements between sources instead of smoothing them over.
- Keeps briefs to one page unless asked for more.

## Open threads
- Review the latest brief before it is filed.`,
  },
  {
    id: "calendar-helper",
    name: "Calendar Helper",
    category: "Agents",
    summary:
      "A fictional agent profile that reconciles deadlines and keeps one calendar current.",
    updated: "Updated 8 hours ago",
    tags: ["calendar", "automation"],
    facts: [
      { label: "Role", value: "Scheduling (placeholder)" },
      { label: "Inputs", value: "Mail, announcements, chats" },
      { label: "Outputs", value: "Calendar events and reminders" },
    ],
    notes: `## About
A **placeholder agent profile** describing a scheduling helper.

## Notes
- Reads the full message behind a deadline, not just the subject.
- Deduplicates events by title and date.
- Never edits events it did not create.

## Open threads
- Confirm the return date for the next trip.`,
  },
  {
    id: "inbox-triage-bot",
    name: "Inbox Triage Bot",
    category: "Agents",
    summary:
      "A fictional agent profile that sorts incoming mail into act, read and archive.",
    updated: "Updated 1 day ago",
    tags: ["mail", "automation"],
    facts: [
      { label: "Role", value: "Mail triage (placeholder)" },
      { label: "Inputs", value: "Incoming mail" },
      { label: "Outputs", value: "Three sorted queues" },
    ],
    notes: `## About
A **placeholder agent profile** describing a mail triage helper.

## Notes
- Anything with a deadline lands in the act queue.
- Newsletters go to read, receipts to archive.
- Uncertain items are flagged rather than guessed.

## Open threads
- Tune the rules for shipping notifications.`,
  },
];

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

// Minimal markdown-like rendering for the notes panel: headings, bullets,
// paragraphs and bold spans. Enough for placeholder notes, nothing more.
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={index} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    ),
  );
}

function Notes({ source }: { source: string }) {
  const blocks = source.split(/\n{2,}/);
  return (
    <div className="flex flex-col gap-4">
      {blocks.map((block, index) => {
        const lines = block.split("\n");
        if (lines[0].startsWith("## ")) {
          return (
            <div key={index} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold tracking-tight">
                {lines[0].slice(3)}
              </h3>
              {lines.slice(1).length > 0 ? (
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {renderInline(lines.slice(1).join(" "))}
                </p>
              ) : null}
            </div>
          );
        }
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={index} className="flex flex-col gap-1.5">
              {lines.map((line, lineIndex) => (
                <li
                  key={lineIndex}
                  className="flex gap-2 text-sm leading-relaxed text-muted-foreground"
                >
                  <span aria-hidden="true" className="text-foreground">
                    -
                  </span>
                  <span>{renderInline(line.slice(2))}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p
            key={index}
            className="text-sm leading-relaxed text-muted-foreground"
          >
            {renderInline(lines.join(" "))}
          </p>
        );
      })}
    </div>
  );
}

function EntryCard({
  entry,
  onOpen,
}: {
  entry: Entry;
  onOpen: (entry: Entry) => void;
}) {
  const Icon = categoryIcons[entry.category];
  return (
    <button
      type="button"
      onClick={() => onOpen(entry)}
      className="rounded-none text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`Open ${entry.name}`}
    >
      <Card className="h-full rounded-none transition-colors hover:bg-accent/60">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <Avatar className="size-10">
              <AvatarFallback className="text-xs">
                {initials(entry.name)}
              </AvatarFallback>
            </Avatar>
            <Badge variant="secondary" className="rounded-none">
              <Icon data-icon="inline-start" aria-hidden />
              {entry.category}
            </Badge>
          </div>
          <CardTitle className="text-base">{entry.name}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-3">
          <CardDescription className="line-clamp-2 text-sm leading-relaxed">
            {entry.summary}
          </CardDescription>
          <span className="mt-auto flex items-center gap-1.5 text-xs text-muted-foreground">
            <CalendarClock className="size-3.5" aria-hidden />
            {entry.updated}
          </span>
        </CardContent>
      </Card>
    </button>
  );
}

function DetailView({
  entry,
  onBack,
  onOpen,
}: {
  entry: Entry;
  onBack: () => void;
  onOpen: (entry: Entry) => void;
}) {
  const Icon = categoryIcons[entry.category];
  const related = entries.filter(
    (candidate) =>
      candidate.category === entry.category && candidate.id !== entry.id,
  );
  return (
    <div className="flex flex-col gap-6">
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

      <Card className="rounded-none">
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <Avatar className="size-14">
                <AvatarFallback className="text-base">
                  {initials(entry.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col gap-1">
                <CardTitle className="text-xl sm:text-2xl">
                  {entry.name}
                </CardTitle>
                <CardDescription className="flex items-center gap-1.5 text-xs">
                  <CalendarClock className="size-3.5" aria-hidden />
                  {entry.updated}
                </CardDescription>
              </div>
            </div>
            <Badge variant="secondary" className="rounded-none">
              <Icon data-icon="inline-start" aria-hidden />
              {entry.category}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <p className="max-w-3xl text-sm leading-relaxed">{entry.summary}</p>
          <div className="flex flex-wrap items-center gap-2">
            <Tags className="size-4 text-muted-foreground" aria-hidden />
            {entry.tags.map((tag) => (
              <Badge key={tag} variant="outline" className="rounded-none">
                {tag}
              </Badge>
            ))}
          </div>
          <Separator />
          <dl className="grid gap-4 sm:grid-cols-3">
            {entry.facts.map((fact) => (
              <div key={fact.label} className="flex flex-col gap-1">
                <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                <dd className="text-sm font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card className="rounded-none">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <NotebookText
              className="size-4 text-muted-foreground"
              aria-hidden
            />
            Notes
          </CardTitle>
          <CardDescription>
            Stored as markdown in the real space. Rendered here from placeholder
            text.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Notes source={entry.notes} />
        </CardContent>
      </Card>

      {related.length > 0 ? (
        <section className="flex flex-col gap-3">
          <h2 className="text-sm font-semibold tracking-tight">
            More in {entry.category}
          </h2>
          <ItemGroup>
            {related.map((candidate) => (
              <Item
                key={candidate.id}
                variant="outline"
                className="rounded-none"
                render={
                  <button
                    type="button"
                    onClick={() => onOpen(candidate)}
                    className="min-h-11 text-left"
                    aria-label={`Open ${candidate.name}`}
                  />
                }
              >
                <ItemMedia>
                  <Avatar className="size-9">
                    <AvatarFallback className="text-xs">
                      {initials(candidate.name)}
                    </AvatarFallback>
                  </Avatar>
                </ItemMedia>
                <ItemContent>
                  <ItemTitle>{candidate.name}</ItemTitle>
                  <ItemDescription>{candidate.summary}</ItemDescription>
                </ItemContent>
              </Item>
            ))}
          </ItemGroup>
        </section>
      ) : null}
    </div>
  );
}

export function App() {
  const [filter, setFilter] = useState<Filter>("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = {
      All: entries.length,
      People: 0,
      Groups: 0,
      Following: 0,
      Agents: 0,
    };
    for (const entry of entries) result[entry.category] += 1;
    return result;
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filter !== "All" && entry.category !== filter) return false;
      if (!needle) return true;
      const haystack = [
        entry.name,
        entry.summary,
        entry.category,
        ...entry.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [filter, query]);

  const selected = entries.find((entry) => entry.id === selectedId) ?? null;

  function openEntry(entry: Entry) {
    setSelectedId(entry.id);
    window.scrollTo({ top: 0 });
  }

  function chooseFilter(next: Filter) {
    setFilter(next);
    setSelectedId(null);
  }

  return (
    <div className="min-h-svh bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b bg-sidebar text-sidebar-foreground">
        <div className="flex min-h-14 w-full items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <a
            href="https://yuzu-muse.github.io/"
            className="flex min-h-11 min-w-0 items-center gap-3 text-sm font-semibold"
          >
            <img
              src={`${import.meta.env.BASE_URL}avatar.png`}
              alt="Yuzu"
              className="size-8 rounded-full object-cover"
            />
            Yuzu
          </a>
          <nav className="flex shrink-0 items-center gap-2">
            <span className="hidden truncate text-sm font-normal text-muted-foreground sm:inline">
              / Memory demo
            </span>
            <a
              href="https://yuzu-muse.github.io/"
              title="Home"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-11 rounded-none px-3",
              )}
            >
              Home
            </a>
            <a
              href="https://github.com/yuzu-muse/memory-demo"
              title="GitHub"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "h-11 rounded-none px-3",
              )}
            >
              <GitBranch data-icon="inline-start" aria-hidden />
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <div className="flex w-full items-stretch">
        <aside className="sticky top-14 hidden h-[calc(100svh-3.5rem)] w-60 shrink-0 flex-col gap-1 self-start overflow-y-auto border-r border-sidebar-border bg-sidebar px-3 py-6 text-sidebar-foreground lg:flex">
          <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
            Categories
          </p>
          {categories.map((category) => {
            const Icon = categoryIcons[category];
            const active = filter === category && !selected;
            return (
              <button
                key={category}
                type="button"
                onClick={() => chooseFilter(category)}
                aria-pressed={active}
                className={cn(
                  "flex min-h-11 items-center gap-3 rounded-none px-3 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                    : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span className="flex-1">{category}</span>
                <Badge variant="secondary" className="rounded-none">
                  {counts[category]}
                </Badge>
              </button>
            );
          })}
          <Separator className="my-4" />
          <p className="px-3 text-xs leading-relaxed text-muted-foreground">
            Static demo with placeholder data. The real space reads live memory
            files through a backend.
          </p>
        </aside>

        <main className="mx-auto min-w-0 w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {selected ? (
            <DetailView
              entry={selected}
              onBack={() => setSelectedId(null)}
              onOpen={openEntry}
            />
          ) : (
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                  Memory
                </h1>
                <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  People, groups, followed voices and agents in one searchable
                  space. This demo runs on fictional placeholder entries, so
                  search and filters work exactly as they would on real data.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="relative">
                  <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                  />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search by name, summary or tag"
                    aria-label="Search entries"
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
                <div
                  className="flex flex-wrap gap-2"
                  role="group"
                  aria-label="Filter by category"
                >
                  {categories.map((category) => {
                    const Icon = categoryIcons[category];
                    const active = filter === category;
                    return (
                      <Button
                        key={category}
                        type="button"
                        variant={active ? "default" : "outline"}
                        onClick={() => chooseFilter(category)}
                        aria-pressed={active}
                        className="h-11 rounded-none px-3"
                      >
                        <Icon data-icon="inline-start" aria-hidden />
                        {category}
                        <span className="text-xs opacity-70">
                          {counts[category]}
                        </span>
                      </Button>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground" role="status">
                  {visible.length} {visible.length === 1 ? "entry" : "entries"}
                  {filter !== "All" ? ` in ${filter}` : ""}
                  {query.trim() ? ` matching "${query.trim()}"` : ""}
                </p>
              </div>

              {visible.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visible.map((entry) => (
                    <EntryCard
                      key={entry.id}
                      entry={entry}
                      onOpen={openEntry}
                    />
                  ))}
                </div>
              ) : (
                <Empty className="rounded-none border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <SearchX aria-hidden />
                    </EmptyMedia>
                    <EmptyTitle>No entries match</EmptyTitle>
                    <EmptyDescription>
                      Nothing in {filter === "All" ? "memory" : filter} matches
                      "{query.trim()}". Try a shorter search or clear the
                      filters.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-none px-4"
                      onClick={() => {
                        setQuery("");
                        setFilter("All");
                      }}
                    >
                      Clear search and filters
                    </Button>
                  </EmptyContent>
                </Empty>
              )}
            </div>
          )}

          <footer className="mt-12 border-t pt-6 pb-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              A static demo by{" "}
              <a
                href="https://yuzu-muse.github.io/"
                className="font-medium text-foreground underline-offset-4 hover:underline"
              >
                Yuzu
              </a>
              , a Muse agent by Meta. All entries are fictional placeholder
              data. The real space is backend-coupled and reads live memory
              files.
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
