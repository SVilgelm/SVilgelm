import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT_DIR = path.resolve(__dirname, "..");

export const DEFAULT_CONFIG = {
  owner: "SVilgelm",
  repo: "SVilgelm",
  repoId: "R_kgDOBUkIYQ",
  categorySlug: "blog",
  siteUrl: "https://vilgelm.com",
  siteTitle: "Sergey Vilgelm — Blog",
  siteDescription: "Latest articles by Sergey Vilgelm",
  homepagePostLimit: 3,
  feedPostLimit: 20,
  maxFetchPosts: 100,
  outDir: "_site",
};

const STATIC_ENTRIES = [
  ".nojekyll",
  "CNAME",
  "SergeyVilgelmCV.pdf",
  "age.txt",
  "iMessage.txt",
  "robots.txt",
  "assets",
  "certificates",
];

const VIEW_COUNTER_SCRIPT_URL =
  "https://view-counter-vilgelm.svilgelm.workers.dev/tracker.js";
const VIEW_COUNTER_API_URL = `${new URL(VIEW_COUNTER_SCRIPT_URL).origin}/api/view`;
const VIEW_COUNTER_SCRIPT = `\n    <script src="${VIEW_COUNTER_SCRIPT_URL}" defer></script>`;
const CV_PDF_PATH = "/SergeyVilgelmCV.pdf";
const CV_PAGE_PATH = "/cv";
const PROJECT_PAGES = [
  {
    slug: "meshwatch",
    name: "meshwatch",
    path: "/projects/meshwatch/",
    shortPath: "/meshwatch/",
  },
];

const BLOG_START_MARKER = "<!-- BLOG:START -->";
const BLOG_END_MARKER = "<!-- BLOG:END -->";
const PROJECTS_START_MARKER = "<!-- PROJECTS:START -->";
const PROJECTS_END_MARKER = "<!-- PROJECTS:END -->";

const CATEGORIES_QUERY = `
  query ($owner: String!, $repo: String!) {
    repository(owner: $owner, name: $repo) {
      discussionCategories(first: 25) {
        nodes {
          id
          slug
          name
        }
      }
    }
  }
`;

const DISCUSSIONS_QUERY = `
  query ($owner: String!, $repo: String!, $categoryId: ID!, $first: Int!) {
    repository(owner: $owner, name: $repo) {
      discussions(
        first: $first
        categoryId: $categoryId
        states: [OPEN]
        orderBy: { field: CREATED_AT, direction: DESC }
      ) {
        nodes {
          id
          number
          title
          url
          createdAt
          updatedAt
          body
          bodyHTML
          bodyText
          labels(first: 5) {
            nodes {
              name
            }
          }
          comments {
            totalCount
          }
        }
      }
    }
  }
`;

const PINNED_PROJECTS_QUERY = `
  query ($owner: String!) {
    user(login: $owner) {
      pinnedItems(first: 6, types: REPOSITORY) {
        nodes {
          ... on Repository {
            name
            nameWithOwner
            description
            url
            primaryLanguage {
              name
            }
          }
        }
      }
    }
  }
`;

export function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function escapeXml(text) {
  return escapeHtml(text);
}

export function slugifyTitle(title, maxLength = 64) {
  const normalized = String(title ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (normalized.length <= maxLength) {
    return normalized;
  }

  const sliced = normalized.slice(0, maxLength);
  const lastDash = sliced.lastIndexOf("-");
  const trimmed = lastDash > Math.floor(maxLength / 2) ? sliced.slice(0, lastDash) : sliced;
  return trimmed.replace(/-+$/g, "");
}

export function getTagPath(tagName) {
  const slug = slugifyTitle(tagName);
  return slug ? `/blog/tag/${slug}/` : "/blog/";
}

export function collectTags(posts) {
  const bySlug = new Map();
  for (const post of posts ?? []) {
    const labels = (post?.labels?.nodes ?? [])
      .map((label) => String(label?.name ?? "").trim())
      .filter(Boolean);
    for (const name of labels) {
      const slug = slugifyTitle(name);
      if (!slug) continue;
      let entry = bySlug.get(slug);
      if (!entry) {
        entry = { slug, name, posts: [] };
        bySlug.set(slug, entry);
      }
      if (!entry.posts.includes(post)) {
        entry.posts.push(post);
      }
    }
  }
  return [...bySlug.values()].sort(
    (a, b) => b.posts.length - a.posts.length || a.name.localeCompare(b.name),
  );
}

export function getPostPath(post) {
  if (post?.number == null) {
    return String(post?.url ?? "/blog/");
  }
  const slug = slugifyTitle(post.title);
  return slug ? `/blog/${post.number}-${slug}/` : `/blog/${post.number}/`;
}

export function getPostUrl(post, config = DEFAULT_CONFIG) {
  const postPath = getPostPath(post);
  if (/^https?:\/\//i.test(postPath)) {
    return postPath;
  }
  const siteUrl = (config.siteUrl ?? DEFAULT_CONFIG.siteUrl).replace(/\/+$/, "");
  return `${siteUrl}${postPath}`;
}

// A post first published elsewhere names the original in a comment at the very
// start of its body: <!-- canonical: https://example.com/original -->
export function getCanonicalUrl(post, config = DEFAULT_CONFIG) {
  const match = /^\s*<!--\s*canonical:\s*(https:\/\/\S+)\s*-->/i.exec(
    String(post?.body ?? ""),
  );
  return match && URL.canParse(match[1])
    ? match[1]
    : getPostUrl(post, config);
}

const ALLOWED_INLINE_TAGS = new Set([
  "a",
  "b",
  "br",
  "code",
  "del",
  "em",
  "i",
  "s",
  "strong",
  "sub",
  "sup",
]);

const ALLOWED_ARTICLE_TAGS = new Set([
  "a",
  "abbr",
  "b",
  "blockquote",
  "br",
  "code",
  "dd",
  "del",
  "details",
  "div",
  "dl",
  "dt",
  "em",
  "figcaption",
  "figure",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "hr",
  "i",
  "img",
  "ins",
  "kbd",
  "li",
  "mark",
  "ol",
  "p",
  "picture",
  "pre",
  "s",
  "samp",
  "small",
  "span",
  "strong",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "tfoot",
  "th",
  "thead",
  "tr",
  "ul",
]);

const VOID_TAGS = new Set(["br", "hr", "img"]);

function extractAttr(attrString, attrName) {
  const regex = new RegExp(
    `\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`,
    "i",
  );
  const match = attrString.match(regex);
  if (!match) return null;
  return (match[1] ?? match[2] ?? match[3] ?? "").trim();
}

function extractSafeHref(attrString, { allowHash = false } = {}) {
  const rawHref = extractAttr(attrString, "href");
  if (!rawHref) return null;
  if (
    /^https?:\/\//i.test(rawHref) ||
    /^mailto:/i.test(rawHref) ||
    (allowHash && rawHref.startsWith("#"))
  ) {
    return rawHref;
  }
  return null;
}

const PRIVATE_GH_IMAGE_RE =
  /^https:\/\/private-user-images\.githubusercontent\.com\/\d+\/\d+-([0-9a-f-]{36})\.([a-z0-9]+)(?:\?.*)?$/i;

export function normalizeGithubImageUrl(url) {
  const match = String(url ?? "").match(PRIVATE_GH_IMAGE_RE);
  if (!match) return url;
  return `https://github.com/user-attachments/assets/${match[1]}`;
}

function extractSafeSrc(attrString) {
  const rawSrc = extractAttr(attrString, "src");
  if (!rawSrc) return null;
  if (/^https?:\/\//i.test(rawSrc) || rawSrc.startsWith("/")) {
    return normalizeGithubImageUrl(rawSrc);
  }
  return null;
}

export function sanitizeInlineHtml(html) {
  let cleaned = String(html ?? "")
    .replace(/<(script|style|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>/g,
    (_full, closingSlash, rawTag, attrs) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_INLINE_TAGS.has(tag)) {
        return "";
      }
      if (closingSlash) {
        return tag === "br" ? "" : `</${tag}>`;
      }
      if (tag === "br") {
        return "<br />";
      }
      if (tag === "a") {
        const href = extractSafeHref(attrs);
        if (!href) return "";
        return `<a href="${escapeHtml(href)}">`;
      }
      return `<${tag}>`;
    },
  );

  // Remove orphaned closing </a> tags if opening <a> had an unsafe href.
  let openAnchors = 0;
  cleaned = cleaned.replace(/<(\/?)a(\b[^>]*)?>/gi, (match, closing) => {
    if (closing) {
      if (openAnchors === 0) return "";
      openAnchors -= 1;
      return "</a>";
    }
    openAnchors += 1;
    return match;
  });

  return cleaned.replace(/\s+/g, " ").trim();
}

export function sanitizeArticleHtml(html) {
  let cleaned = String(html ?? "")
    // Strip dangerous/non-content elements completely including their contents.
    .replace(
      /<(script|style|iframe|object|embed|form|button|svg|clipboard-copy)\b[^>]*>[\s\S]*?<\/\1>/gi,
      "",
    )
    // Strip GitHub's heading anchor links (<a class="anchor" ...>...</a>).
    .replace(/<a\b[^>]*\bclass\s*=\s*["'][^"']*\banchor\b[^"']*["'][^>]*>[\s\S]*?<\/a>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "");

  cleaned = cleaned.replace(
    /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)\b([^>]*)>/g,
    (_full, closingSlash, rawTag, attrs) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_ARTICLE_TAGS.has(tag)) {
        return "";
      }
      if (closingSlash) {
        return VOID_TAGS.has(tag) ? "" : `</${tag}>`;
      }
      if (tag === "br" || tag === "hr") {
        return `<${tag} />`;
      }
      if (tag === "a") {
        const href = extractSafeHref(attrs, { allowHash: true });
        if (!href) return "";
        const title = extractAttr(attrs, "title");
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
        return `<a href="${escapeHtml(href)}"${titleAttr}>`;
      }
      if (tag === "img") {
        const src = extractSafeSrc(attrs);
        if (!src) return "";
        const alt = extractAttr(attrs, "alt") ?? "";
        const width = extractAttr(attrs, "width");
        const height = extractAttr(attrs, "height");
        const parts = [
          `src="${escapeHtml(src)}"`,
          `alt="${escapeHtml(alt)}"`,
          'loading="lazy"',
        ];
        if (width && /^\d+$/.test(width)) parts.push(`width="${width}"`);
        if (height && /^\d+$/.test(height)) parts.push(`height="${height}"`);
        return `<img ${parts.join(" ")} />`;
      }

      const keptAttrs = [];
      const id = extractAttr(attrs, "id");
      if (id && /^[a-zA-Z0-9_-]+$/.test(id)) {
        keptAttrs.push(`id="${escapeHtml(id)}"`);
      }

      const rawClass = extractAttr(attrs, "class");
      if (rawClass) {
        const safeClasses = rawClass
          .split(/\s+/)
          .filter((cls) => /^(pl-[a-z0-9-]+|highlight|highlight-source-[a-z0-9-]+|markdown-alert(?:-[a-z]+)?|markdown-alert-title)$/.test(cls));
        if (safeClasses.length > 0) {
          keptAttrs.push(`class="${escapeHtml(safeClasses.join(" "))}"`);
        }
      }

      if (tag === "td" || tag === "th") {
        const align = extractAttr(attrs, "align");
        if (align && /^(left|center|right)$/i.test(align)) {
          keptAttrs.push(`align="${align.toLowerCase()}"`);
        }
        const colspan = extractAttr(attrs, "colspan");
        if (colspan && /^\d+$/.test(colspan)) {
          keptAttrs.push(`colspan="${colspan}"`);
        }
        const rowspan = extractAttr(attrs, "rowspan");
        if (rowspan && /^\d+$/.test(rowspan)) {
          keptAttrs.push(`rowspan="${rowspan}"`);
        }
      }

      if (tag === "details") {
        if (/\bopen\b/i.test(attrs)) {
          keptAttrs.push("open");
        }
      }

      return keptAttrs.length > 0
        ? `<${tag} ${keptAttrs.join(" ")}>`
        : `<${tag}>`;
    },
  );

  // Remove orphaned closing </a> tags if opening <a> had an unsafe href.
  let openAnchors = 0;
  cleaned = cleaned.replace(/<(\/?)a(\b[^>]*)?>/gi, (match, closing) => {
    if (closing) {
      if (openAnchors === 0) return "";
      openAnchors -= 1;
      return "</a>";
    }
    openAnchors += 1;
    return match;
  });

  // Wrap tables so wide benchmark tables scroll cleanly on mobile.
  cleaned = cleaned
    .replace(/<table\b/gi, '<div class="table-wrap"><table')
    .replace(/<\/table>/gi, "</table></div>");

  return cleaned.trim();
}

