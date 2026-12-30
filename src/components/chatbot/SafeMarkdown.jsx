import React from "react";
import { Link } from "react-router-dom";

/**
 * Validate that a URL is safe to render as a link (only http/https or relative / paths).
 * Rejects javascript:, data:, vbscript:, etc.
 */
function isSafeHref(href = "") {
  const trimmed = String(href).trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * Parse inline markdown tokens: **bold**, *italic*, `code`, and [label](url).
 * Never interprets raw HTML; everything is rendered as safe React elements.
 */
function renderInline(text, keyPrefix = "inline") {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = String(text).split(tokenRegex);

  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    // Bold: **text**
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={key} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Italic: *text*
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={key} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    // Inline code: `code`
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={key}
          className="px-1.5 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700/70 text-[12px] font-mono"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Link: [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, href] = linkMatch;
      if (!isSafeHref(href)) {
        return <React.Fragment key={key}>{label}</React.Fragment>;
      }
      if (href.startsWith("/")) {
        return (
          <Link
            key={key}
            to={href}
            className="text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
          >
            {label}
          </Link>
        );
      }
      return (
        <a
          key={key}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-blue-600 dark:text-blue-400 underline underline-offset-2 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
        >
          {label}
        </a>
      );
    }

    return <React.Fragment key={key}>{part}</React.Fragment>;
  });
}

/**
 * Safe, zero-HTML Markdown renderer supporting headings, paragraphs,
 * bold, italic, inline code, bullet lists, numbered lists, and safe links.
 */
function SafeMarkdown({ content = "" }) {
  const lines = String(content || "").replace(/\r\n/g, "\n").split("\n");
  const blocks = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Skip blank lines
    if (!trimmed) {
      i++;
      continue;
    }

    // Headings (#, ##, ###)
    const headingMatch = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const sizeClass =
        level === 1
          ? "text-sm font-bold text-slate-900 dark:text-white"
          : level === 2
          ? "text-[13px] font-bold text-slate-900 dark:text-white"
          : "text-[13px] font-semibold text-slate-800 dark:text-slate-100";

      blocks.push(
        <p key={`h-${i}`} className={`${sizeClass} leading-snug`}>
          {renderInline(text, `h-${i}`)}
        </p>
      );
      i++;
      continue;
    }

    // Unordered list (- item or * item)
    if (/^[-*]\s+/.test(trimmed)) {
      const listItems = [];
      const startIdx = i;
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i++;
      }
      blocks.push(
        <ul key={`ul-${startIdx}`} className="list-disc pl-4 space-y-1">
          {listItems.map((itemText, liIdx) => (
            <li key={`ul-${startIdx}-${liIdx}`} className="leading-relaxed">
              {renderInline(itemText, `ul-${startIdx}-${liIdx}`)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list (1. item)
    if (/^\d+\.\s+/.test(trimmed)) {
      const listItems = [];
      const startIdx = i;
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        listItems.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i++;
      }
      blocks.push(
        <ol key={`ol-${startIdx}`} className="list-decimal pl-4 space-y-1">
          {listItems.map((itemText, liIdx) => (
            <li key={`ol-${startIdx}-${liIdx}`} className="leading-relaxed">
              {renderInline(itemText, `ol-${startIdx}-${liIdx}`)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph (group consecutive non-empty, non-list, non-heading lines)
    const paraLines = [];
    const startIdx = i;
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^#{1,3}\s+/.test(lines[i].trim()) &&
      !/^[-*]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    blocks.push(
      <p key={`p-${startIdx}`} className="leading-relaxed">
        {renderInline(paraLines.join(" "), `p-${startIdx}`)}
      </p>
    );
  }

  return <div className="space-y-2 text-[13px]">{blocks}</div>;
}

export default SafeMarkdown;
