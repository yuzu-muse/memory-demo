// Small local markdown renderer (Streamdown does not work in this runtime).
// Covers what the memory files use: headings, lists, checkboxes, tables,
// quotes, code, bold/italic/code/links. Internal profile links navigate.
import type { ReactNode } from "react";

export type Section =
  "people" | "following" | "groups" | "agents" | "me" | "yuzu";
export type Navigate = (section: Section, slug: string) => void;

const INTERNAL =
  /(?:\.\.\/)?(people|following|groups|agents)\/([a-z0-9][a-z0-9-]*)\.md$/;

function inline(
  text: string,
  navigate: Navigate,
  keyPrefix: string,
): ReactNode[] {
  const parts: ReactNode[] = [];
  const re =
    /(\*\*[^*]+\*\*|__[^_]+__|\*[^*\n]+\*|_[^_\n]+_|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(re)) {
    const idx = m.index ?? 0;
    if (idx > last) parts.push(text.slice(last, idx));
    const token = m[0];
    const key = `${keyPrefix}-${i++}`;
    if (token.startsWith("**") || token.startsWith("__")) {
      parts.push(
        <strong key={key} className="font-semibold text-foreground">
          {inline(token.slice(2, -2), navigate, key)}
        </strong>,
      );
    } else if (token.startsWith("`")) {
      parts.push(
        <code
          key={key}
          className="rounded-none bg-muted px-1 py-0.5 font-mono text-[0.85em] text-foreground"
        >
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith("[")) {
      const link = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
      const label = link?.[1] ?? token;
      const href = link?.[2] ?? "";
      const internal = href.match(INTERNAL);
      if (internal) {
        const section = internal[1] as Section;
        const slug = internal[2] ?? "";
        parts.push(
          <button
            key={key}
            type="button"
            onClick={() => navigate(section, slug)}
            className="inline min-h-0 cursor-pointer font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {label}
          </button>,
        );
      } else if (/^https?:\/\//.test(href)) {
        parts.push(
          <a
            key={key}
            href={href}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline decoration-primary/40 underline-offset-2 hover:decoration-primary"
          >
            {label}
          </a>,
        );
      } else {
        parts.push(<span key={key}>{label}</span>);
      }
    } else {
      parts.push(
        <em key={key}>{inline(token.slice(1, -1), navigate, key)}</em>,
      );
    }
    last = idx + token.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Markdown({
  source,
  navigate,
}: {
  source: string;
  navigate: Navigate;
}) {
  const lines = source.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const nextKey = () => `b${key++}`;

  while (i < lines.length) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("<!--")) {
      i++;
      continue;
    }

    if (trimmed.startsWith("```")) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith("```")) {
        buf.push(lines[i] ?? "");
        i++;
      }
      i++;
      blocks.push(
        <pre
          key={nextKey()}
          className="overflow-x-auto rounded-none bg-muted p-3 font-mono text-xs leading-relaxed text-foreground"
        >
          {buf.join("\n")}
        </pre>,
      );
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (heading) {
      const level = (heading[1] ?? "#").length;
      const text = heading[2] ?? "";
      const cls =
        level === 1
          ? "text-2xl font-semibold tracking-tight text-foreground"
          : level === 2
            ? "mt-2 text-base font-semibold text-foreground"
            : "text-sm font-semibold text-foreground";
      const Tag = level === 1 ? "h2" : level === 2 ? "h3" : "h4";
      blocks.push(
        <Tag key={nextKey()} className={cls}>
          {inline(text, navigate, nextKey())}
        </Tag>,
      );
      i++;
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      blocks.push(<hr key={nextKey()} className="border-border" />);
      i++;
      continue;
    }

    if (
      trimmed.startsWith("|") &&
      (lines[i + 1] ?? "").trim().startsWith("|")
    ) {
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith("|")) {
        const cells = (lines[i] ?? "")
          .trim()
          .replace(/^\||\|$/g, "")
          .split("|")
          .map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i++;
      }
      const [head, ...body] = rows;
      blocks.push(
        <div
          key={nextKey()}
          className="overflow-x-auto rounded-none border border-border"
        >
          <table className="w-full text-left text-sm">
            {head && (
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  {head.map((c, ci) => (
                    <th
                      key={ci}
                      className="px-3 py-2 font-semibold text-foreground"
                    >
                      {inline(c, navigate, `${nextKey()}-${ci}`)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {body.map((row, ri) => (
                <tr key={ri} className="border-b border-border last:border-0">
                  {row.map((c, ci) => (
                    <td key={ci} className="px-3 py-2 align-top">
                      {inline(c, navigate, `${nextKey()}-${ri}-${ci}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^[-*]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const items: { text: string; depth: number; checked: boolean | null }[] =
        [];
      while (i < lines.length) {
        const raw = lines[i] ?? "";
        const m = raw.match(/^(\s*)(?:[-*]|\d+[.)])\s+(.*)$/);
        if (!m) break;
        let text = m[2] ?? "";
        let checked: boolean | null = null;
        const box = text.match(/^\[([ xX])\]\s+(.*)$/);
        if (box) {
          checked = (box[1] ?? " ").toLowerCase() === "x";
          text = box[2] ?? "";
        }
        items.push({
          text,
          depth: Math.min(Math.floor((m[1] ?? "").length / 2), 2),
          checked,
        });
        i++;
        // Continuation lines indented under the item.
        while (
          i < lines.length &&
          /^\s{2,}\S/.test(lines[i] ?? "") &&
          !/^\s*(?:[-*]|\d+[.)])\s+/.test(lines[i] ?? "")
        ) {
          const lastItem = items[items.length - 1];
          if (lastItem) lastItem.text += ` ${(lines[i] ?? "").trim()}`;
          i++;
        }
      }
      const ListTag = ordered ? "ol" : "ul";
      blocks.push(
        <ListTag
          key={nextKey()}
          className={`flex flex-col gap-1.5 ${ordered ? "list-decimal pl-5" : ""}`}
        >
          {items.map((item, ii) => (
            <li
              key={ii}
              className="flex gap-2 leading-relaxed"
              style={{ marginLeft: item.depth * 16 }}
            >
              {!ordered && item.checked === null && (
                <span
                  aria-hidden
                  className="mt-[0.55em] size-1.5 shrink-0 rounded-full bg-muted-foreground/60"
                />
              )}
              {item.checked !== null && (
                <span
                  aria-hidden
                  className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-none border text-[10px] ${
                    item.checked
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border text-transparent"
                  }`}
                >
                  ✓
                </span>
              )}
              <span className="min-w-0">
                {inline(item.text, navigate, `${nextKey()}-${ii}`)}
              </span>
            </li>
          ))}
        </ListTag>,
      );
      continue;
    }

    if (trimmed.startsWith(">")) {
      const buf: string[] = [];
      while (i < lines.length && (lines[i] ?? "").trim().startsWith(">")) {
        buf.push((lines[i] ?? "").trim().replace(/^>\s?/, ""));
        i++;
      }
      blocks.push(
        <blockquote
          key={nextKey()}
          className="border-l-2 border-border pl-3 text-muted-foreground italic"
        >
          {inline(buf.join(" "), navigate, nextKey())}
        </blockquote>,
      );
      continue;
    }

    const buf = [trimmed];
    i++;
    while (i < lines.length) {
      const t = (lines[i] ?? "").trim();
      if (
        !t ||
        t.startsWith("#") ||
        t.startsWith("|") ||
        t.startsWith(">") ||
        t.startsWith("```") ||
        /^[-*]\s+/.test(t) ||
        /^\d+[.)]\s+/.test(t)
      ) {
        break;
      }
      buf.push(t);
      i++;
    }
    blocks.push(
      <p key={nextKey()} className="leading-relaxed">
        {inline(buf.join(" "), navigate, nextKey())}
      </p>,
    );
  }

  return (
    <div className="flex flex-col gap-3 text-[15px] text-foreground/90">
      {blocks}
    </div>
  );
}
