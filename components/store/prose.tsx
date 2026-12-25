import { Link } from "./lang";
import type { ReactNode } from "react";
import { paragraphs } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Renders the small Markdown subset the admin editor accepts: ## and ### headings, paragraphs,
 * - and 1. lists, > quotes, **bold** and [links](/path). It builds elements, never HTML strings,
 * so nothing typed in the editor can run on the page.
 */
export function Prose({ text, className }: { text: string; className?: string }) {
  const blocks = paragraphs(text);
  return <div className={cn("prose-page", className)}>{blocks.map((b, i) => block(b, i))}</div>;
}

/** A heading's own address on the page, in whatever script it's written. */
export const anchor = (heading: string) => heading.trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
export const headingsIn = (text: string) => [...text.matchAll(/^## (.+)$/gm)].map((m) => ({ id: anchor(m[1]), title: m[1] }));

function block(raw: string, key: number): ReactNode {
  const lines = raw.split("\n").map((l) => l.trim());
  if (raw.startsWith("### ")) return <h3 key={key}>{inline(raw.slice(4))}</h3>;
  if (raw.startsWith("## "))
    return (
      <h2 key={key} id={anchor(raw.slice(3))}>
        {inline(raw.slice(3))}
      </h2>
    );
  if (lines.every((l) => l.startsWith("> ")))
    return (
      <blockquote key={key}>
        <p>{inline(lines.map((l) => l.slice(2)).join(" "))}</p>
      </blockquote>
    );
  if (lines.every((l) => /^[-*] /.test(l)))
    return (
      <ul key={key}>
        {lines.map((l, i) => (
          <li key={i}>{inline(l.slice(2))}</li>
        ))}
      </ul>
    );
  if (lines.every((l) => /^\d+\. /.test(l)))
    return (
      <ol key={key}>
        {lines.map((l, i) => (
          <li key={i}>{inline(l.replace(/^\d+\. /, ""))}</li>
        ))}
      </ol>
    );
  return <p key={key}>{inline(lines.join(" "))}</p>;
}

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4)
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      const [, label, href] = link;
      if (/^\/(?!\/)/.test(href))
        return (
          <Link key={i} href={href}>
            {label}
          </Link>
        );
      if (/^https:\/\//.test(href))
        return (
          <a key={i} href={href} rel="noopener noreferrer">
            {label}
          </a>
        );
      return label;
    }
    return part;
  });
}