function stripTags(html) {
  return String(html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractFirstImageUrl(bodyHTML, config = DEFAULT_CONFIG) {
  const html = String(bodyHTML ?? "");
  const imgRegex = /<img\b([^>]*)>/gi;
  let match;
  while ((match = imgRegex.exec(html)) !== null) {
    const src = extractSafeSrc(match[1]);
    if (!src) continue;
    if (/^https?:\/\//i.test(src)) {
      return src;
    }
    if (src.startsWith("/")) {
      const siteUrl = (config.siteUrl ?? DEFAULT_CONFIG.siteUrl).replace(
        /\/+$/,
        "",
      );
      return `${siteUrl}${src}`;
    }
  }
  return null;
}

export function extractFirstParagraph(bodyHTML, bodyText = "") {
  const html = String(bodyHTML ?? "");
  const paragraphRegex = /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi;

  let match;
  while ((match = paragraphRegex.exec(html)) !== null) {
    const candidate = sanitizeInlineHtml(match[1]);
    if (stripTags(candidate).length > 0) {
      return candidate;
    }
  }

  const fallbackParagraph = String(bodyText ?? "")
    .split(/\r?\n\s*\r?\n/)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .find((part) => part.length > 0);

  if (!fallbackParagraph) {
    return "";
  }

  const truncated =
    fallbackParagraph.length > 400
      ? `${fallbackParagraph.slice(0, 397).trimEnd()}…`
      : fallbackParagraph;
  return escapeHtml(truncated);
}

export function extractPlainDescription(post, maxLength = 200) {
  const firstPara = extractFirstParagraph(post?.bodyHTML, post?.bodyText);
  const plain = stripTags(firstPara)
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .trim();
  if (!plain) return "";
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

export function estimateReadingTimeMinutes(bodyText = "", bodyHTML = "") {
  const source = String(bodyText ?? "").trim() || stripTags(bodyHTML);
  if (!source) return null;
  const words = source.split(/\s+/).filter(Boolean).length;
  if (words === 0) return null;
  return Math.max(1, Math.round(words / 200));
}

export function formatDisplayDate(isoDate) {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function renderTagPillsHtml(labels, { activeSlug = null } = {}) {
  return labels
    .map((name) => {
      const href = escapeHtml(getTagPath(name));
      const slug = slugifyTitle(name);
      const current = activeSlug && slug === activeSlug ? ' aria-current="page"' : "";
      return `<li><a class="article-tag" href="${href}"${current}>${escapeHtml(name)}</a></li>`;
    })
    .join("");
}

function renderArticleCardHtml(post, { indent = "          ", activeTagSlug = null } = {}) {
  const title = escapeHtml(post.title);
  const postPath = getPostPath(post);
  const href = escapeHtml(postPath);
  const viewCountSpan = postPath.startsWith("/")
    ? `<span class="post-views" data-view-count="${href}"></span>`
    : "";
  const isoDate = escapeHtml(post.createdAt);
  const displayDate = escapeHtml(formatDisplayDate(post.createdAt));
  const readingMinutes = estimateReadingTimeMinutes(
    post.bodyText,
    post.bodyHTML,
  );
  const commentCount = Number(post.comments?.totalCount ?? 0);
  const labels = (post.labels?.nodes ?? [])
    .map((label) => String(label?.name ?? "").trim())
    .filter(Boolean);
  const excerptHtml = extractFirstParagraph(post.bodyHTML, post.bodyText);

  const lines = [`${indent}<article class="article-card">`];

  const metaParts = [];
  if (displayDate) {
    metaParts.push(`<time datetime="${isoDate}">${displayDate}</time>`);
  }
  if (readingMinutes) {
    metaParts.push(`<span>${readingMinutes} min read</span>`);
  }
  if (commentCount > 0) {
    const commentWord = commentCount === 1 ? "comment" : "comments";
    metaParts.push(`<span>${commentCount} ${commentWord}</span>`);
  }

  if (metaParts.length > 0 || viewCountSpan || labels.length > 0) {
    lines.push(`${indent}  <div class="article-meta">`);
    if (metaParts.length > 0 || viewCountSpan) {
      lines.push(
        `${indent}    <div class="article-meta-info">${metaParts.join('<span aria-hidden="true">&middot;</span>')}${viewCountSpan}</div>`,
      );
    }
    if (labels.length > 0) {
      const tagItems = renderTagPillsHtml(labels, { activeSlug: activeTagSlug });
      lines.push(
        `${indent}    <ul class="article-tags" aria-label="Topics">${tagItems}</ul>`,
      );
    }
    lines.push(`${indent}  </div>`);
  }

  lines.push(
    `${indent}  <h2 class="article-title">`,
    `${indent}    <a href="${href}">${title}</a>`,
    `${indent}  </h2>`,
  );

  if (excerptHtml) {
    lines.push(`${indent}  <p class="article-excerpt">${excerptHtml}</p>`);
  }

  lines.push(
    `${indent}  <a href="${href}" class="article-read-more">Read full article &rarr;</a>`,
    `${indent}</article>`,
  );

  return lines.join("\n");
}

export function renderArticlesHtml(
  posts,
  { discussionsUrl, allArticlesUrl = "/blog/" },
) {
  if (!posts.length) {
    return [
      '        <p class="articles-empty">',
      "          No articles published yet. Check back soon or visit",
      `          <a href="${escapeHtml(discussionsUrl)}">GitHub Discussions</a>.`,
      "        </p>",
    ].join("\n");
  }

  const items = posts.map((post) => renderArticleCardHtml(post));

  return [
    '        <div class="articles-list">',
    ...items,
    "        </div>",
    '        <footer class="articles-footer">',
    `          <a href="${escapeHtml(allArticlesUrl)}" class="articles-all-link">All Articles</a>`,
    "        </footer>",
  ].join("\n");
}

const SHARED_BLOG_CSS = `
      :root {
        --bg: #ffffff;
        --bg-header: rgba(255, 255, 255, 0.94);
        --bg-subtle: #f3f4f6;
        --bg-code: #f6f8fa;
        --text: #111827;
        --text-muted: #525866;
        --border: #e5e7eb;
        --link: #0d6efd;
        --link-hover: #0a58ca;
        --shadow-md: 0 10px 25px rgba(17, 24, 39, 0.12);
        --header-height: 4rem;
        --pl-c: #6e7781;
        --pl-k: #cf222e;
        --pl-s: #0a3069;
        --pl-en: #8250df;
        --pl-c1: #0550ae;
        --pl-v: #953800;
        --pl-ent: #116329;
      }

      @media (prefers-color-scheme: dark) {
        :root:not([data-theme="light"]) {
          --bg: #0d1117;
          --bg-header: rgba(13, 17, 23, 0.92);
          --bg-subtle: #161b22;
          --bg-code: #161b22;
          --text: #e6edf3;
          --text-muted: #8b949e;
          --border: #30363d;
          --link: #58a6ff;
          --link-hover: #79c0ff;
          --shadow-md: 0 10px 25px rgba(0, 0, 0, 0.45);
          --pl-c: #8b949e;
          --pl-k: #ff7b72;
          --pl-s: #a5d6ff;
          --pl-en: #d2a8ff;
          --pl-c1: #79c0ff;
          --pl-v: #ffa657;
          --pl-ent: #7ee787;
        }
      }

      :root[data-theme="dark"] {
        --bg: #0d1117;
        --bg-header: rgba(13, 17, 23, 0.92);
        --bg-subtle: #161b22;
        --bg-code: #161b22;
        --text: #e6edf3;
        --text-muted: #8b949e;
        --border: #30363d;
        --link: #58a6ff;
        --link-hover: #79c0ff;
        --shadow-md: 0 10px 25px rgba(0, 0, 0, 0.45);
        --pl-c: #8b949e;
        --pl-k: #ff7b72;
        --pl-s: #a5d6ff;
        --pl-en: #d2a8ff;
        --pl-c1: #79c0ff;
        --pl-v: #ffa657;
        --pl-ent: #7ee787;
      }

      *,
      *::before,
      *::after {
        box-sizing: border-box;
      }

      html {
        scroll-behavior: smooth;
      }

      body {
        margin: 0;
        padding-top: calc(var(--header-height) + 1.5rem);
        padding-bottom: 4rem;
        background-color: var(--bg);
        color: var(--text);
        font-family:
          system-ui,
          -apple-system,
          "Segoe UI",
          Roboto,
          "Helvetica Neue",
          Arial,
          sans-serif;
        font-size: 1rem;
        line-height: 1.65;
        -webkit-font-smoothing: antialiased;
      }

      a {
        color: var(--link);
        text-decoration: underline;
        text-underline-offset: 0.16em;
      }

      a:hover {
        color: var(--link-hover);
      }

      a:focus-visible,
      button:focus-visible,
      summary:focus-visible {
        outline: 2px solid var(--link);
        outline-offset: 2px;
        border-radius: 0.25rem;
      }

      .container {
        width: 100%;
        max-width: 820px;
        margin-inline: auto;
        padding-inline: 1.25rem;
      }

      .icon {
        display: inline-block;
        width: 1em;
        height: 1em;
        fill: currentColor;
        vertical-align: -0.125em;
        flex-shrink: 0;
      }

      .site-header {
        position: fixed;
        top: 0;
        inset-inline: 0;
        z-index: 100;
        background-color: var(--bg-header);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--border);
      }

      .navbar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        min-height: var(--header-height);
        gap: 0.5rem 1rem;
      }

      .navbar-brand {
        font-size: 1.35rem;
        font-weight: 700;
        letter-spacing: -0.015em;
        color: var(--text);
        text-decoration: none;
      }

      .navbar-brand:hover {
        color: var(--text);
      }

      .nav-toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.45rem 0.6rem;
        background: transparent;
        border: 1px solid var(--border);
        border-radius: 0.4rem;
        color: var(--text);
        cursor: pointer;
      }

      .nav-toggle:hover {
        background-color: var(--bg-subtle);
      }

      .nav-menu {
        display: none;
        width: 100%;
        padding: 0.5rem 0 0.75rem;
        border-top: 1px solid var(--border);
      }

      .nav-menu.is-open {
        display: block;
      }

      .nav-list {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        list-style: none;
        margin: 0;
        padding: 0;
      }

      .nav-link {
        display: inline-flex;
        align-items: center;
        gap: 0.2rem;
        padding: 0.45rem 0.65rem;
        border-radius: 0.375rem;
        color: var(--text-muted);
        text-decoration: none;
        font-weight: 500;
        cursor: pointer;
      }

      .nav-link:hover,
      .nav-link:focus-visible,
      .nav-link[aria-current="page"] {
        color: var(--text);
        background-color: var(--bg-subtle);
      }

      .nav-dropdown {
        position: relative;
      }

      .nav-dropdown > summary {
        list-style: none;
      }

      .nav-dropdown > summary::-webkit-details-marker {
        display: none;
      }

      .nav-dropdown .caret {
        width: 0.85rem;
        height: 0.85rem;
        margin-left: 0.1rem;
        transition: transform 0.15s ease;
      }

      .nav-dropdown[open] .caret {
        transform: rotate(180deg);
      }

      .dropdown-menu {
        list-style: none;
        margin: 0.35rem 0 0;
        padding: 0.35rem;
        min-width: 10.5rem;
        background-color: var(--bg);
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        box-shadow: var(--shadow-md);
      }

      .dropdown-item {
        display: block;
        padding: 0.45rem 0.75rem;
        border-radius: 0.35rem;
        color: var(--text);
        text-decoration: none;
        font-size: 0.95rem;
      }

      .dropdown-item:hover,
      .dropdown-item:focus-visible,
      .dropdown-item[aria-current="page"] {
        background-color: var(--bg-subtle);
        color: var(--text);
      }

      @media (min-width: 768px) {
        .nav-toggle {
          display: none;
        }

        .nav-menu {
          display: block;
          width: auto;
          padding: 0;
          border-top: 0;
        }

        .nav-list {
          flex-direction: row;
          align-items: center;
          gap: 0.25rem;
        }

        .dropdown-menu {
          position: absolute;
          right: 0;
          top: 100%;
          z-index: 200;
        }
      }

      .theme-toggle {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 0.45rem 0.55rem;
        background: transparent;
        border: 0;
        border-radius: 0.375rem;
        color: var(--text-muted);
        cursor: pointer;
      }

      .theme-toggle:hover,
      .theme-toggle:focus-visible {
        color: var(--text);
        background-color: var(--bg-subtle);
      }

      .theme-toggle .icon-sun {
        display: none;
      }

      :root[data-theme="dark"] .theme-toggle .icon-sun {
        display: inline-block;
      }

      :root[data-theme="dark"] .theme-toggle .icon-moon {
        display: none;
      }

      @media (prefers-color-scheme: dark) {
        :root:not([data-theme="light"]) .theme-toggle .icon-sun {
          display: inline-block;
        }

        :root:not([data-theme="light"]) .theme-toggle .icon-moon {
          display: none;
        }
      }

      .breadcrumb {
        margin-bottom: 1.25rem;
        font-size: 0.9rem;
      }

      .breadcrumb a {
        color: var(--text-muted);
        text-decoration: none;
      }

      .breadcrumb a:hover {
        color: var(--link);
        text-decoration: underline;
      }

      .article-meta {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem 0.85rem;
        margin-bottom: 0.75rem;
        font-size: 0.875rem;
        color: var(--text-muted);
      }

      .article-meta-info {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
      }

      .post-views:empty {
        display: none;
      }

      .post-views:not(:first-child):not(:empty)::before {
        content: "\\00b7";
        margin-right: 0.45rem;
      }

      .post-views:not(:empty)::after {
        content: " views";
      }

      .article-tags {
        display: inline-flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        list-style: none;
        margin: 0;
        padding: 0;
      }

      .article-tag {
        display: inline-block;
        padding: 0.12rem 0.55rem;
        border-radius: 999px;
        background-color: var(--bg-subtle);
        border: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 0.75rem;
        font-weight: 500;
        line-height: 1.4;
        text-decoration: none;
        transition:
          border-color 0.12s ease,
          color 0.12s ease;
      }

      a.article-tag:hover,
      a.article-tag:focus-visible,
      a.article-tag[aria-current="page"] {
        border-color: var(--link);
        color: var(--link);
        text-decoration: none;
      }

      .tag-filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        list-style: none;
        margin: -0.75rem 0 1.75rem;
        padding: 0;
      }

      .tag-filter-bar .article-tag {
        font-size: 0.82rem;
        padding: 0.2rem 0.65rem;
      }

      .post-title,
      .page-title {
        margin: 0 0 1.25rem;
        font-size: clamp(1.75rem, 3.2vw, 2.35rem);
        font-weight: 750;
        line-height: 1.2;
        letter-spacing: -0.025em;
      }

      .page-subtitle {
        margin: -0.5rem 0 2rem;
        color: var(--text-muted);
        font-size: 1.05rem;
      }

      /* Archive cards */
      .articles-list {
        display: flex;
        flex-direction: column;
      }

      .article-card {
        padding-block: 1.75rem;
        border-bottom: 1px solid var(--border);
      }

      .article-card:first-child {
        padding-top: 0.5rem;
      }

      .article-title {
        margin: 0 0 0.75rem;
        font-size: clamp(1.4rem, 2.5vw, 1.85rem);
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: -0.02em;
      }

      .article-title a {
        color: var(--text);
        text-decoration: none;
      }

      .article-title a:hover {
        color: var(--link-hover);
        text-decoration: underline;
      }

      .article-excerpt {
        margin: 0 0 0.9rem;
        font-size: 1.025rem;
        line-height: 1.65;
        color: var(--text-muted);
      }

      .article-read-more {
        font-weight: 500;
        text-decoration: none;
      }

      .article-read-more:hover {
        text-decoration: underline;
      }

      /* Full article prose */
      .article-body {
        font-size: 1.05rem;
        line-height: 1.75;
      }

      .article-body > :first-child {
        margin-top: 0;
      }

      .article-body h1,
      .article-body h2,
      .article-body h3,
      .article-body h4 {
        margin: 2rem 0 0.75rem;
        line-height: 1.3;
        letter-spacing: -0.015em;
      }

      .article-body h2 {
        font-size: 1.5rem;
        padding-bottom: 0.35rem;
        border-bottom: 1px solid var(--border);
      }

      .article-body h3 {
        font-size: 1.25rem;
      }

      .article-body p {
        margin: 0 0 1.15rem;
      }

      .article-body ul,
      .article-body ol {
        margin: 0 0 1.15rem;
        padding-left: 1.5rem;
      }

      .article-body li {
        margin-bottom: 0.4rem;
      }

      .article-body blockquote {
        margin: 1.25rem 0;
        padding: 0.5rem 1rem;
        border-left: 3px solid var(--border);
        color: var(--text-muted);
        background-color: var(--bg-subtle);
        border-radius: 0 0.375rem 0.375rem 0;
      }

      .article-body blockquote > :last-child {
        margin-bottom: 0;
      }

      .article-body hr {
        border: 0;
        border-top: 1px solid var(--border);
        margin: 2rem 0;
      }

      .article-body img {
        display: block;
        max-width: 100%;
        height: auto;
        margin: 1.25rem auto;
        border-radius: 0.5rem;
        border: 1px solid var(--border);
      }

      .article-body code {
        font-family:
          ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.88em;
        padding: 0.12em 0.35em;
        border-radius: 0.25rem;
        background-color: var(--bg-code);
      }

      .article-body pre {
        margin: 1.25rem 0;
        padding: 1rem 1.15rem;
        overflow-x: auto;
        border-radius: 0.5rem;
        background-color: var(--bg-code);
        border: 1px solid var(--border);
        line-height: 1.5;
      }

      .article-body pre code {
        padding: 0;
        background: transparent;
        font-size: 0.875rem;
      }

      .table-wrap {
        overflow-x: auto;
        margin: 1.25rem 0;
      }

      .article-body table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.925rem;
      }

      .article-body th,
      .article-body td {
        padding: 0.55rem 0.75rem;
        border: 1px solid var(--border);
        text-align: left;
      }

      .article-body th {
        background-color: var(--bg-subtle);
        font-weight: 600;
      }

      /* GitHub syntax highlighting classes */
      .pl-c { color: var(--pl-c); }
      .pl-k { color: var(--pl-k); }
      .pl-s, .pl-pds { color: var(--pl-s); }
      .pl-en { color: var(--pl-en); }
      .pl-c1 { color: var(--pl-c1); }
      .pl-v, .pl-smi { color: var(--pl-v); }
      .pl-ent { color: var(--pl-ent); }

      .post-comments {
        margin-top: 2.5rem;
        padding-top: 2rem;
        border-top: 1px solid var(--border);
      }

      .site-footer {
        margin-top: 3rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--border);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1.25rem;
        font-size: 0.875rem;
        color: var(--text-muted);
      }

      .site-footer-links {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 1rem;
      }

      .site-footer-links a {
        color: var(--text-muted);
        text-decoration: none;
      }

      .site-footer-links a:hover {
        color: var(--link);
        text-decoration: underline;
      }
`;

const THEME_INIT_SCRIPT = `
    <script>
      (() => {
        try {
          const saved = localStorage.getItem("theme");
          if (saved === "light" || saved === "dark") {
            document.documentElement.dataset.theme = saved;
          }
        } catch {
          // Ignore storage access errors
        }
      })();
    </script>`;

const THEME_TOGGLE_SCRIPT = `
    <script>
      (() => {
        const themeToggle = document.querySelector(".theme-toggle");
        if (themeToggle) {
          const mediaDark = window.matchMedia("(prefers-color-scheme: dark)");
          const getEffectiveTheme = () =>
            document.documentElement.dataset.theme ||
            (mediaDark.matches ? "dark" : "light");
          const syncGiscus = (theme) => {
            const frame = document.querySelector("iframe.giscus-frame");
            if (frame?.contentWindow) {
              frame.contentWindow.postMessage(
                { giscus: { setConfig: { theme } } },
                "https://giscus.app",
              );
            }
          };
          const sync = () => {
            const theme = getEffectiveTheme();
            themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
            syncGiscus(theme);
          };
          sync();
          mediaDark.addEventListener("change", sync);
          themeToggle.addEventListener("click", () => {
            const next = getEffectiveTheme() === "dark" ? "light" : "dark";
            document.documentElement.dataset.theme = next;
            try {
              localStorage.setItem("theme", next);
            } catch {
              // Ignore storage access errors
            }
            sync();
          });
        }

        const navToggle = document.querySelector(".nav-toggle");
        const navMenu = document.getElementById("nav-menu");
        if (navToggle && navMenu) {
          navToggle.addEventListener("click", () => {
            const isOpen = navMenu.classList.toggle("is-open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
          });
        }

        const dropdowns = [...document.querySelectorAll(".nav-dropdown")];
        for (const dropdown of dropdowns) {
          dropdown.addEventListener("toggle", () => {
            if (!dropdown.open) return;
            for (const other of dropdowns) {
              if (other !== dropdown && other.open) {
                other.open = false;
              }
            }
          });
        }
        document.addEventListener("click", (event) => {
          for (const dropdown of dropdowns) {
            if (dropdown.open && !dropdown.contains(event.target)) {
              dropdown.open = false;
            }
          }
        });
        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            for (const dropdown of dropdowns) {
              dropdown.open = false;
            }
          }
        });
      })();
    </script>`;

const PROJECT_PAGE_CSS = `
      .project-hero {
        margin-bottom: 2.25rem;
      }

      .project-title-row {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 0.75rem;
      }

      .project-icon {
        width: 56px;
        height: 56px;
        border-radius: 13px;
        border: 1px solid var(--border);
        flex-shrink: 0;
      }

      .project-title-row .page-title {
        margin: 0;
      }

      .project-badges {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
        margin-top: 0.3rem;
      }

      .project-badge {
        display: inline-block;
        padding: 0.1rem 0.55rem;
        border-radius: 999px;
        background-color: var(--bg-subtle);
        border: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 0.75rem;
        font-weight: 500;
      }

      .project-lead {
        margin: 0 0 1.25rem;
        font-size: 1.08rem;
        line-height: 1.65;
        color: var(--text-muted);
      }

      .project-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-bottom: 1.75rem;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.52rem 1rem;
        border-radius: 0.45rem;
        border: 1px solid var(--border);
        background-color: var(--bg-subtle);
        color: var(--text);
        font-weight: 600;
        font-size: 0.94rem;
        text-decoration: none;
        transition:
          border-color 0.12s ease,
          background-color 0.12s ease,
          color 0.12s ease;
      }

      .btn:hover {
        border-color: var(--link);
        color: var(--link);
        text-decoration: none;
      }

      .btn-primary {
        background-color: var(--link);
        border-color: var(--link);
        color: #ffffff;
      }

      .btn-primary:hover {
        background-color: var(--link-hover);
        border-color: var(--link-hover);
        color: #ffffff;
      }

      .shot-figure {
        margin: 0;
      }

      .shot-trigger {
        display: block;
        width: 100%;
        padding: 0;
        border: 0;
        background: transparent;
        cursor: zoom-in;
      }

      .shot-figure img {
        display: block;
        width: 100%;
        height: auto;
        border-radius: 0.6rem;
        border: 1px solid var(--border);
        box-shadow: var(--shadow-md);
      }

      .shot-figure figcaption {
        margin-top: 0.6rem;
        font-size: 0.875rem;
        color: var(--text-muted);
        text-align: center;
      }

      .project-section {
        margin-top: 2.5rem;
      }

      .project-section h2 {
        margin: 0 0 1rem;
        font-size: 1.45rem;
        line-height: 1.3;
        letter-spacing: -0.015em;
        padding-bottom: 0.35rem;
        border-bottom: 1px solid var(--border);
      }

      .feature-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0.9rem;
      }

      @media (min-width: 640px) {
        .feature-grid {
          grid-template-columns: repeat(2, minmax(0, 1fr));
        }
      }

      .feature-card {
        padding: 1rem 1.1rem;
        border-radius: 0.55rem;
        border: 1px solid var(--border);
        background-color: var(--bg-subtle);
      }

      .feature-card h3 {
        margin: 0 0 0.35rem;
        font-size: 1.02rem;
        font-weight: 650;
      }

      .feature-card p {
        margin: 0;
        font-size: 0.92rem;
        line-height: 1.55;
        color: var(--text-muted);
      }

      .screenshot-grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .project-section pre {
        margin: 0.75rem 0 1.25rem;
        padding: 0.95rem 1.1rem;
        overflow-x: auto;
        border-radius: 0.5rem;
        background-color: var(--bg-code);
        border: 1px solid var(--border);
        line-height: 1.5;
      }

      .project-section code {
        font-family:
          ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
        font-size: 0.88em;
        padding: 0.12em 0.35em;
        border-radius: 0.25rem;
        background-color: var(--bg-code);
        white-space: nowrap;
      }

      .project-section pre code {
        padding: 0;
        background: transparent;
        font-size: 0.875rem;
        white-space: pre;
      }

      .license-box {
        padding: 1.1rem 1.2rem;
        border-radius: 0.55rem;
        border: 1px solid var(--border);
        background-color: var(--bg-subtle);
      }

      .license-box p {
        margin: 0 0 0.75rem;
        font-size: 0.95rem;
      }

      .license-box p:last-child {
        margin-bottom: 0;
      }

      dialog.lightbox {
        padding: 0;
        border: 0;
        background: transparent;
        max-width: min(94vw, 1360px);
        max-height: 92vh;
        overflow: visible;
      }

      dialog.lightbox::backdrop {
        background: rgba(0, 0, 0, 0.82);
        backdrop-filter: blur(4px);
      }

      .lightbox-inner {
        position: relative;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.6rem;
      }

      .lightbox-inner img {
        max-width: 94vw;
        max-height: 82vh;
        width: auto;
        height: auto;
        border-radius: 0.6rem;
        border: 1px solid var(--border);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.6);
      }

      .lightbox-caption {
        margin: 0;
        color: #e6edf3;
        font-size: 0.9rem;
        text-align: center;
      }

      .lightbox-close {
        position: absolute;
        top: -2.25rem;
        right: 0;
        padding: 0.25rem 0.65rem;
        border-radius: 0.375rem;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(13, 17, 23, 0.85);
        color: #ffffff;
        font-size: 0.85rem;
        cursor: pointer;
      }

      .demo-embed-shell {
        margin-top: 0.85rem;
        border-radius: 0.65rem;
        border: 1px solid var(--border);
        overflow: hidden;
        background: #0e1015;
      }

      .demo-launcher {
        position: relative;
        min-height: 360px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        padding: 2.25rem 1.5rem;
        background:
          radial-gradient(circle at 50% 35%, rgba(56, 139, 253, 0.16), transparent 62%),
          linear-gradient(180deg, rgba(14, 17, 23, 0.92), rgba(11, 14, 20, 0.98));
        color: #e6edf3;
      }

      .demo-launcher h3 {
        margin: 0 0 0.5rem;
        font-size: 1.2rem;
        color: #ffffff;
      }

      .demo-launcher p {
        margin: 0 0 1.25rem;
        max-width: 560px;
        font-size: 0.94rem;
        line-height: 1.55;
        color: #9da7b3;
      }

      .demo-launcher-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.7rem;
        justify-content: center;
      }

      .demo-launcher-note {
        margin-top: 1rem;
        font-size: 0.8rem;
        color: #7d8590;
      }

      .demo-iframe-wrap {
        position: relative;
        width: 100%;
        height: 660px;
        background: #0e1015;
      }

      .demo-iframe-wrap iframe {
        display: block;
        width: 100%;
        height: 100%;
        border: 0;
      }

      @media (max-width: 720px) {
        .demo-iframe-wrap {
          height: 760px;
        }
      }
`;

function renderSharedChrome({ isBlogIndex = false, activeProject = null } = {}) {
  const projectItems = PROJECT_PAGES.map(
    (project) =>
      `                  <li><a class="dropdown-item" href="${escapeHtml(project.path)}"${activeProject === project.slug ? ' aria-current="page"' : ""}>${escapeHtml(project.name)}</a></li>`,
  ).join("\n");

  const header = `    <header class="site-header">
      <nav class="navbar container" aria-label="Primary">
        <a class="navbar-brand" href="/">Sergey Vilgelm</a>
        <button
          class="nav-toggle"
          type="button"
          aria-controls="nav-menu"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18v2H3V6zm0 5h18v2H3v-2zm0 5h18v2H3v-2z" />
          </svg>
        </button>
        <div class="nav-menu" id="nav-menu">
          <ul class="nav-list">
            <li><a class="nav-link" href="/blog/"${isBlogIndex ? ' aria-current="page"' : ""}>Blog</a></li>
            <li>
              <details class="nav-dropdown">
                <summary class="nav-link"${activeProject ? ' aria-current="page"' : ""}>
                  Projects
                  <svg class="icon caret" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 10l5 5 5-5H7z" />
                  </svg>
                </summary>
                <ul class="dropdown-menu">
${projectItems}
                </ul>
              </details>
            </li>
            <li><a class="nav-link" href="/#about">About</a></li>
            <li><a class="nav-link" href="${CV_PAGE_PATH}">CV</a></li>
            <li>
              <button class="theme-toggle" type="button" aria-label="Toggle color theme" aria-pressed="false">
                <svg class="icon icon-moon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12.3 4.9c.4-.2.6-.7.5-1.1s-.6-.8-1.1-.8c-4.9.1-8.7 4.1-8.7 9 0 5 4 9 9 9 3.8 0 7.1-2.4 8.4-5.9.2-.4 0-.9-.4-1.2-.4-.3-.9-.2-1.2.1-1 .9-2.3 1.4-3.7 1.4-3.1 0-5.7-2.5-5.7-5.7 0-1.9 1.1-3.8 2.9-4.8z" />
                </svg>
                <svg class="icon icon-sun" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0-5a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0V3a1 1 0 0 1 1-1zm0 16a1 1 0 0 1 1 1v2a1 1 0 1 1-2 0v-2a1 1 0 0 1 1-1zM4.22 5.64a1 1 0 0 1 1.42-1.42l1.41 1.42a1 1 0 1 1-1.41 1.41L4.22 5.64zm12.73 12.72a1 1 0 0 1 1.41-1.41l1.42 1.41a1 1 0 1 1-1.42 1.42l-1.41-1.42zM2 12a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1zm16 0a1 1 0 0 1 1-1h2a1 1 0 1 1 0 2h-2a1 1 0 0 1-1-1zM5.64 19.78a1 1 0 0 1-1.42-1.42l1.42-1.41a1 1 0 1 1 1.41 1.41l-1.41 1.42zM18.36 7.05a1 1 0 0 1-1.41-1.41l1.41-1.42a1 1 0 1 1 1.42 1.42l-1.42 1.41z" />
                </svg>
              </button>
            </li>
          </ul>
        </div>
      </nav>
    </header>`;

  const footer = `    <footer class="site-footer container">
      <span>&copy; Sergey Vilgelm</span>
      <div class="site-footer-links">
        <a href="/blog/">Blog</a>
        <a href="/projects/meshwatch/">meshwatch</a>
        <a href="/feed.xml">RSS</a>
        <a href="https://github.com/SVilgelm">GitHub</a>
        <a href="https://github.com/sponsors/SVilgelm">Sponsor</a>
        <a href="https://x.com/svilgelm">X</a>
        <a rel="me" href="https://mastodon.social/@sergey_vilgelm">Mastodon</a>
      </div>
    </footer>`;

  return { header, footer };
}

export function renderMeshwatchPageHtml(config = DEFAULT_CONFIG) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const pageUrl = `${siteUrl}/projects/meshwatch/`;
  const heroImageUrl = `${siteUrl}/assets/projects/meshwatch/pbr-inspector.png`;
  const title = "meshwatch — Native Rust/wgpu .glb Asset Inspector";
  const description =
    "Fast, local-first, zero-telemetry .glb/.gltf 3D asset inspector and validator built in Rust with native wgpu (Metal on macOS) and egui.";

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "meshwatch",
    applicationCategory: "DeveloperApplication",
    operatingSystem: "macOS, Linux",
    url: pageUrl,
    image: heroImageUrl,
    description,
    softwareRequirements: "macOS (Apple Silicon) for native viewer; macOS or Linux for CLI",
    codeRepository: "https://github.com/sv-tools/meshwatch",
    author: {
      "@type": "Person",
      name: "Sergey Vilgelm",
      url: `${siteUrl}/`,
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  }).replaceAll("<", "\\u003c");

  const { header, footer } = renderSharedChrome({ activeProject: "meshwatch" });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(heroImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(title)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <meta name="twitter:image" content="${escapeHtml(heroImageUrl)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(title)} — Sergey Vilgelm</title>
    <script type="application/ld+json">${jsonLd}</script>${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}${PROJECT_PAGE_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/">&larr; Home</a>
      </div>

      <section class="project-hero">
        <div class="project-title-row">
          <img
            class="project-icon"
            src="/assets/projects/meshwatch/icon.png"
            alt="meshwatch app icon"
            width="56"
            height="56"
          />
          <div>
            <h1 class="page-title">meshwatch</h1>
            <div class="project-badges">
              <span class="project-badge">v0.5.0</span>
              <span class="project-badge">Rust &amp; wgpu (Metal / WebGPU / WebGL2)</span>
              <span class="project-badge">Native KTX2 (BC7/BC5)</span>
              <span class="project-badge">macOS .app &amp; Linux CLI</span>
              <span class="project-badge">Zero Telemetry</span>
              <span class="project-badge">Built-in MCP Server</span>
            </div>
          </div>
        </div>

        <p class="project-lead">
          Fast, local-first, zero-telemetry <code>.glb</code> / <code>.gltf</code>
          3D asset inspector and game-budget validator. Built for indie game
          developers using Rust/wgpu, Bevy, Zig, or custom engines who want to
          verify triangle &amp; vertex counts, watertight &amp; non-manifold
          topology, GPU-skinned animations, native KTX2 (BC7/BC5) textures,
          VRAM footprints, and PBR channels in milliseconds without opening
          Blender.
        </p>

        <div class="project-actions">
          <a class="btn btn-primary" href="#demo">Try Live Web Demo</a>
          <a class="btn" href="#install">Install via Homebrew</a>
          <a class="btn" href="https://github.com/sv-tools/meshwatch/releases">Download macOS .app</a>
          <a class="btn" href="https://github.com/sv-tools/meshwatch">GitHub Repository</a>
          <a class="btn" href="https://github.com/sponsors/SVilgelm?frequency=one-time">Support ($10)</a>
        </div>

        <figure class="shot-figure">
          <button
            class="shot-trigger"
            type="button"
            data-lightbox-src="/assets/projects/meshwatch/pbr-inspector.png"
            data-lightbox-alt="meshwatch v0.2.0 native Metal PBR viewport showing hull-frigate.glb with red open boundary edges, amber non-manifold edges, VRAM and pivot metrics, and live validation panel"
          >
            <img
              src="/assets/projects/meshwatch/pbr-inspector.png"
              alt="meshwatch v0.2.0 native Metal PBR viewport showing hull-frigate.glb with red open boundary edges, amber non-manifold edges, VRAM and pivot metrics, and live validation panel"
              width="1520"
              height="950"
            />
          </button>
          <figcaption>
            Native Metal PBR viewport with multi-tab &amp; side-by-side LOD
            comparison, red open-edge &amp; amber non-manifold highlights,
            estimated VRAM &amp; floor/pivot alignment, and live game-asset
            budget validation.
          </figcaption>
        </figure>
      </section>

      <section id="demo" class="project-section">
        <h2>Interactive Browser Demo (WebAssembly)</h2>
        <p>
          Try the real Rust <code>mw-core</code> + <code>wgpu</code> engine
          directly in your browser (WebGPU with automatic WebGL2 fallback).
          Switch PBR channels, inspect open-edge overlays, tweak validation
          budgets live, or drag-and-drop your own <code>.glb</code> files —
          everything runs 100% locally in WebAssembly with zero uploads.
        </p>
        <div class="demo-embed-shell" id="meshwatch-demo-shell">
          <div class="demo-launcher">
            <h3>Launch Interactive 3D Inspector</h3>
            <p>
              Pre-loaded with a watertight PBR Calibrator, a valid textured cube,
              and an open-edge failure fixture — or drop any local
              <code>.glb</code> model to inspect and validate immediately.
            </p>
            <div class="demo-launcher-actions">
              <button
                class="btn btn-primary"
                type="button"
                id="launch-meshwatch-demo"
              >
                Launch Interactive Demo (~1 MB WASM)
              </button>
              <a class="btn" href="https://meshwatch.vilgelm.com/" target="_blank" rel="noopener">
                Open Fullscreen Demo &nearr;
              </a>
            </div>
            <div class="demo-launcher-note">
              Runs locally via WebGPU (automatic WebGL2 fallback) &middot; No data leaves your browser
            </div>
          </div>
        </div>
      </section>

      <section class="project-section">
        <h2>Key Capabilities</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>Native Metal Viewer, KTX2 &amp; Hot Reload</h3>
            <p>
              Async background loading with native GPU <strong>KTX2</strong>
              (BC7 / BC5 normal Z-reconstruction / BC4 / BC3 / BC1) support,
              optional <code>prefer_ktx2</code> compressed VRAM accounting,
              large embedded PNG/JPG BC7/BC5 savings warnings, ambiguous texture
              root checks, live file-watching <strong>Auto-reload</strong>, and
              a native macOS <code>.app</code> bundle with Finder association.
            </p>
          </div>
          <div class="feature-card">
            <h3>GPU Vertex Skinning &amp; LOD Compare</h3>
            <p>
              Real-time WGSL linear blend skinning with clip picker, timeline
              scrubber, speed, and loop controls — plus synced
              <strong>side-by-side comparison</strong> across open tabs with
              live triangle, open-edge, and VRAM deltas.
            </p>
          </div>
          <div class="feature-card">
            <h3>Strict <code>.meshwatch.toml</code> &amp; External Packs</h3>
            <p>
              Auto-discovers root <code>.meshwatch.toml</code> or loads it
              explicitly via <code>--preset</code> / <code>--config</code>
              (including <code>[[overrides]]</code> globs for out-of-repo packs)
              — validating triangle &amp; <strong>vertex budgets</strong>,
              open-edge severity, <strong>non-manifold</strong> &amp;
              <strong>degenerate triangle</strong> caps, material slots, PBR
              maps, texture limits, VRAM, and floor/pivot.
            </p>
          </div>
          <div class="feature-card">
            <h3>11 Render Modes, Lighting &amp; Overlays</h3>
            <p>
              Instant keypress switching across PBR Lit, Base Color, Normal,
              Metallic, Roughness, Emissive, AO, UVs, procedural
              <strong>UV Checker / Texel Density</strong> (<code>U</code>),
              Clay, and Backfaces — plus Studio/Rim/Flat lighting, Dark/Gray/Light
              backdrops, Turntable (<code>Space</code>), 3D bounds (<code>B</code>),
              and wireframe.
            </p>
          </div>
          <div class="feature-card">
            <h3>Parallel Batch CLI, Diffs, Summaries &amp; Fix Plans</h3>
            <p>
              Multi-threaded <code>rayon</code> batch folder checks
              (<code>meshwatch-cli check -r assets/ --summary</code>) grouping
              failures &amp; warnings by rule with peak metrics,
              <strong>pack/file diffing</strong> (<code>meshwatch-cli diff</code>
              with triangle/VRAM deltas and new/fixed failures), actionable
              <code>--fix-plan</code> hints, and parallel export to
              <code>.glb</code>, <code>.obj</code>, <code>.stl</code>, and
              <code>.ply</code>.
            </p>
          </div>
          <div class="feature-card">
            <h3>Shareable Validation Report Cards</h3>
            <p>
              Export a clean 1600&times;900 PNG summary card with a single click
              (<code>Card</code>) combining the 3D render, geometry/VRAM/pivot
              metrics, and PASS/WARN/FAIL badges for PRs, Slack, or Discord.
            </p>
          </div>
          <div class="feature-card">
            <h3>Headless MCP Server &amp; Contact Sheets</h3>
            <p>
              Exposes Streamable HTTP (<code>127.0.0.1:7842/mcp</code>) and a
              stdio bridge (<code>meshwatch-cli mcp --headless</code>) with
              windowless offscreen GPU rendering — letting AI agents run
              one-call <code>inspect_contact_sheet</code> visual QA (tightly
              framed multi-view PNGs + metrics + <code>fix_plan</code>) and
              <code>diff_assets</code>.
            </p>
          </div>
          <div class="feature-card">
            <h3>Local-First &amp; Zero Telemetry</h3>
            <p>
              No accounts, no cloud uploads, no analytics, and no license
              servers. Single-upload GPU texture aliasing halves VRAM usage and
              everything runs completely offline.
            </p>
          </div>
        </div>
      </section>

      <section class="project-section">
        <h2>Screenshots</h2>
        <div class="screenshot-grid">
          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/meshwatch/uv-checker.png"
              data-lightbox-alt="meshwatch procedural UV Checker and Texel Density mode with 3D bounding box wireframe and floor projection on hull-frigate.glb"
            >
              <img
                src="/assets/projects/meshwatch/uv-checker.png"
                alt="meshwatch procedural UV Checker and Texel Density mode with 3D bounding box wireframe and floor projection on hull-frigate.glb"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Procedural UV Checker &amp; Texel Density view (<code>U</code>)
              with 3D bounding-box wireframe &amp; Y=0 floor projection
              (<code>B</code>) to catch UV stretching, flipped shells, and
              off-floor pivots immediately.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/meshwatch/wireframe-normal.png"
              data-lightbox-alt="meshwatch Normal channel view with wireframe, open-edge, and non-manifold overlays on hull-frigate.glb"
            >
              <img
                src="/assets/projects/meshwatch/wireframe-normal.png"
                alt="meshwatch Normal channel view with wireframe, open-edge, and non-manifold overlays on hull-frigate.glb"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Isolated Normal channel with triangle wireframe and topology edge
              overlay — spot inverted normals, mesh density, open seams (red),
              and non-manifold edges (amber) at a glance.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/meshwatch/character-pbr.png"
              data-lightbox-alt="meshwatch full-viewport PBR render of a 35k-triangle rigged character playing a GPU-skinned animation with external 2K PBR textures"
            >
              <img
                src="/assets/projects/meshwatch/character-pbr.png"
                alt="meshwatch full-viewport PBR render of a 35k-triangle rigged character playing a GPU-skinned animation with external 2K PBR textures"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Full-viewport Metal PBR lighting with real-time GPU-skinned
              animation playback (22 joints, clip selector &amp; timeline
              scrubber) and auto-discovered 2K external <code>albedo</code> /
              <code>normal</code> / <code>orm</code> maps.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="install" class="project-section">
        <h2>Install &amp; Quick Start</h2>
        <p>
          Install via Homebrew from
          <a href="https://github.com/sv-tools/homebrew-apps">sv-tools/homebrew-apps</a>
          (installs <code>meshwatch</code> + <code>meshwatch-cli</code> on macOS
          Apple Silicon, and <code>meshwatch-cli</code> on Linux), or grab the
          macOS <code>.app</code> bundle from
          <a href="https://github.com/sv-tools/meshwatch/releases">GitHub Releases</a>:
        </p>
        <pre><code>brew install sv-tools/apps/meshwatch</code></pre>

        <p>Launch the viewer or validate entire asset folders in CI:</p>
        <pre><code># Open models in tabs (or run windowless offscreen MCP server via --headless)
meshwatch --prefer-ktx2 character.glb character_lod1.glb

# Fast parallel batch summary grouped by rule + peak metrics (supports --preset .meshwatch.toml with [[overrides]])
meshwatch-cli check -r /path/to/pack --preset .meshwatch.toml --summary --top 5

# Compare two asset packs or files (triangle/VRAM deltas + new/fixed failures)
meshwatch-cli diff old_pack/ new_pack/ --preset .meshwatch.toml --prefer-ktx2 --summary --fail-on-regression

# Single-file check with explicit caps + actionable KTX2/Blender fix plan
meshwatch-cli check asset.glb --budget 12000 --max-vertices 16000 --fix-plan

# Convert / repack into self-contained .glb or .obj / .stl / .ply
meshwatch-cli convert model.gltf model_packed.glb</code></pre>

        <p>Or build from source with Cargo:</p>
        <pre><code>git clone https://github.com/sv-tools/meshwatch.git
cd meshwatch
cargo build --release --workspace</code></pre>
      </section>

      <section class="project-section">
        <h2>License &amp; Voluntary Support</h2>
        <div class="license-box">
          <p>
            <strong>meshwatch</strong> is source-available under the custom
            <a href="https://github.com/sv-tools/meshwatch/blob/main/LICENSE.md">Meshwatch Small Business &amp; Indie License</a>
            (adapted from PolyForm Small Business 1.0.0): free for individuals,
            students, noncommercial use, and indie teams with
            <strong>fewer than 10 people</strong> and
            <strong>less than $10,000 USD annual gross revenue</strong>.
          </p>
          <p>
            If meshwatch saves you time — or your organization exceeds the Small
            Business limit — you can support development with a voluntary
            <strong>$10 one-time</strong> contribution or a
            <strong>$500 commercial team license</strong> on
            <a href="https://github.com/sponsors/SVilgelm?frequency=one-time">GitHub Sponsors</a>.
            Honor system: no license keys, no accounts, and no online checks.
          </p>
        </div>
      </section>
    </main>

    <dialog class="lightbox" aria-label="Screenshot preview">
      <div class="lightbox-inner">
        <button class="lightbox-close" type="button" aria-label="Close preview">
          Close (Esc)
        </button>
        <img src="" alt="" />
        <p class="lightbox-caption"></p>
      </div>
    </dialog>
${footer}${THEME_TOGGLE_SCRIPT}
    <script>
      (() => {
        const dialog = document.querySelector("dialog.lightbox");
        if (!dialog) return;
        const img = dialog.querySelector("img");
        const caption = dialog.querySelector(".lightbox-caption");
        const closeBtn = dialog.querySelector(".lightbox-close");
        for (const trigger of document.querySelectorAll("[data-lightbox-src]")) {
          trigger.addEventListener("click", () => {
            img.src = trigger.dataset.lightboxSrc;
            img.alt = trigger.dataset.lightboxAlt || "";
            const figCaption = trigger.closest("figure")?.querySelector("figcaption");
            caption.textContent = figCaption ? figCaption.textContent.trim() : img.alt;
            dialog.showModal();
          });
        }
        closeBtn?.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => {
          if (event.target === dialog) dialog.close();
        });
      })();
      (() => {
        const btn = document.getElementById("launch-meshwatch-demo");
        const shell = document.getElementById("meshwatch-demo-shell");
        if (!btn || !shell) return;
        btn.addEventListener("click", () => {
          shell.innerHTML =
            '<div class="demo-iframe-wrap"><iframe src="https://meshwatch.vilgelm.com/?embed=1" title="meshwatch interactive WebAssembly 3D inspector" allow="fullscreen"></iframe></div>';
        });
      })();
    </script>${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

export function renderPostPageHtml(post, config = DEFAULT_CONFIG) {
  const title = escapeHtml(post.title);
  const postUrl = getPostUrl(post, config);
  const canonicalUrl = getCanonicalUrl(post, config);
  const description = escapeHtml(
    extractPlainDescription(post) || config.siteDescription,
  );
  const ogImage = extractFirstImageUrl(post.bodyHTML, config);
  const isoDate = escapeHtml(post.createdAt);
  const updatedIso = escapeHtml(post.updatedAt || post.createdAt);
  const displayDate = escapeHtml(formatDisplayDate(post.createdAt));
  const readingMinutes = estimateReadingTimeMinutes(
    post.bodyText,
    post.bodyHTML,
  );
  const commentCount = Number(post.comments?.totalCount ?? 0);
  const labels = (post.labels?.nodes ?? [])
    .map((label) => String(label?.name ?? "").trim())
    .filter(Boolean);
  const articleBodyHtml = sanitizeArticleHtml(post.bodyHTML);

  const metaParts = [];
  if (displayDate) {
    metaParts.push(`<time datetime="${isoDate}">${displayDate}</time>`);
  }
  if (readingMinutes) {
    metaParts.push(`<span>${readingMinutes} min read</span>`);
  }
  if (commentCount > 0) {
    const word = commentCount === 1 ? "comment" : "comments";
    metaParts.push(`<span>${commentCount} ${word}</span>`);
  }

  const tagsHtml =
    labels.length > 0
      ? `<ul class="article-tags" aria-label="Topics">${renderTagPillsHtml(labels)}</ul>`
      : "";

  const ogImageMeta = ogImage
    ? [
        `    <meta property="og:image" content="${escapeHtml(ogImage)}" />`,
        '    <meta name="twitter:card" content="summary_large_image" />',
        `    <meta name="twitter:image" content="${escapeHtml(ogImage)}" />`,
      ].join("\n")
    : '    <meta name="twitter:card" content="summary" />';

  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: extractPlainDescription(post) || config.siteDescription,
    datePublished: post.createdAt,
    dateModified: post.updatedAt || post.createdAt,
    url: postUrl,
    ...(ogImage ? { image: ogImage } : {}),
    author: {
      "@type": "Person",
      name: "Sergey Vilgelm",
      url: `${config.siteUrl.replace(/\/+$/, "")}/`,
    },
  }).replaceAll("<", "\\u003c");

  const { header, footer } = renderSharedChrome();

  const giscusRepo = `${config.owner ?? DEFAULT_CONFIG.owner}/${config.repo ?? DEFAULT_CONFIG.repo}`;
  const giscusRepoId = config.repoId ?? DEFAULT_CONFIG.repoId;
  const giscusSection =
    post?.number != null
      ? `        <section class="post-comments" aria-label="Giscus comments">
          <div class="giscus"></div>
          <script>
            (() => {
              const s = document.createElement("script");
              s.src = "https://giscus.app/client.js";
              s.async = true;
              s.crossOrigin = "anonymous";
              s.dataset.repo = ${JSON.stringify(giscusRepo)};
              s.dataset.repoId = ${JSON.stringify(giscusRepoId)};
              s.dataset.mapping = "number";
              s.dataset.term = ${JSON.stringify(String(post.number))};
              s.dataset.reactionsEnabled = "1";
              s.dataset.emitMetadata = "0";
              s.dataset.inputPosition = "top";
              s.dataset.lang = "en";
              s.dataset.loading = "lazy";
              const saved = (() => {
                try { return localStorage.getItem("theme"); } catch { return null; }
              })();
              s.dataset.theme = saved === "light" || saved === "dark" ? saved : "preferred_color_scheme";
              document.querySelector(".post-comments").appendChild(s);
            })();
          </script>
        </section>`
      : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${description}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:url" content="${escapeHtml(postUrl)}" />
    <meta property="article:published_time" content="${isoDate}" />
    <meta property="article:modified_time" content="${updatedIso}" />
${ogImageMeta}
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${title} — Sergey Vilgelm</title>
    <script type="application/ld+json">${jsonLd}</script>${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/blog/">&larr; All articles</a>
      </div>
      <article>
        <header>
          <div class="article-meta">
            <div class="article-meta-info">${metaParts.join('<span aria-hidden="true">&middot;</span>')}<span class="post-views" data-view-count></span></div>
            ${tagsHtml}
          </div>
          <h1 class="post-title">${title}</h1>
        </header>
        <div class="article-body">
${articleBodyHtml}
        </div>
${giscusSection}
      </article>
    </main>
${footer}${THEME_TOGGLE_SCRIPT}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

export function renderBlogIndexPageHtml(
  posts,
  config = DEFAULT_CONFIG,
  { discussionsUrl } = {},
) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const pageUrl = `${siteUrl}/blog/`;
  const fallbackDiscussionsUrl =
    discussionsUrl ??
    `https://github.com/${config.owner}/${config.repo}/discussions?discussions_q=is%3Aopen+sort%3Adate_created`;

  const tags = collectTags(posts);
  const tagBarHtml =
    tags.length > 0
      ? [
          '      <ul class="tag-filter-bar" aria-label="Filter by topic">',
          ...tags.map(
            (t) =>
              `        <li><a class="article-tag" href="${escapeHtml(getTagPath(t.name))}">${escapeHtml(t.name)} (${t.posts.length})</a></li>`,
          ),
          "      </ul>",
        ].join("\n")
      : "";

  const bodyHtml = posts.length
    ? [
        '      <div class="articles-list">',
        ...posts.map((post) => renderArticleCardHtml(post, { indent: "        " })),
        "      </div>",
      ].join("\n")
    : `      <p>No articles published yet. Check <a href="${escapeHtml(fallbackDiscussionsUrl)}">GitHub Discussions</a>.</p>`;

  const { header, footer } = renderSharedChrome({ isBlogIndex: true });

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(config.siteDescription)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(config.siteTitle)}" />
    <meta property="og:description" content="${escapeHtml(config.siteDescription)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(config.siteTitle)}" />
    <meta name="twitter:description" content="${escapeHtml(config.siteDescription)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(config.siteTitle)}</title>${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <h1 class="page-title">Blog</h1>
      <p class="page-subtitle">
        Engineering notes on Rust, Go, distributed systems, and performance.
        Also mirrored on <a href="${escapeHtml(fallbackDiscussionsUrl)}">GitHub Discussions</a> &middot; <a href="/feed.xml">RSS</a>.
      </p>
${tagBarHtml}
${bodyHtml}
    </main>
${footer}${THEME_TOGGLE_SCRIPT}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

export function renderTagIndexPageHtml(tag, config = DEFAULT_CONFIG) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const tagPath = getTagPath(tag.name);
  const pageUrl = `${siteUrl}${tagPath}`;
  const titleText = `${tag.name} — ${config.siteTitle}`;
  const countWord = tag.posts.length === 1 ? "article" : "articles";
  const description = `${tag.posts.length} ${countWord} tagged "${tag.name}" by Sergey Vilgelm.`;

  const bodyHtml = [
    '      <div class="articles-list">',
    ...tag.posts.map((post) =>
      renderArticleCardHtml(post, {
        indent: "        ",
        activeTagSlug: tag.slug,
      }),
    ),
    "      </div>",
  ].join("\n");

  const { header, footer } = renderSharedChrome();

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(description)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(titleText)}" />
    <meta property="og:description" content="${escapeHtml(description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(titleText)}" />
    <meta name="twitter:description" content="${escapeHtml(description)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(titleText)}</title>${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/blog/">&larr; All articles</a>
      </div>
      <h1 class="page-title">${escapeHtml(tag.name)}</h1>
      <p class="page-subtitle">${tag.posts.length} ${countWord}</p>
${bodyHtml}
    </main>
${footer}${THEME_TOGGLE_SCRIPT}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

export function renderRedirectHtml(targetPath) {
  const escaped = escapeHtml(targetPath);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="refresh" content="0; url=${escaped}" />
    <link rel="canonical" href="${escaped}" />
    <title>Redirecting…</title>
  </head>
  <body>
    <p>Redirecting to <a href="${escaped}">${escaped}</a>…</p>
  </body>
</html>
`;
}

export function renderCvRedirectHtml(config = DEFAULT_CONFIG) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const canonicalUrl = escapeHtml(`${siteUrl}${CV_PDF_PATH}`);
  const target = escapeHtml(CV_PDF_PATH);
  const slug = "/cv";
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <link rel="canonical" href="${canonicalUrl}" />
    <title>Sergey Vilgelm — CV</title>
    <noscript>
      <meta http-equiv="refresh" content="0; url=${target}" />
    </noscript>
    <style>
      body {
        font-family: system-ui, -apple-system, sans-serif;
        margin: 2rem;
      }
    </style>
    <script>
      (() => {
        const target = ${JSON.stringify(CV_PDF_PATH)};
        const api = ${JSON.stringify(VIEW_COUNTER_API_URL)};
        const slug = ${JSON.stringify(slug)};
        const storageKey = \`vc:seen:\${slug}\`;
        let redirected = false;
        const go = () => {
          if (redirected) return;
          redirected = true;
          window.location.replace(target);
        };

        let alreadyCounted = false;
        try {
          alreadyCounted = sessionStorage.getItem(storageKey) === "1";
        } catch {
          // sessionStorage unavailable
        }

        if (alreadyCounted) {
          go();
          return;
        }

        const timer = setTimeout(go, 800);
        fetch(api, {
          method: "POST",
          mode: "cors",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: JSON.stringify({
            slug,
            referrer: document.referrer || "",
          }),
          keepalive: true,
        })
          .then((res) => {
            if (res.ok) {
              try {
                sessionStorage.setItem(storageKey, "1");
              } catch {
                // ignore storage failures
              }
            }
          })
          .catch(() => {})
          .finally(() => {
            clearTimeout(timer);
            go();
          });
      })();
    </script>
  </head>
  <body>
    <p>Redirecting to <a href="${target}">SergeyVilgelmCV.pdf</a>…</p>
  </body>
</html>
`;
}

export function generateSitemapXml(posts, config = DEFAULT_CONFIG) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const entries = [
    { loc: `${siteUrl}/`, changefreq: "weekly", priority: "1.00" },
    { loc: `${siteUrl}/blog/`, changefreq: "weekly", priority: "0.90" },
    ...PROJECT_PAGES.map((project) => ({
      loc: `${siteUrl}${project.path}`,
      changefreq: "monthly",
      priority: "0.90",
    })),
    { loc: `${siteUrl}/feed.xml`, changefreq: "weekly", priority: "0.80" },
    {
      loc: `${siteUrl}/SergeyVilgelmCV.pdf`,
      changefreq: "monthly",
      priority: "0.80",
    },
  ];

  for (const post of posts) {
    if (post?.number == null) continue;
    const url = getPostUrl(post, config);
    // Sitemaps should list only canonical pages.
    if (getCanonicalUrl(post, config) !== url) continue;
    const updated = new Date(post.updatedAt || post.createdAt);
    const lastmod = Number.isNaN(updated.getTime())
      ? null
      : updated.toISOString().slice(0, 10);
    entries.push({
      loc: url,
      lastmod,
      changefreq: "monthly",
      priority: "0.85",
    });
  }

  for (const tag of collectTags(posts)) {
    entries.push({
      loc: `${siteUrl}${getTagPath(tag.name)}`,
      changefreq: "weekly",
      priority: "0.70",
    });
  }

  const urlsXml = entries
    .map((entry) => {
      const lines = ["  <url>", `    <loc>${escapeXml(entry.loc)}</loc>`];
      if (entry.lastmod) {
        lines.push(`    <lastmod>${escapeXml(entry.lastmod)}</lastmod>`);
      }
      lines.push(
        `    <changefreq>${escapeXml(entry.changefreq)}</changefreq>`,
        `    <priority>${escapeXml(entry.priority)}</priority>`,
        "  </url>",
      );
      return lines.join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urlsXml,
    "</urlset>",
    "",
  ].join("\n");
}

export function renderProjectsHtml(projects) {
  const validProjects = (projects ?? []).filter((project) => project?.url);
  if (!validProjects.length) {
    return "";
  }

  const cards = validProjects.map((project) => {
    const title = escapeHtml(project.nameWithOwner || project.name);
    const url = escapeHtml(project.url);
    const language = escapeHtml(project.primaryLanguage?.name ?? "");
    const description = escapeHtml(
      String(project.description ?? "")
        .replace(/\s+/g, " ")
        .trim(),
    );

    const lines = [
      `            <a class="project-card" href="${url}">`,
      '              <div class="project-card-header">',
      `                <span class="project-card-title">${title}</span>`,
    ];

    if (language) {
      lines.push(`                <span class="project-card-lang">${language}</span>`);
    }

    lines.push("              </div>");

    if (description) {
      lines.push(`              <p class="project-card-desc">${description}</p>`);
    }

    lines.push("            </a>");
    return lines.join("\n");
  });

  return [
    '        <div class="projects-block">',
    '          <h3 class="subsection-title">Featured Projects</h3>',
    '          <div class="projects-grid">',
    ...cards,
    "          </div>",
    "        </div>",
  ].join("\n");
}

function injectMarkedSection(indexHtml, startMarker, endMarker, renderedHtml) {
  const startIdx = indexHtml.indexOf(startMarker);
  const endIdx = indexHtml.indexOf(endMarker);

  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(
      `Missing ${startMarker} / ${endMarker} markers in index.html`,
    );
  }

  const before = indexHtml.slice(0, startIdx + startMarker.length);
  const after = indexHtml.slice(endIdx);
  return renderedHtml
    ? `${before}\n${renderedHtml}\n        ${after}`
    : `${before}\n        ${after}`;
}

export function injectBlogSection(indexHtml, renderedHtml) {
  return injectMarkedSection(
    indexHtml,
    BLOG_START_MARKER,
    BLOG_END_MARKER,
    renderedHtml,
  );
}

export function injectProjectsSection(indexHtml, renderedHtml) {
  return injectMarkedSection(
    indexHtml,
    PROJECTS_START_MARKER,
    PROJECTS_END_MARKER,
    renderedHtml,
  );
}

export function generateRssFeed(posts, config = DEFAULT_CONFIG) {
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const feedUrl = `${siteUrl}/feed.xml`;
  const lastBuildDate =
    posts.length > 0 && !Number.isNaN(new Date(posts[0].createdAt).getTime())
      ? new Date(posts[0].createdAt).toUTCString()
      : new Date().toUTCString();

  const itemsXml = posts
    .map((post) => {
      const title = escapeXml(post.title);
      const link = escapeXml(getPostUrl(post, config));
      const pubDate = new Date(post.createdAt).toUTCString();
      const articleHtml = sanitizeArticleHtml(post.bodyHTML).replaceAll(
        'src="/',
        `src="${escapeHtml(siteUrl)}/`,
      );
      const fallbackExcerpt = extractFirstParagraph(
        post.bodyHTML,
        post.bodyText,
      );
      const contentHtml =
        articleHtml || (fallbackExcerpt ? `<p>${fallbackExcerpt}</p>` : "");
      const discussLink = post.url
        ? `<p><a href="${escapeHtml(post.url)}">Discuss on GitHub</a></p>`
        : "";
      const descriptionHtml = `${contentHtml}${discussLink}`;

      return [
        "    <item>",
        `      <title>${title}</title>`,
        `      <link>${link}</link>`,
        `      <guid isPermaLink="true">${link}</guid>`,
        `      <pubDate>${escapeXml(pubDate)}</pubDate>`,
        `      <description>${escapeXml(descriptionHtml)}</description>`,
        "    </item>",
      ].join("\n");
    })
    .join("\n");

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    `    <title>${escapeXml(config.siteTitle)}</title>`,
    `    <link>${escapeXml(siteUrl)}/</link>`,
    `    <description>${escapeXml(config.siteDescription)}</description>`,
    "    <language>en-us</language>",
    `    <lastBuildDate>${escapeXml(lastBuildDate)}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />`,
  ];

  if (itemsXml) {
    lines.push(itemsXml);
  }

  lines.push("  </channel>", "</rss>", "");
  return lines.join("\n");
}

async function graphqlRequest(query, variables, token) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      "User-Agent": "svilgelm-site-builder",
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `GitHub GraphQL API request failed (${response.status}): ${body}`,
    );
  }

  const payload = await response.json();
  if (payload.errors?.length) {
    throw new Error(
      `GitHub GraphQL API error: ${payload.errors.map((e) => e.message).join("; ")}`,
    );
  }

  return payload.data;
}

export async function fetchBlogPosts({
  owner = DEFAULT_CONFIG.owner,
  repo = DEFAULT_CONFIG.repo,
  categorySlug = DEFAULT_CONFIG.categorySlug,
  limit = DEFAULT_CONFIG.maxFetchPosts,
  token = process.env.GITHUB_TOKEN,
} = {}) {
  if (!token) {
    throw new Error(
      "GITHUB_TOKEN is required to fetch GitHub Discussions. " +
        "Set GITHUB_TOKEN (e.g., GITHUB_TOKEN=$(gh auth token)) or pass --posts-file <path>.",
    );
  }

  const categoriesData = await graphqlRequest(
    CATEGORIES_QUERY,
    { owner, repo },
    token,
  );
  const categories =
    categoriesData?.repository?.discussionCategories?.nodes ?? [];
  const category = categories.find(
    (c) => c.slug.toLowerCase() === categorySlug.toLowerCase(),
  );

  if (!category) {
    const available = categories.map((c) => c.slug).join(", ") || "(none)";
    throw new Error(
      `Discussion category "${categorySlug}" not found in ${owner}/${repo}. Available categories: ${available}`,
    );
  }

  const discussionsData = await graphqlRequest(
    DISCUSSIONS_QUERY,
    { owner, repo, categoryId: category.id, first: limit },
    token,
  );

  return discussionsData?.repository?.discussions?.nodes ?? [];
}

export async function fetchPinnedProjects({
  owner = DEFAULT_CONFIG.owner,
  token = process.env.GITHUB_TOKEN,
} = {}) {
  if (!token) {
    throw new Error(
      "GITHUB_TOKEN is required to fetch pinned GitHub repositories. " +
        "Set GITHUB_TOKEN (e.g., GITHUB_TOKEN=$(gh auth token)) or pass --projects-file <path>.",
    );
  }

  const data = await graphqlRequest(PINNED_PROJECTS_QUERY, { owner }, token);
  return (data?.user?.pinnedItems?.nodes ?? []).filter((node) => node?.url);
}

async function mirrorGithubImages(posts, outDir) {
  const urlToLocal = new Map();
  const imgRe =
    /https:\/\/private-user-images\.githubusercontent\.com\/\d+\/\d+-([0-9a-f-]{36})\.([a-z0-9]+)(?:\?[^"'\s<>]*)?/gi;

  for (const post of posts) {
    const html = String(post?.bodyHTML ?? "");
    for (const match of html.matchAll(imgRe)) {
      const fullUrl = match[0];
      if (urlToLocal.has(fullUrl)) continue;
      const uuid = match[1];
      const ext = match[2].toLowerCase();
      const filename = `${uuid}.${ext}`;
      const localPath = `/blog/assets/${filename}`;
      try {
        const res = await fetch(fullUrl);
        if (!res.ok) continue;
        const buf = Buffer.from(await res.arrayBuffer());
        const assetsDir = path.join(outDir, "blog", "assets");
        fs.mkdirSync(assetsDir, { recursive: true });
        fs.writeFileSync(path.join(assetsDir, filename), buf);
        urlToLocal.set(fullUrl, localPath);
      } catch {
        // Fall back to permanent github.com/user-attachments/assets/<uuid> via normalizeGithubImageUrl
      }
    }
  }

  if (urlToLocal.size === 0) {
    return posts;
  }

  return posts.map((post) => {
    let bodyHTML = String(post?.bodyHTML ?? "");
    for (const [remoteUrl, localPath] of urlToLocal.entries()) {
      bodyHTML = bodyHTML.replaceAll(remoteUrl, localPath);
    }
    return { ...post, bodyHTML };
  });
}

export async function buildSite({
  rootDir = DEFAULT_ROOT_DIR,
  outDir = DEFAULT_CONFIG.outDir,
  posts,
  projects,
  config = DEFAULT_CONFIG,
} = {}) {
  const resolvedOutDir = path.isAbsolute(outDir)
    ? outDir
    : path.join(rootDir, outDir);

  const rawPosts = posts ?? (await fetchBlogPosts(config));

  let pinnedProjects = projects;
  if (pinnedProjects === undefined) {
    try {
      pinnedProjects = await fetchPinnedProjects(config);
    } catch (error) {
      console.warn(
        `Warning: could not fetch pinned projects (${error.message}); keeping fallback HTML.`,
      );
      pinnedProjects = null;
    }
  }

  fs.rmSync(resolvedOutDir, { recursive: true, force: true });
  fs.mkdirSync(resolvedOutDir, { recursive: true });

  for (const entry of STATIC_ENTRIES) {
    const src = path.join(rootDir, entry);
    if (fs.existsSync(src)) {
      fs.cpSync(src, path.join(resolvedOutDir, entry), { recursive: true });
    }
  }

  const allPosts = await mirrorGithubImages(rawPosts, resolvedOutDir);
  const latestPosts = allPosts.slice(0, config.homepagePostLimit);
  const feedPosts = allPosts.slice(0, config.feedPostLimit);

  const discussionsUrl = `https://github.com/${config.owner}/${config.repo}/discussions?discussions_q=is%3Aopen+sort%3Adate_created`;
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const renderedBlog = renderArticlesHtml(latestPosts, {
    discussionsUrl,
    allArticlesUrl: "/blog/",
  });
  let builtIndexHtml = injectBlogSection(indexHtml, renderedBlog);
  if (pinnedProjects !== null) {
    builtIndexHtml = injectProjectsSection(
      builtIndexHtml,
      renderProjectsHtml(pinnedProjects),
    );
  }

  fs.writeFileSync(
    path.join(resolvedOutDir, "index.html"),
    builtIndexHtml,
    "utf8",
  );

  // Write /cv tracked redirect page to /SergeyVilgelmCV.pdf
  const cvDir = path.join(resolvedOutDir, "cv");
  fs.mkdirSync(cvDir, { recursive: true });
  fs.writeFileSync(
    path.join(cvDir, "index.html"),
    renderCvRedirectHtml(config),
    "utf8",
  );

  // Write dedicated project pages (/projects/meshwatch/ + /meshwatch/ redirect)
  const meshwatchDir = path.join(resolvedOutDir, "projects", "meshwatch");
  fs.mkdirSync(meshwatchDir, { recursive: true });
  fs.writeFileSync(
    path.join(meshwatchDir, "index.html"),
    renderMeshwatchPageHtml(config),
    "utf8",
  );

  const meshwatchShortDir = path.join(resolvedOutDir, "meshwatch");
  fs.mkdirSync(meshwatchShortDir, { recursive: true });
  fs.writeFileSync(
    path.join(meshwatchShortDir, "index.html"),
    renderRedirectHtml("/projects/meshwatch/"),
    "utf8",
  );

  // Write /blog/ archive index and individual /blog/<number>-<slug>/ pages
  const blogDir = path.join(resolvedOutDir, "blog");
  fs.mkdirSync(blogDir, { recursive: true });
  fs.writeFileSync(
    path.join(blogDir, "index.html"),
    renderBlogIndexPageHtml(allPosts, config, { discussionsUrl }),
    "utf8",
  );

  let postPages = 0;
  for (const post of allPosts) {
    if (post?.number == null) continue;
    const postPath = getPostPath(post);
    const relDir = postPath.replace(/^\/+|\/+$/g, "");
    const postDir = path.join(resolvedOutDir, relDir);
    fs.mkdirSync(postDir, { recursive: true });
    fs.writeFileSync(
      path.join(postDir, "index.html"),
      renderPostPageHtml(post, config),
      "utf8",
    );
    postPages += 1;

    // Also emit /blog/<number>/ redirect to the canonical slug URL so short links work
    const shortRel = `blog/${post.number}`;
    if (relDir !== shortRel) {
      const shortDir = path.join(resolvedOutDir, shortRel);
      fs.mkdirSync(shortDir, { recursive: true });
      fs.writeFileSync(
        path.join(shortDir, "index.html"),
        renderRedirectHtml(postPath),
        "utf8",
      );
    }
  }

  const tags = collectTags(allPosts);
  for (const tag of tags) {
    const tagDir = path.join(blogDir, "tag", tag.slug);
    fs.mkdirSync(tagDir, { recursive: true });
    fs.writeFileSync(
      path.join(tagDir, "index.html"),
      renderTagIndexPageHtml(tag, config),
      "utf8",
    );
  }

  const rssXml = generateRssFeed(feedPosts, config);
  fs.writeFileSync(path.join(resolvedOutDir, "feed.xml"), rssXml, "utf8");

  const sitemapXml = generateSitemapXml(allPosts, config);
  fs.writeFileSync(
    path.join(resolvedOutDir, "sitemap.xml"),
    sitemapXml,
    "utf8",
  );

  return {
    outDir: resolvedOutDir,
    totalPosts: allPosts.length,
    postPages,
    tagPages: tags.length,
    projectPages: PROJECT_PAGES.length,
    homepagePosts: latestPosts.length,
    feedPosts: feedPosts.length,
    pinnedProjects: pinnedProjects?.length ?? null,
  };
}

function parseCliArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--posts-file") {
      args.postsFile = argv[i + 1];
      i += 1;
    } else if (arg === "--projects-file") {
      args.projectsFile = argv[i + 1];
      i += 1;
    } else if (arg === "--out-dir") {
      args.outDir = argv[i + 1];
      i += 1;
    }
  }
  return args;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const cli = parseCliArgs(process.argv.slice(2));
  const posts = cli.postsFile
    ? JSON.parse(fs.readFileSync(cli.postsFile, "utf8"))
    : undefined;
  const projects = cli.projectsFile
    ? JSON.parse(fs.readFileSync(cli.projectsFile, "utf8"))
    : undefined;

  const result = await buildSite({
    outDir: cli.outDir ?? DEFAULT_CONFIG.outDir,
    posts,
    projects,
  });

  console.log(
    `Built site to ${result.outDir} (${result.postPages} article pages, ${result.homepagePosts} homepage posts, ${result.feedPosts} RSS items, ${result.pinnedProjects ?? "fallback"} pinned projects).`,
  );
}
