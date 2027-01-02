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
    icon: "/assets/projects/meshwatch/icon.png",
  },
  {
    slug: "iron-grid",
    name: "Iron Grid: Tank Arena",
    path: "/projects/iron-grid/",
    shortPath: "/iron-grid/",
    icon: "/assets/projects/iron-grid/icon.png",
  },
  {
    slug: "iron-pulse",
    name: "Iron Pulse: Run & Gun",
    path: "/projects/iron-pulse/",
    shortPath: "/iron-pulse/",
    icon: "/assets/projects/iron-pulse/icon.png",
  },
];

export const IRON_PULSE_TABS = [
  {
    id: "overview",
    label: "Overview",
    path: "/projects/iron-pulse/",
    title: "Iron Pulse: Run & Gun — 32-Bit Arcade & 3D Bunker Action",
    description:
      "Iron Pulse: Run & Gun is a native Swift, SpriteKit & SceneKit 32-bit run-and-gun action game for iPhone, iPad, Mac, and Apple TV. Battle an evil AI uprising across 10 Earth Strongholds, 30 stages, 3D bunker breaches, 2–4 player Co-Op, 24 Game Center achievements, 4 leaderboards, and 15s highlight clips.",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    path: "/projects/iron-pulse/privacy/",
    title: "Privacy Policy & Support — Iron Pulse: Run & Gun",
    description:
      "Privacy policy, data practices, and support contact for Iron Pulse: Run & Gun on iOS, iPadOS, macOS, and tvOS. Zero personal data collection, zero ads, and zero third-party analytics.",
  },
];

export const IRON_GRID_TABS = [
  {
    id: "overview",
    label: "Overview",
    path: "/projects/iron-grid/",
    title: "Iron Grid: Tank Arena — Tactical Multiplayer Tank Game",
    description:
      "Iron Grid: Tank Arena is a native Swift & SpriteKit tactical multiplayer tank arena for iPhone, iPad, Mac, and Apple TV. Play online with up to 8 friends via Game Center or Local Wi-Fi, with procedural maps, redesigned tanks, 15s highlight clips, and zero tracking.",
  },
  {
    id: "privacy",
    label: "Privacy Policy",
    path: "/projects/iron-grid/privacy/",
    title: "Privacy Policy & Support — Iron Grid: Tank Arena",
    description:
      "Privacy policy, data practices, and support contact for Iron Grid: Tank Arena on iOS, iPadOS, macOS, and tvOS. Zero personal data collection, zero ads, and zero third-party analytics.",
  },
];

export const MESHWATCH_TABS = [
  {
    id: "overview",
    label: "Overview",
    path: "/projects/meshwatch/",
    title: "meshwatch — Native Rust/wgpu .glb Asset Inspector",
    description:
      "Fast, local-first, zero-telemetry .glb/.gltf 3D asset inspector and validator built in Rust with native wgpu (Metal on macOS) and egui.",
  },
  {
    id: "cli",
    label: "CLI",
    path: "/projects/meshwatch/cli/",
    title: "CLI Reference — meshwatch",
    description:
      "Complete CLI reference for meshwatch and meshwatch-cli: check, diff, inspect, convert, mcp, about, environment variables, and exit codes.",
  },
  {
    id: "config",
    label: "Config & Rules",
    path: "/projects/meshwatch/config/",
    title: ".meshwatch.toml & Validation Rules — meshwatch",
    description:
      "Complete .meshwatch.toml configuration schema, [[overrides]] globs, and built-in game-asset validation rules for meshwatch.",
  },
  {
    id: "viewer",
    label: "Viewer",
    path: "/projects/meshwatch/viewer/",
    title: "Native Viewer Controls & Shortcuts — meshwatch",
    description:
      "Keyboard shortcuts, mouse/trackpad controls, render modes, overlays, and hot-attach texture workflows in the meshwatch native viewer.",
  },
  {
    id: "mcp",
    label: "MCP",
    path: "/projects/meshwatch/mcp/",
    title: "MCP Server & AI Agent Integration — meshwatch",
    description:
      "Model Context Protocol (Streamable HTTP & stdio) setup and full tool reference for connecting AI coding agents to meshwatch.",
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
        --sponsor-heart: #bf3989;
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
          --sponsor-heart: #db61a2;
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
        --sponsor-heart: #db61a2;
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

      .nav-sponsor {
        display: inline-flex;
        align-items: center;
        gap: 0.4rem;
        margin: 0.2rem 0;
        padding: 0.35rem 0.7rem;
        border: 1px solid var(--border);
        border-radius: 0.375rem;
        background-color: var(--bg-subtle);
        color: var(--text);
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.3;
        text-decoration: none;
        transition:
          border-color 0.15s ease,
          background-color 0.15s ease;
      }

      .nav-sponsor:hover,
      .nav-sponsor:focus-visible {
        color: var(--text);
        border-color: var(--sponsor-heart);
        text-decoration: none;
      }

      .nav-sponsor .icon-heart {
        width: 0.95rem;
        height: 0.95rem;
        color: var(--sponsor-heart);
        transition: transform 0.15s ease;
      }

      .nav-sponsor:hover .icon-heart {
        transform: scale(1.12);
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
        min-width: 14.5rem;
        background-color: var(--bg);
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        box-shadow: var(--shadow-md);
      }

      .dropdown-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.45rem 0.75rem;
        border-radius: 0.35rem;
        color: var(--text);
        text-decoration: none;
        font-size: 0.95rem;
        white-space: nowrap;
      }

      .dropdown-icon {
        width: 1.25rem;
        height: 1.25rem;
        border-radius: 0.25rem;
        flex-shrink: 0;
        object-fit: contain;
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

        .nav-sponsor {
          margin: 0 0 0 0.25rem;
        }

        .dropdown-menu {
          position: absolute;
          right: 0;
          top: 100%;
          width: max-content;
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

      .project-title-row .page-title,
      .project-title-row .project-brand-title {
        margin: 0;
        font-size: clamp(1.75rem, 3.2vw, 2.35rem);
        font-weight: 750;
        line-height: 1.2;
        letter-spacing: -0.025em;
      }

      .project-brand-title a {
        color: var(--text);
        text-decoration: none;
      }

      .project-brand-title a:hover {
        color: var(--link);
      }

      .project-tabs {
        position: sticky;
        top: var(--header-height);
        z-index: 90;
        display: flex;
        align-items: center;
        gap: 0.25rem;
        margin: 1.25rem -1.25rem 2rem;
        padding-inline: 1.25rem;
        background-color: var(--bg-header);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        border-bottom: 1px solid var(--border);
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }

      .project-tabs::-webkit-scrollbar {
        display: none;
      }

      .project-tab {
        display: inline-flex;
        align-items: center;
        padding: 0.65rem 0.9rem;
        border-bottom: 2px solid transparent;
        color: var(--text-muted);
        font-size: 0.94rem;
        font-weight: 500;
        text-decoration: none;
        white-space: nowrap;
        transition:
          color 0.12s ease,
          border-color 0.12s ease;
      }

      .project-tab:hover {
        color: var(--text);
        border-bottom-color: var(--border);
        text-decoration: none;
      }

      .project-tab[aria-current="page"] {
        color: var(--text);
        font-weight: 600;
        border-bottom-color: var(--link);
      }

      .docs-pager {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        margin-top: 3rem;
        padding-top: 1.25rem;
        border-top: 1px solid var(--border);
        font-size: 0.94rem;
      }

      .docs-pager a {
        font-weight: 500;
        text-decoration: none;
      }

      .docs-pager a:hover {
        text-decoration: underline;
      }

      .docs-pager-next {
        margin-left: auto;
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

      .project-section.doc-lead-section {
        margin-top: 0;
      }

      .project-section h1 {
        margin: 0 0 1rem;
        font-size: clamp(1.45rem, 2.6vw, 1.85rem);
        font-weight: 700;
        line-height: 1.25;
        letter-spacing: -0.02em;
        padding-bottom: 0.4rem;
        border-bottom: 1px solid var(--border);
      }

      .project-section[id],
      .doc-subsection[id] {
        scroll-margin-top: calc(var(--header-height) + 3.75rem);
      }

      .project-section h2 {
        margin: 0 0 1rem;
        font-size: 1.45rem;
        line-height: 1.3;
        letter-spacing: -0.015em;
        padding-bottom: 0.35rem;
        border-bottom: 1px solid var(--border);
      }

      .project-section h3 {
        margin: 1.65rem 0 0.65rem;
        font-size: 1.15rem;
        line-height: 1.35;
        letter-spacing: -0.01em;
      }

      .project-section h4 {
        margin: 1.25rem 0 0.5rem;
        font-size: 0.98rem;
        font-weight: 650;
      }

      .project-section p {
        margin: 0 0 0.95rem;
      }

      .project-section ul {
        margin: 0 0 1rem;
        padding-left: 1.4rem;
      }

      .project-section li {
        margin-bottom: 0.35rem;
      }

      .docs-toc {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.45rem;
        margin: 1.5rem 0 2rem;
        padding: 0.8rem 0.95rem;
        border-radius: 0.55rem;
        border: 1px solid var(--border);
        background-color: var(--bg-subtle);
      }

      .docs-toc-label {
        font-size: 0.8rem;
        font-weight: 650;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--text-muted);
        margin-right: 0.25rem;
      }

      .docs-toc a,
      .docs-subnav a {
        display: inline-block;
        padding: 0.2rem 0.6rem;
        border-radius: 999px;
        border: 1px solid var(--border);
        background-color: var(--bg);
        color: var(--text);
        font-size: 0.84rem;
        font-weight: 500;
        text-decoration: none;
      }

      .docs-toc a:hover,
      .docs-subnav a:hover {
        border-color: var(--link);
        color: var(--link);
      }

      .docs-subnav {
        display: flex;
        flex-wrap: wrap;
        gap: 0.4rem;
        margin: 0 0 1.25rem;
      }

      .docs-subnav a code {
        padding: 0;
        background: transparent;
        font-size: 0.82rem;
      }

      .doc-subsection {
        margin-top: 1.75rem;
        padding-top: 1.25rem;
        border-top: 1px dashed var(--border);
      }

      .doc-subsection:first-of-type {
        margin-top: 1rem;
        padding-top: 0;
        border-top: 0;
      }

      .doc-subsection > h3 {
        margin-top: 0;
      }

      .docs-callout {
        margin: 1rem 0 1.25rem;
        padding: 0.8rem 1rem;
        border-left: 3px solid var(--link);
        border-radius: 0 0.45rem 0.45rem 0;
        background-color: var(--bg-subtle);
        font-size: 0.93rem;
        line-height: 1.55;
      }

      .docs-callout p:last-child {
        margin-bottom: 0;
      }

      .project-section .table-wrap {
        overflow-x: auto;
        margin: 0.75rem 0 1.25rem;
      }

      .project-section table {
        width: 100%;
        border-collapse: collapse;
        font-size: 0.89rem;
        line-height: 1.5;
      }

      .project-section th,
      .project-section td {
        padding: 0.5rem 0.7rem;
        border: 1px solid var(--border);
        text-align: left;
        vertical-align: top;
      }

      .project-section th {
        background-color: var(--bg-subtle);
        font-weight: 650;
        white-space: nowrap;
      }

      .project-section td code {
        white-space: normal;
        word-break: break-word;
      }

      .project-section td:first-child code {
        white-space: nowrap;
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
  const projectItems = PROJECT_PAGES.map((project) => {
    const iconHtml = project.icon
      ? `<img class="dropdown-icon" src="${escapeHtml(project.icon)}" alt="" width="20" height="20" />`
      : "";
    return `                  <li><a class="dropdown-item" href="${escapeHtml(project.path)}"${activeProject === project.slug ? ' aria-current="page"' : ""}>${iconHtml}${escapeHtml(project.name)}</a></li>`;
  }).join("\n");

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
              <a class="nav-sponsor" href="https://github.com/sponsors/SVilgelm">
                <svg class="icon icon-heart" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="m8 14.25.345.666a.75.75 0 0 1-.69 0l-.008-.004-.018-.01a7.152 7.152 0 0 1-.31-.17 22.055 22.055 0 0 1-3.434-2.414C2.045 10.731 0 8.35 0 5.5 0 2.836 2.086 1 4.25 1 5.797 1 7.153 1.802 8 3.02 8.847 1.802 10.203 1 11.75 1 13.914 1 16 2.836 16 5.5c0 2.85-2.045 5.231-3.885 6.818a22.066 22.066 0 0 1-3.744 2.584l-.018.01-.006.003h-.002ZM4.25 2.5c-1.336 0-2.75 1.164-2.75 3 0 2.15 1.58 4.144 3.365 5.682A20.58 20.58 0 0 0 8 13.393a20.58 20.58 0 0 0 3.135-2.211C12.92 9.644 14.5 7.65 14.5 5.5c0-1.836-1.414-3-2.75-3-1.373 0-2.609.986-3.029 2.456a.749.749 0 0 1-1.442 0C6.859 3.486 5.623 2.5 4.25 2.5Z" />
                </svg>
                Sponsor
              </a>
            </li>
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

  const footerProjectLinks = PROJECT_PAGES.map(
    (project) => `        <a href="${escapeHtml(project.path)}">${escapeHtml(project.name)}</a>`,
  ).join("\n");

  const footer = `    <footer class="site-footer container">
      <span>&copy; Sergey Vilgelm</span>
      <div class="site-footer-links">
        <a href="/blog/">Blog</a>
${footerProjectLinks}
        <a href="/feed.xml">RSS</a>
        <a href="https://github.com/SVilgelm">GitHub</a>
        <a href="https://github.com/sponsors/SVilgelm">Sponsor</a>
        <a href="https://x.com/svilgelm">X</a>
        <a rel="me" href="https://mastodon.social/@sergey_vilgelm">Mastodon</a>
      </div>
    </footer>`;

  return { header, footer };
}

function renderMeshwatchShell(
  tabId,
  bodyHtml,
  config = DEFAULT_CONFIG,
  { extraBodyHtml = "", extraScriptHtml = "", jsonLd = null } = {},
) {
  const tabIndex = MESHWATCH_TABS.findIndex((t) => t.id === tabId);
  const tab = MESHWATCH_TABS[tabIndex >= 0 ? tabIndex : 0];
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const pageUrl = `${siteUrl}${tab.path}`;
  const heroImageUrl = `${siteUrl}/assets/projects/meshwatch/pbr-inspector.png`;
  const isOverview = tab.id === "overview";
  const { header, footer } = renderSharedChrome({ activeProject: "meshwatch" });

  const tabsHtml = MESHWATCH_TABS.map(
    (item) =>
      `          <a class="project-tab" href="${escapeHtml(item.path)}"${item.id === tab.id ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`,
  ).join("\n");

  const prevTab = tabIndex > 0 ? MESHWATCH_TABS[tabIndex - 1] : null;
  const nextTab =
    tabIndex >= 0 && tabIndex < MESHWATCH_TABS.length - 1
      ? MESHWATCH_TABS[tabIndex + 1]
      : null;
  const pagerHtml = !isOverview
    ? [
        '      <nav class="docs-pager" aria-label="Documentation pagination">',
        prevTab
          ? `        <a class="docs-pager-prev" href="${escapeHtml(prevTab.path)}">&larr; ${escapeHtml(prevTab.label)}</a>`
          : "",
        nextTab
          ? `        <a class="docs-pager-next" href="${escapeHtml(nextTab.path)}">${escapeHtml(nextTab.label)} &rarr;</a>`
          : "",
        "      </nav>",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const brandHeading = isOverview
    ? '<h1 class="page-title">meshwatch</h1>'
    : '<p class="project-brand-title"><a href="/projects/meshwatch/">meshwatch</a></p>';

  const jsonLdTag = jsonLd
    ? `\n    <script type="application/ld+json">${jsonLd}</script>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(tab.description)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(tab.title)}" />
    <meta property="og:description" content="${escapeHtml(tab.description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(heroImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(tab.title)}" />
    <meta name="twitter:description" content="${escapeHtml(tab.description)}" />
    <meta name="twitter:image" content="${escapeHtml(heroImageUrl)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(tab.title)} — Sergey Vilgelm</title>${jsonLdTag}${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}${PROJECT_PAGE_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/">&larr; Home</a>
      </div>

      <header class="project-header">
        <div class="project-title-row">
          <img
            class="project-icon"
            src="/assets/projects/meshwatch/icon.png"
            alt="meshwatch app icon"
            width="56"
            height="56"
          />
          <div>
            ${brandHeading}
            <div class="project-badges">
              <span class="project-badge">v0.7.0</span>
              <span class="project-badge">Rust &amp; wgpu (Metal / DX12 / WebGPU / WebGL2)</span>
              <span class="project-badge">Native KTX2 (BC7/BC5)</span>
              <span class="project-badge">macOS, Windows &amp; Linux CLI</span>
              <span class="project-badge">Zero Telemetry</span>
              <span class="project-badge">Built-in MCP Server</span>
            </div>
          </div>
        </div>
      </header>

      <nav class="project-tabs" aria-label="meshwatch sections">
${tabsHtml}
      </nav>

${bodyHtml}${pagerHtml ? `\n${pagerHtml}` : ""}
    </main>${extraBodyHtml ? `\n${extraBodyHtml}` : ""}
${footer}${THEME_TOGGLE_SCRIPT}${extraScriptHtml}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

const MESHWATCH_OVERVIEW_BODY_HTML = `      <section class="project-hero">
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
          <a class="btn" href="https://github.com/sv-tools/meshwatch/releases">Download macOS &amp; Windows</a>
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

      <section id="features" class="project-section">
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
            <h3>Parallel Batch CLI, Content-Hash Diffs &amp; Fix Plans</h3>
            <p>
              Multi-threaded <code>rayon</code> batch folder checks
              (<code>meshwatch-cli check -r assets/ --summary --fix-plan</code>)
              grouping failures &amp; warnings by rule with peak metrics and
              per-rule remediation hints, <strong>content-hash pack/file diffing</strong>
              (<code>meshwatch-cli diff</code> hashing primary files, external
              <code>.bin</code> buffers, and external textures alongside
              triangle/VRAM deltas, <code>--fail-on-regression</code>, and
              <code>--fail-on-removed</code>), and parallel export to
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

      <section id="screenshots" class="project-section">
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
          macOS <code>.app</code> bundle or portable Windows
          <code>x86_64</code> <code>.zip</code> (<code>meshwatch.exe</code> +
          <code>meshwatch-cli.exe</code>) from
          <a href="https://github.com/sv-tools/meshwatch/releases">GitHub Releases</a>:
        </p>
        <pre><code>brew install sv-tools/apps/meshwatch</code></pre>

        <p>Launch the viewer or validate entire asset folders in CI:</p>
        <pre><code># Open models in tabs (or run windowless offscreen MCP server via --headless)
meshwatch --prefer-ktx2 character.glb character_lod1.glb

# Fast parallel batch summary grouped by rule + peak metrics (supports --preset .meshwatch.toml with [[overrides]])
meshwatch-cli check -r /path/to/pack --preset .meshwatch.toml --summary --top 5

# Compare two asset packs or files (content hashes, triangle/VRAM deltas, new/fixed failures, removed models)
meshwatch-cli diff old_pack/ new_pack/ --preset .meshwatch.toml --prefer-ktx2 --summary --fail-on-regression --fail-on-removed

# Single-file check with explicit caps + actionable KTX2/Blender fix plan
meshwatch-cli check asset.glb --budget 12000 --max-vertices 16000 --fix-plan

# Convert / repack into self-contained .glb or .obj / .stl / .ply
meshwatch-cli convert model.gltf model_packed.glb</code></pre>

        <p>Or build from source with Cargo:</p>
        <pre><code>git clone https://github.com/sv-tools/meshwatch.git
cd meshwatch
cargo build --release --workspace</code></pre>
      </section>

      <section id="license" class="project-section">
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
      </section>`;

const MESHWATCH_CLI_BODY_HTML = `      <section id="cli-reference" class="project-section doc-lead-section">
        <h1>CLI Reference</h1>
        <p>
          <strong>meshwatch</strong> ships two binaries:
          <code>meshwatch</code> (the native Metal/wgpu desktop viewer and
          windowless offscreen MCP server) and <code>meshwatch-cli</code> (the
          headless command-line validator, pack differ, inspector, converter,
          and stdio MCP bridge for CI pipelines and AI agents).
        </p>

        <nav class="docs-subnav" aria-label="CLI commands">
          <a href="#cli-meshwatch"><code>meshwatch</code></a>
          <a href="#cli-check"><code>check</code></a>
          <a href="#cli-diff"><code>diff</code></a>
          <a href="#cli-inspect"><code>inspect</code></a>
          <a href="#cli-convert"><code>convert</code></a>
          <a href="#cli-mcp"><code>mcp</code></a>
          <a href="#cli-about"><code>about</code></a>
          <a href="#cli-env">Env &amp; Exit Codes</a>
        </nav>

        <div id="cli-meshwatch" class="doc-subsection">
          <h3><code>meshwatch [OPTIONS] [FILES...]</code></h3>
          <p>
            Launches the native 3D inspector window, opens one or more assets in
            tabs, or runs a windowless offscreen GPU MCP server via
            <code>--headless</code>. Automatically binds a local Streamable HTTP
            MCP endpoint on <code>127.0.0.1:7842/mcp</code> unless disabled.
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Argument / Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>[FILES...]</code></td>
                  <td><em>none</em></td>
                  <td>One or more <code>.glb</code>/<code>.gltf</code> models or <code>.png</code>/<code>.jpg</code>/<code>.ktx2</code> textures to open on startup (each model opens in its own tab).</td>
                </tr>
                <tr>
                  <td><code>--headless</code></td>
                  <td><code>false</code></td>
                  <td>Run as a windowless offscreen GPU MCP server (no GUI window or Dock icon). Ideal for CI jobs and autonomous AI agent visual QA.</td>
                </tr>
                <tr>
                  <td><code>--texture-root &lt;DIR&gt;</code></td>
                  <td><em>none</em></td>
                  <td>Extra root directory searched for external texture URIs (repeatable; complements <code>[textures] search_roots</code> in <code>.meshwatch.toml</code>).</td>
                </tr>
                <tr>
                  <td><code>--prefer-ktx2</code></td>
                  <td><code>false</code></td>
                  <td>Prefer a sibling <code>.ktx2</code> texture when a glTF references <code>.png</code>/<code>.jpg</code>, loading native GPU BCn textures and reporting compressed VRAM.</td>
                </tr>
                <tr>
                  <td><code>--mcp-port &lt;PORT&gt;</code></td>
                  <td><code>7842</code></td>
                  <td>Port for the local Streamable HTTP MCP server (<code>0</code> disables it; also reads <code>MESHWATCH_MCP_PORT</code>).</td>
                </tr>
                <tr>
                  <td><code>--no-mcp</code></td>
                  <td><code>false</code></td>
                  <td>Disable the embedded local MCP HTTP server completely.</td>
                </tr>
                <tr>
                  <td><code>-h</code>, <code>--help</code></td>
                  <td>&mdash;</td>
                  <td>Print CLI usage and exit immediately without opening a GUI window.</td>
                </tr>
                <tr>
                  <td><code>-V</code>, <code>--version</code></td>
                  <td>&mdash;</td>
                  <td>Print version information and exit immediately.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Open two LOD variants in tabs for side-by-side inspection
meshwatch hero_lod0.glb hero_lod1.glb

# Open a model with external HD KTX2 textures from a separate pack directory
meshwatch --prefer-ktx2 --texture-root ./packs/hd character.gltf

# Start a windowless offscreen GPU MCP server for AI agents on port 7842
meshwatch --headless --prefer-ktx2

# Run viewer completely standalone without binding any local port
meshwatch --no-mcp prop.glb</code></pre>
        </div>

        <div id="cli-check" class="doc-subsection">
          <h3><code>meshwatch-cli check [OPTIONS] &lt;PATHS&gt;...</code></h3>
          <p>
            Validates one or more <code>.glb</code>/<code>.gltf</code> files or
            directories in parallel against auto-discovered
            <code>.meshwatch.toml</code> rules, an explicit
            <code>--preset</code>/<code>--config</code> file, or CLI threshold
            overrides.
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Argument / Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>&lt;PATHS&gt;...</code></td>
                  <td><em>required</em></td>
                  <td>One or more <code>.glb</code>/<code>.gltf</code> files or folders to validate.</td>
                </tr>
                <tr>
                  <td><code>-r</code>, <code>--recursive</code></td>
                  <td><code>false</code></td>
                  <td>Recursively scan directories for all <code>.glb</code> and <code>.gltf</code> assets.</td>
                </tr>
                <tr>
                  <td><code>--preset &lt;FILE&gt;</code><br /><code>--config &lt;FILE&gt;</code></td>
                  <td><em>auto-discover</em></td>
                  <td>Explicit validation preset or full project <code>.meshwatch.toml</code> (with <code>[[overrides]]</code> globs) or <code>.json</code> preset. Works even for asset packs outside the config directory.</td>
                </tr>
                <tr>
                  <td><code>--budget &lt;N&gt;</code></td>
                  <td><code>12000</code></td>
                  <td>Override hard maximum triangle budget (<code>geometry.triangles</code>).</td>
                </tr>
                <tr>
                  <td><code>--warn-budget &lt;N&gt;</code></td>
                  <td><code>10000</code></td>
                  <td>Override soft warning triangle threshold.</td>
                </tr>
                <tr>
                  <td><code>--max-vertices &lt;N&gt;</code></td>
                  <td><em>unset</em></td>
                  <td>Override hard maximum vertex budget (<code>geometry.vertices</code>).</td>
                </tr>
                <tr>
                  <td><code>--warn-vertices &lt;N&gt;</code></td>
                  <td><em>unset</em></td>
                  <td>Override soft warning vertex threshold.</td>
                </tr>
                <tr>
                  <td><code>--max-materials &lt;N&gt;</code></td>
                  <td><code>1</code></td>
                  <td>Override maximum material slot count (<code>materials.count</code>).</td>
                </tr>
                <tr>
                  <td><code>--max-texture-res &lt;PX&gt;</code></td>
                  <td><code>2048</code></td>
                  <td>Override maximum texture width/height in pixels (<code>textures.resolution</code>).</td>
                </tr>
                <tr>
                  <td><code>--texture-root &lt;DIR&gt;</code></td>
                  <td><em>none</em></td>
                  <td>Extra root directory searched for external texture URIs (repeatable).</td>
                </tr>
                <tr>
                  <td><code>--prefer-ktx2</code></td>
                  <td><code>false</code></td>
                  <td>Prefer sibling <code>.ktx2</code> textures when glTF references <code>.png</code>/<code>.jpg</code> for accurate BCn compressed VRAM estimation.</td>
                </tr>
                <tr>
                  <td><code>--warn-embedded-mb &lt;MB&gt;</code></td>
                  <td><code>16.0</code></td>
                  <td>Warn when embedded uncompressed PNG/JPG RGBA8 texture VRAM exceeds threshold in MiB, reporting BC7/BC5 savings (<code>0</code> disables).</td>
                </tr>
                <tr>
                  <td><code>--allow-open-edges</code></td>
                  <td><code>false</code></td>
                  <td>Allow open boundary edges without failing or warning (ideal for foliage, hair, cloth, or flat panels).</td>
                </tr>
                <tr>
                  <td><code>--max-non-manifold-edges &lt;N&gt;</code></td>
                  <td><em>unset</em></td>
                  <td>Hard cap on non-manifold edges (<code>topology.non_manifold</code>), evaluated independently of <code>require_watertight</code>.</td>
                </tr>
                <tr>
                  <td><code>--max-degenerate-triangles &lt;N&gt;</code></td>
                  <td><em>unset</em></td>
                  <td>Hard cap on zero-area / collapsed triangles (<code>topology.degenerate_triangles</code>), evaluated independently of <code>require_watertight</code>.</td>
                </tr>
                <tr>
                  <td><code>--strict</code></td>
                  <td><code>false</code></td>
                  <td>Treat any warning as a failure (returns exit code <code>1</code>).</td>
                </tr>
                <tr>
                  <td><code>--summary</code></td>
                  <td><code>false</code></td>
                  <td>Print a concise batch summary grouping failures &amp; warnings by rule ID (with worst offenders) plus Peak Metrics across all checked models.</td>
                </tr>
                <tr>
                  <td><code>--fix-plan</code></td>
                  <td><code>false</code></td>
                  <td>Include actionable remediation steps (native BC7/BC5 <code>toktx</code> + <code>ktx transcode</code> commands, Blender weld/decimate/cleanup hints) in single-file, <code>--summary</code>, batch table, and <code>--json</code> outputs.</td>
                </tr>
                <tr>
                  <td><code>--top &lt;N&gt;</code></td>
                  <td><code>5</code></td>
                  <td>Maximum worst offenders listed per rule in <code>--summary</code> output and JSON <code>summary</code>.</td>
                </tr>
                <tr>
                  <td><code>--json</code></td>
                  <td><code>false</code></td>
                  <td>Emit machine-readable JSON using a single unified schema (<code>{preset, total, passed, warned, failed, summary, results}</code>) for both single files and folders.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Validate a single model with custom budgets, topology caps, and a remediation plan
meshwatch-cli check hero.glb \
  --budget 15000 --max-vertices 20000 \
  --allow-open-edges --max-non-manifold-edges 0 --max-degenerate-triangles 10 \
  --fix-plan

# CI batch audit of an external HD pack using your repo's .meshwatch.toml with [[overrides]]
meshwatch-cli check -r /path/to/hd-pack \
  --config .meshwatch.toml --prefer-ktx2 \
  --summary --top 10 --strict

# Disable the embedded uncompressed texture warning on a prototype folder
meshwatch-cli check -r prototypes/ --warn-embedded-mb 0

# Pipe unified JSON output into jq to list all failing asset paths
meshwatch-cli check -r assets/ --json | jq -r '.results[] | select(.report.overall == "fail") | .path'</code></pre>
        </div>

        <div id="cli-diff" class="doc-subsection">
          <h3><code>meshwatch-cli diff [OPTIONS] &lt;OLD&gt; &lt;NEW&gt;</code></h3>
          <p>
            Compares two <code>.glb</code>/<code>.gltf</code> files or two asset
            pack directories using lazy size-checked <code>BLAKE3</code> content
            digests (across the primary file, external <code>.bin</code>
            buffers, and resolved external textures) plus geometry/VRAM metrics
            to report added, removed, metric-modified, and content-only changed
            models along with newly introduced or fixed validation failures
            &amp; warnings.
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Argument / Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>&lt;OLD&gt;</code></td>
                  <td><em>required</em></td>
                  <td>Baseline (old) <code>.glb</code>/<code>.gltf</code> file or pack directory.</td>
                </tr>
                <tr>
                  <td><code>&lt;NEW&gt;</code></td>
                  <td><em>required</em></td>
                  <td>Updated (new) <code>.glb</code>/<code>.gltf</code> file or pack directory.</td>
                </tr>
                <tr>
                  <td><code>--preset &lt;FILE&gt;</code><br /><code>--config &lt;FILE&gt;</code></td>
                  <td><em>auto-discover</em></td>
                  <td>Validation preset or full <code>.meshwatch.toml</code> (with <code>[[overrides]]</code>) applied identically to both sides.</td>
                </tr>
                <tr>
                  <td><code>--texture-root &lt;DIR&gt;</code></td>
                  <td><em>none</em></td>
                  <td>Extra root directory searched for external texture URIs (repeatable).</td>
                </tr>
                <tr>
                  <td><code>--prefer-ktx2</code></td>
                  <td><code>false</code></td>
                  <td>Prefer sibling <code>.ktx2</code> textures when glTF references <code>.png</code>/<code>.jpg</code>.</td>
                </tr>
                <tr>
                  <td><code>-r</code>, <code>--recursive</code></td>
                  <td><code>true</code> (dirs)</td>
                  <td>Recursively scan pack directories (enabled automatically when comparing directories).</td>
                </tr>
                <tr>
                  <td><code>--summary</code></td>
                  <td><code>false</code></td>
                  <td>Print concise summary of totals, new/fixed failures, and top triangle/VRAM deltas.</td>
                </tr>
                <tr>
                  <td><code>--top &lt;N&gt;</code></td>
                  <td><code>5</code></td>
                  <td>Maximum largest triangle and VRAM deltas displayed (default <code>5</code>).</td>
                </tr>
                <tr>
                  <td><code>--fail-on-regression</code></td>
                  <td><code>false</code></td>
                  <td>Exit with code <code>1</code> if any new validation failures were introduced in <code>&lt;NEW&gt;</code>.</td>
                </tr>
                <tr>
                  <td><code>--fail-on-removed</code></td>
                  <td><code>false</code></td>
                  <td>Exit with code <code>1</code> if any models present in <code>&lt;OLD&gt;</code> are missing from <code>&lt;NEW&gt;</code>.</td>
                </tr>
                <tr>
                  <td><code>--json</code></td>
                  <td><code>false</code></td>
                  <td>Emit machine-readable JSON diff report (including <code>content_changed_count</code>, <code>content_changed</code>, and per-model <code>"content_changed"</code> status).</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Compare a re-exported model before committing
meshwatch-cli diff hero_v1.glb hero_v2.glb

# Gate an asset pack update in CI — fail if any new validation failures appear or models were removed
meshwatch-cli diff packs/v1/ packs/v2/ \
  --config .meshwatch.toml --prefer-ktx2 \
  --summary --top 10 --fail-on-regression --fail-on-removed

# Export structured diff metrics for a PR comment bot
meshwatch-cli diff packs/v1/ packs/v2/ --prefer-ktx2 --json &gt; pack-diff.json</code></pre>
        </div>

        <div id="cli-inspect" class="doc-subsection">
          <h3><code>meshwatch-cli inspect [OPTIONS] &lt;PATH&gt;</code></h3>
          <p>
            Prints detailed geometry, topology, bounding-box &amp; pivot,
            skinning/animation, material, resolved texture source paths, and
            estimated VRAM metrics without failing on validation rules.
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Argument / Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>&lt;PATH&gt;</code></td>
                  <td><em>required</em></td>
                  <td>Path to the <code>.glb</code> or <code>.gltf</code> asset to inspect.</td>
                </tr>
                <tr>
                  <td><code>--preset &lt;FILE&gt;</code><br /><code>--config &lt;FILE&gt;</code></td>
                  <td><em>auto-discover</em></td>
                  <td>Load texture resolution settings (<code>search_roots</code>, <code>prefer_ktx2</code>) from a specific config file.</td>
                </tr>
                <tr>
                  <td><code>--texture-root &lt;DIR&gt;</code></td>
                  <td><em>none</em></td>
                  <td>Extra root directory searched for external texture URIs (repeatable).</td>
                </tr>
                <tr>
                  <td><code>--prefer-ktx2</code></td>
                  <td><code>false</code></td>
                  <td>Prefer sibling <code>.ktx2</code> textures when glTF references <code>.png</code>/<code>.jpg</code>.</td>
                </tr>
                <tr>
                  <td><code>--json</code></td>
                  <td><code>false</code></td>
                  <td>Emit machine-readable JSON metadata (including per-texture <code>format</code>, <code>usages</code>, and resolved <code>source_path</code>).</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Human-readable inspection of mesh, skeleton, textures, and VRAM
meshwatch-cli inspect character.glb --prefer-ktx2

# Extract resolved texture paths and formats as JSON
meshwatch-cli inspect scene.gltf --texture-root ./hd --json | jq '.textures'</code></pre>
        </div>

        <div id="cli-convert" class="doc-subsection">
          <h3><code>meshwatch-cli convert [OPTIONS] &lt;INPUT&gt; &lt;OUTPUT&gt;</code></h3>
          <p>
            Converts or repacks a <code>.glb</code>/<code>.gltf</code> asset
            into a self-contained binary <code>.glb</code> (embedding external
            buffers &amp; textures), Wavefront <code>.obj</code> (plus
            <code>.mtl</code>), binary <code>.stl</code>, or <code>.ply</code>.
            Output format is inferred from <code>&lt;OUTPUT&gt;</code>&rsquo;s
            file extension.
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Argument / Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>&lt;INPUT&gt;</code></td>
                  <td><em>required</em></td>
                  <td>Source <code>.glb</code> or <code>.gltf</code> asset path.</td>
                </tr>
                <tr>
                  <td><code>&lt;OUTPUT&gt;</code></td>
                  <td><em>required</em></td>
                  <td>Destination path ending in <code>.glb</code>, <code>.obj</code>, <code>.stl</code>, or <code>.ply</code>.</td>
                </tr>
                <tr>
                  <td><code>--preset &lt;FILE&gt;</code><br /><code>--config &lt;FILE&gt;</code></td>
                  <td><em>auto-discover</em></td>
                  <td>Config file providing texture search roots and <code>prefer_ktx2</code> when repacking external textures.</td>
                </tr>
                <tr>
                  <td><code>--texture-root &lt;DIR&gt;</code></td>
                  <td><em>none</em></td>
                  <td>Extra root directory searched for external texture URIs (repeatable).</td>
                </tr>
                <tr>
                  <td><code>--prefer-ktx2</code></td>
                  <td><code>false</code></td>
                  <td>Prefer sibling <code>.ktx2</code> textures when resolving external references.</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Repack a loose .gltf + external textures into a single portable .glb
meshwatch-cli convert scene.gltf scene_packed.glb --texture-root ./textures

# Export geometry to binary STL (3D printing) or OBJ+MTL
meshwatch-cli convert prop.glb prop.stl
meshwatch-cli convert prop.glb prop.obj</code></pre>
        </div>

        <div id="cli-mcp" class="doc-subsection">
          <h3><code>meshwatch-cli mcp [OPTIONS]</code></h3>
          <p>
            Runs an MCP JSON-RPC 2.0 stdio bridge that forwards tool calls to a
            running <code>meshwatch</code> instance over localhost HTTP. If
            <code>meshwatch</code> is not running yet, the bridge auto-launches
            it on demand (in GUI mode by default, or windowless offscreen GPU
            mode with <code>--headless</code>).
          </p>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Option</th>
                  <th>Default</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>--host &lt;HOST&gt;</code></td>
                  <td><code>127.0.0.1</code></td>
                  <td>Host of the target <code>meshwatch</code> Streamable HTTP MCP server.</td>
                </tr>
                <tr>
                  <td><code>--port &lt;PORT&gt;</code></td>
                  <td><code>7842</code></td>
                  <td>Port of the MCP server (falls back to <code>MESHWATCH_MCP_PORT</code>, then <code>7842</code>).</td>
                </tr>
                <tr>
                  <td><code>--headless</code></td>
                  <td><code>false</code></td>
                  <td>Auto-launch <code>meshwatch --headless</code> (windowless offscreen GPU rendering) when starting on demand; automatically stops and reaps the auto-launched headless process when stdin closes. Also enabled by <code>MESHWATCH_HEADLESS=1</code>.</td>
                </tr>
                <tr>
                  <td><code>--exit-with-client</code></td>
                  <td><code>false</code></td>
                  <td>Terminate the <code>meshwatch</code> process auto-launched by this bridge when stdin closes (always on in <code>--headless</code> mode; pre-existing servers are never killed).</td>
                </tr>
              </tbody>
            </table>
          </div>
          <pre><code># Start stdio MCP bridge with automatic windowless offscreen GPU backend
meshwatch-cli mcp --headless

# Connect to an already-running GUI viewer on a custom port
meshwatch-cli mcp --port 7890</code></pre>
        </div>

        <div id="cli-about" class="doc-subsection">
          <h3><code>meshwatch-cli about [--json]</code></h3>
          <p>
            Displays version, license summary, repository URL, and author links.
            Pass <code>--json</code> for machine-readable output.
          </p>
        </div>

        <div id="cli-env" class="doc-subsection">
          <h3>Environment Variables &amp; Exit Codes</h3>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Variable / Exit Code</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><code>MESHWATCH_MCP_PORT</code></td>
                  <td>Default port for <code>meshwatch</code> and <code>meshwatch-cli mcp</code> when <code>--mcp-port</code> / <code>--port</code> is not passed (default <code>7842</code>).</td>
                </tr>
                <tr>
                  <td><code>MESHWATCH_HEADLESS</code></td>
                  <td>Set to <code>1</code> or <code>true</code> so <code>meshwatch-cli mcp</code> auto-launches <code>meshwatch --headless</code> without needing <code>--headless</code> on the CLI.</td>
                </tr>
                <tr>
                  <td><code>NO_COLOR</code></td>
                  <td>Disables ANSI terminal color output in <code>meshwatch-cli</code>.</td>
                </tr>
                <tr>
                  <td>Exit <code>0</code></td>
                  <td>All checked assets passed (or only warned when <code>--strict</code> is not set); <code>diff</code> had no regressions.</td>
                </tr>
                <tr>
                  <td>Exit <code>1</code></td>
                  <td>One or more validation rules failed, any warning occurred under <code>--strict</code>, or <code>diff</code> triggered <code>--fail-on-regression</code> / <code>--fail-on-removed</code>.</td>
                </tr>
                <tr>
                  <td>Exit <code>2</code></td>
                  <td>CLI usage error, invalid/unknown key in <code>.meshwatch.toml</code>, or unreadable/corrupt asset file.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>`;

const MESHWATCH_CONFIG_BODY_HTML = `      <section id="config-reference" class="project-section doc-lead-section">
        <h1><code>.meshwatch.toml</code> &amp; Validation Rules</h1>
        <nav class="docs-subnav" aria-label="Config and rules sections">
          <a href="#config-reference"><code>.meshwatch.toml</code></a>
          <a href="#rules-reference">Validation Rules</a>
        </nav>
        <h2><code>.meshwatch.toml</code> Configuration Reference</h2>
        <p>
          Place a single <code>.meshwatch.toml</code> (or
          <code>meshwatch.toml</code>) at the root of your repository. Both
          <code>meshwatch</code> and <code>meshwatch-cli</code> automatically
          walk upward from each inspected asset to discover it — or pass it
          explicitly via <code>--preset</code> / <code>--config</code> when
          validating external asset packs outside the repo. Unknown or
          misspelled keys are rejected immediately with line numbers and exit
          code <code>2</code>.
        </p>

        <pre><code>name = "Game Asset Budgets"
description = "Project-wide defaults with per-folder [[overrides]]"

[orientation]
expected_up = "Y"           # Informational convention label (visual check)
expected_front = "+Z"       # Informational convention label (visual check)
units = "meters"
min_dimension_meters = 0.01
max_dimension_meters = 100.0

[geometry]
warn_triangles = 10000
max_triangles = 12000
warn_vertices = 12000       # Optional
max_vertices = 16000        # Optional

[topology]
require_watertight = true
weld_epsilon_meters = 0.0001
# open_edges_severity = "off"       # Optional: "off" | "warn" | "fail"
max_non_manifold_edges = 0          # Optional hard cap (independent of require_watertight)
max_degenerate_triangles = 20       # Optional hard cap (independent of require_watertight)

[materials]
max_materials = 1
fail_on_excess = false

[textures]
max_resolution = 2048
require_base_color = true
require_normal = true
require_metallic_roughness = true
fail_on_missing_maps = false
prefer_ktx2 = true                  # Prefer sibling .ktx2 for compressed BCn VRAM
warn_embedded_uncompressed_mb = 16.0 # Warn on large embedded PNG/JPG (0 disables)

# Overrides apply in order — later matching rules refine earlier ones.
[[overrides]]
glob = "**/characters/**/*.glb"
geometry = { warn_triangles = 25000, max_triangles = 35000, max_vertices = 40000 }
topology = { require_watertight = false, max_non_manifold_edges = 0, max_degenerate_triangles = 40 }
materials = { max_materials = 4 }

[[overrides]]
glob = "**/*_lod1.glb"
geometry = { warn_triangles = 3000, max_triangles = 5000 }

[[overrides]]
glob = "**/assets/hd/**/*.glb"
textures = { max_resolution = 4096, search_roots = ["assets/hd"] }</code></pre>

        <div class="docs-callout">
          <p>
            <strong>Tip — Scope <code>search_roots</code> inside <code>[[overrides]]</code>:</strong>
            Ancestor pack roots (such as <code>assets/hd/</code> containing a
            sibling <code>textures/</code> folder) are auto-discovered without
            any configuration. Setting <code>search_roots</code> at the top
            level can accidentally resolve low-poly models to same-named HD
            textures; scope it to an <code>[[overrides]]</code> block instead.
            Whenever an external texture matches more than one file, meshwatch
            raises a <code>textures.ambiguous</code> warning naming all
            candidates.
          </p>
        </div>

        <p>
          <strong>Glob matching for external packs:</strong> For assets inside
          the config&rsquo;s directory, <code>[[overrides]]</code> globs match
          the POSIX path relative to <code>.meshwatch.toml</code>. For assets
          outside the config&rsquo;s directory (for example via
          <code>--config .meshwatch.toml</code>), globs match against the
          canonical POSIX path, so leading <code>**/</code> patterns such as
          <code>**/assets/hd/models/**</code> work seamlessly in both cases.
        </p>
      </section>

      <section id="rules-reference" class="project-section">
        <h2>Validation Rules Reference</h2>
        <p>
          Every check emits a stable rule ID used in CLI <code>--summary</code>
          grouping, <code>--json</code> reports, <code>diff</code> regressions,
          and <code>--fix-plan</code> remediation actions:
        </p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rule ID</th>
                <th>What It Checks</th>
                <th>Default / Config Keys</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>geometry.triangles</code></td>
                <td>Total triangle count vs soft warning and hard budget.</td>
                <td>Warn &gt; <code>10000</code>, fail &gt; <code>12000</code> (<code>geometry.warn_triangles</code>, <code>max_triangles</code>, <code>--budget</code>).</td>
              </tr>
              <tr>
                <td><code>geometry.vertices</code></td>
                <td>Total vertex count vs soft warning and hard budget (active when configured).</td>
                <td>Unset by default (<code>geometry.warn_vertices</code>, <code>max_vertices</code>, <code>--max-vertices</code>).</td>
              </tr>
              <tr>
                <td><code>topology.watertight</code></td>
                <td>Open boundary edges (and non-manifold warning if no dedicated cap is set) after spatial welding.</td>
                <td><code>require_watertight = true</code>, <code>weld_epsilon_meters = 0.0001</code>, optional <code>open_edges_severity = "off" | "warn" | "fail"</code>.</td>
              </tr>
              <tr>
                <td><code>topology.non_manifold</code></td>
                <td>Hard limit on edges shared by 3+ triangles (evaluated independently of watertightness).</td>
                <td>Unset by default (<code>topology.max_non_manifold_edges</code>, <code>--max-non-manifold-edges</code>).</td>
              </tr>
              <tr>
                <td><code>topology.degenerate_triangles</code></td>
                <td>Hard limit on zero-area / collapsed triangles (evaluated independently of watertightness).</td>
                <td>Unset by default (<code>topology.max_degenerate_triangles</code>, <code>--max-degenerate-triangles</code>).</td>
              </tr>
              <tr>
                <td><code>materials.count</code></td>
                <td>Material slot count per asset.</td>
                <td>Max <code>1</code>, warns unless <code>materials.fail_on_excess = true</code> (<code>--max-materials</code>).</td>
              </tr>
              <tr>
                <td><code>textures.resolution</code></td>
                <td>Maximum width/height across embedded &amp; external textures (including KTX2 headers).</td>
                <td>Fail &gt; <code>2048</code> px (<code>textures.max_resolution</code>, <code>--max-texture-res</code>).</td>
              </tr>
              <tr>
                <td><code>textures.pbr_maps</code></td>
                <td>Presence of Base Color, Normal, and Metallic-Roughness texture bindings on materials.</td>
                <td>All 3 required; warns unless <code>textures.fail_on_missing_maps = true</code>.</td>
              </tr>
              <tr>
                <td><code>textures.missing</code></td>
                <td>Unresolved external texture URIs referenced by glTF (separate from unbound PBR slots).</td>
                <td>Warns (or fails when <code>textures.fail_on_missing_maps = true</code>); fix with <code>--texture-root</code> or <code>search_roots</code>.</td>
              </tr>
              <tr>
                <td><code>textures.ambiguous</code></td>
                <td>External texture URI matching files in multiple search roots.</td>
                <td>Warns with chosen path and all competing alternatives.</td>
              </tr>
              <tr>
                <td><code>textures.embedded_uncompressed</code></td>
                <td>Large embedded PNG/JPG RGBA8 textures inside <code>.glb</code>, reporting VRAM savings as BC7/BC5 KTX2.</td>
                <td>Warns &gt; <code>16.0</code> MiB (<code>textures.warn_embedded_uncompressed_mb</code>, <code>--warn-embedded-mb</code>; <code>0</code> disables).</td>
              </tr>
              <tr>
                <td><code>orientation.scale</code></td>
                <td>Bounding-box dimensions in meters and floor/pivot offset (up/front convention is informational).</td>
                <td>Warns outside <code>0.01</code>&ndash;<code>100.0</code> m; fails on empty/invalid bounds.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>`;

const MESHWATCH_VIEWER_BODY_HTML = `      <section id="viewer-reference" class="project-section doc-lead-section">
        <h1>Native Viewer Controls &amp; Shortcuts</h1>
        <p>
          <strong>Mouse / Trackpad:</strong> Left-drag to orbit &middot;
          Right-drag, Middle-drag, or <code>Shift</code> + Left-drag to pan
          &middot; Scroll wheel / pinch to zoom &middot; Drag-and-drop any
          <code>.glb</code>/<code>.gltf</code> to open a tab, or drop a
          <code>.png</code>/<code>.jpg</code>/<code>.ktx2</code> texture onto
          the viewport to hot-attach it to the active model (auto-detecting
          <code>_albedo</code>, <code>_normal</code>, <code>_orm</code>,
          <code>_emissive</code>, or <code>_ao</code>).
        </p>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Shortcut</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>1</code> &ndash; <code>8</code></td>
                <td>Switch render channel: <code>1</code> PBR Lit, <code>2</code> Base Color, <code>3</code> Normal, <code>4</code> Metallic, <code>5</code> Roughness, <code>6</code> Emissive, <code>7</code> AO, <code>8</code> UVs.</td>
              </tr>
              <tr>
                <td><code>U</code> / <code>9</code> / <code>0</code></td>
                <td><code>U</code> Procedural UV Checker &amp; Texel Density &middot; <code>9</code> Clay (matcap-style) &middot; <code>0</code> Backfaces diagnostic.</td>
              </tr>
              <tr>
                <td><code>W</code> / <code>O</code> / <code>G</code> / <code>B</code></td>
                <td>Toggle overlays: <code>W</code> Wireframe &middot; <code>O</code> Open (red) &amp; non-manifold (amber) edges &middot; <code>G</code> 1m floor grid &amp; XYZ axes &middot; <code>B</code> 3D bounding box &amp; floor projection.</td>
              </tr>
              <tr>
                <td><code>Space</code> / <code>P</code></td>
                <td><code>Space</code> Toggle smooth turntable spin &middot; <code>P</code> Play / pause GPU-skinned animation clip.</td>
              </tr>
              <tr>
                <td><code>R</code> / <code>I</code></td>
                <td><code>R</code> Re-frame camera around active model &middot; <code>I</code> Toggle right-hand inspector &amp; validation panel.</td>
              </tr>
              <tr>
                <td><code>[</code> / <code>]</code></td>
                <td>Cycle to previous / next open asset tab.</td>
              </tr>
              <tr>
                <td><code>Cmd/Ctrl+R</code> &middot; <code>Cmd/Ctrl+W</code></td>
                <td>Reload active asset from disk &middot; Close active tab.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>`;

const MESHWATCH_MCP_BODY_HTML = `      <section id="mcp-reference" class="project-section doc-lead-section">
        <h1>MCP Server &amp; AI Agent Integration</h1>
        <p>
          <strong>meshwatch</strong> speaks Model Context Protocol (JSON-RPC
          2.0) over both <strong>Streamable HTTP</strong>
          (<code>http://127.0.0.1:7842/mcp</code>, health check at
          <code>/health</code>) and <strong>stdio</strong> via
          <code>meshwatch-cli mcp --headless</code>. Add it to Claude Desktop,
          Cursor, Codex, or any MCP-compatible coding agent so the AI can
          visually inspect models, compare packs, and read exact topology &amp;
          VRAM metrics without opening a window:
        </p>

        <pre><code>{
  "mcpServers": {
    "meshwatch": {
      "command": "meshwatch-cli",
      "args": ["mcp", "--headless"]
    }
  }
}</code></pre>

        <h3>Available MCP Tools (11)</h3>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Tool</th>
                <th>Key Parameters</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>inspect_contact_sheet</code></td>
                <td><code>path</code> (req), <code>preset</code>, <code>render_modes</code>, <code>camera_presets</code>, <code>width</code>, <code>height</code>, <code>show_grid</code> (default <code>false</code>), <code>show_open_edges</code> (auto-off when <code>require_watertight = false</code>), <code>tight_frame</code> (default <code>true</code>), <code>texture_roots</code>, <code>prefer_ktx2</code>, <code>save_path</code></td>
                <td>One-call visual QA: loads &amp; validates an asset (supporting external <code>.meshwatch.toml</code> presets with <code>[[overrides]]</code>), renders a tightly-framed multi-view labeled PNG contact sheet (default: <code>pbr_lit</code>, <code>normal</code>, <code>roughness</code>, <code>uv_checker</code>), and returns the PNG + metrics + validation report + <code>fix_plan</code>.</td>
              </tr>
              <tr>
                <td><code>diff_assets</code></td>
                <td><code>old_path</code> (req), <code>new_path</code> (req), <code>preset</code>, <code>texture_roots</code>, <code>prefer_ktx2</code>, <code>top</code></td>
                <td>Compare two files or asset pack directories and return content-hash changes, triangle/vertex/VRAM deltas, plus new/fixed failures.</td>
              </tr>
              <tr>
                <td><code>take_screenshot</code></td>
                <td><code>width</code>, <code>height</code>, <code>include_hud</code>, <code>show_grid</code>, <code>show_open_edges</code>, <code>tight_frame</code>, <code>render_modes</code>, <code>camera_presets</code>, <code>save_path</code></td>
                <td>Capture single-view PNG (up to 3840&times;2160) or up to a 16-tile labeled contact sheet grid (per-tile up to 1920&times;1920; reports clamping via <code>size_note</code>; auto-hides open edges when <code>require_watertight = false</code>).</td>
              </tr>
              <tr>
                <td><code>load_asset</code></td>
                <td><code>path</code> (req), <code>frame_camera</code>, <code>preset</code>, <code>texture_roots</code>, <code>prefer_ktx2</code></td>
                <td>Open or reload a <code>.glb</code>/<code>.gltf</code> in a tab and run validation (supporting explicit <code>.meshwatch.toml</code> presets with <code>[[overrides]]</code>).</td>
              </tr>
              <tr>
                <td><code>get_state</code></td>
                <td><em>none</em></td>
                <td>Return open tabs, active asset metrics, bounding box, topology stats, validation report, camera, and view settings.</td>
              </tr>
              <tr>
                <td><code>attach_texture</code></td>
                <td><code>path</code> (req), <code>channel</code> (<code>auto</code> | <code>base_color</code> | <code>normal</code> | <code>metallic_roughness</code> | <code>occlusion</code> | <code>emissive</code>), <code>material_index</code></td>
                <td>Attach or replace an external texture on the active asset tab and refresh rendering &amp; validation.</td>
              </tr>
              <tr>
                <td><code>set_view</code></td>
                <td><code>render_mode</code>, <code>show_wireframe</code>, <code>show_grid</code>, <code>show_open_edges</code>, <code>show_bounds</code>, <code>show_inspector</code>, <code>lighting_preset</code> (<code>studio</code> | <code>rim</code> | <code>flat</code>), <code>background_preset</code> (<code>dark</code> | <code>gray</code> | <code>light</code>), <code>turntable</code></td>
                <td>Switch render mode, lighting/backdrop preset, turntable, and diagnostic overlays.</td>
              </tr>
              <tr>
                <td><code>set_camera</code></td>
                <td><code>preset</code> (<code>front</code> | <code>back</code> | <code>left</code> | <code>right</code> | <code>top</code> | <code>bottom</code> | <code>iso</code>), <code>yaw_deg</code>, <code>pitch_deg</code>, <code>yaw</code>, <code>pitch</code>, <code>distance</code>, <code>target</code>, <code>frame</code></td>
                <td>Snap to a standard viewpoint, orbit to exact angles/distance, or auto-frame the active model.</td>
              </tr>
              <tr>
                <td><code>set_validation_rules</code></td>
                <td><code>max_triangles</code>, <code>warn_triangles</code>, <code>max_vertices</code>, <code>warn_vertices</code>, <code>max_materials</code>, <code>max_texture_resolution</code>, <code>require_watertight</code>, <code>max_non_manifold_edges</code>, <code>max_degenerate_triangles</code>, <code>reset_default</code></td>
                <td>Adjust validation thresholds live and re-validate the active asset immediately.</td>
              </tr>
              <tr>
                <td><code>select_tab</code></td>
                <td><code>tab_id</code>, <code>index</code>, <code>name</code></td>
                <td>Switch active tab by ID, 0-based index, or filename substring.</td>
              </tr>
              <tr>
                <td><code>close_tab</code></td>
                <td><code>tab_id</code>, <code>index</code>, <code>all</code></td>
                <td>Close a specific tab, the active tab, or all tabs.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <pre><code>// Example: one-call visual QA contact sheet (2 camera angles x 3 channels) with external preset
{
  "name": "inspect_contact_sheet",
  "arguments": {
    "path": "/abs/path/to/character.glb",
    "preset": "/abs/path/to/.meshwatch.toml",
    "prefer_ktx2": true,
    "camera_presets": ["iso", "back"],
    "render_modes": ["pbr_lit", "normal", "roughness"],
    "width": 640,
    "height": 480,
    "show_grid": false,
    "show_open_edges": false,
    "tight_frame": true
  }
}</code></pre>
      </section>`;

const MESHWATCH_OVERVIEW_EXTRA_BODY = `
    <dialog class="lightbox" aria-label="Screenshot preview">
      <div class="lightbox-inner">
        <button class="lightbox-close" type="button" aria-label="Close preview">
          Close (Esc)
        </button>
        <img src="" alt="" />
        <p class="lightbox-caption"></p>
      </div>
    </dialog>`;

const MESHWATCH_OVERVIEW_EXTRA_SCRIPT = `
    <script>
      (() => {
        const hash = window.location.hash;
        if (hash) {
          const targetMap = {
            "#cli-reference": "/projects/meshwatch/cli/",
            "#cli-meshwatch": "/projects/meshwatch/cli/#cli-meshwatch",
            "#cli-check": "/projects/meshwatch/cli/#cli-check",
            "#cli-diff": "/projects/meshwatch/cli/#cli-diff",
            "#cli-inspect": "/projects/meshwatch/cli/#cli-inspect",
            "#cli-convert": "/projects/meshwatch/cli/#cli-convert",
            "#cli-mcp": "/projects/meshwatch/cli/#cli-mcp",
            "#cli-about": "/projects/meshwatch/cli/#cli-about",
            "#cli-env": "/projects/meshwatch/cli/#cli-env",
            "#config-reference": "/projects/meshwatch/config/#config-reference",
            "#rules-reference": "/projects/meshwatch/config/#rules-reference",
            "#viewer-reference": "/projects/meshwatch/viewer/",
            "#mcp-reference": "/projects/meshwatch/mcp/",
          };
          if (targetMap[hash]) {
            window.location.replace(targetMap[hash]);
            return;
          }
        }
      })();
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
    </script>`;

const MESHWATCH_TAB_BODIES = {
  overview: MESHWATCH_OVERVIEW_BODY_HTML,
  cli: MESHWATCH_CLI_BODY_HTML,
  config: MESHWATCH_CONFIG_BODY_HTML,
  viewer: MESHWATCH_VIEWER_BODY_HTML,
  mcp: MESHWATCH_MCP_BODY_HTML,
};

export function renderMeshwatchTabPageHtml(tabId, config = DEFAULT_CONFIG) {
  const bodyHtml = MESHWATCH_TAB_BODIES[tabId];
  if (!bodyHtml) {
    throw new Error(`Unknown meshwatch tab: ${tabId}`);
  }
  if (tabId === "overview") {
    const siteUrl = config.siteUrl.replace(/\/+$/, "");
    const pageUrl = `${siteUrl}/projects/meshwatch/`;
    const heroImageUrl = `${siteUrl}/assets/projects/meshwatch/pbr-inspector.png`;
    const tab = MESHWATCH_TABS[0];
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "meshwatch",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Windows, Linux",
      url: pageUrl,
      image: heroImageUrl,
      description: tab.description,
      softwareRequirements:
        "macOS (Apple Silicon) or Windows (x86_64) for native viewer; macOS, Windows, or Linux for CLI",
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

    return renderMeshwatchShell("overview", bodyHtml, config, {
      extraBodyHtml: MESHWATCH_OVERVIEW_EXTRA_BODY,
      extraScriptHtml: MESHWATCH_OVERVIEW_EXTRA_SCRIPT,
      jsonLd,
    });
  }

  return renderMeshwatchShell(tabId, bodyHtml, config);
}

export function renderMeshwatchPageHtml(config = DEFAULT_CONFIG) {
  return renderMeshwatchTabPageHtml("overview", config);
}

export function renderMeshwatchPages(config = DEFAULT_CONFIG) {
  return MESHWATCH_TABS.map((tab) => ({
    ...tab,
    html: renderMeshwatchTabPageHtml(tab.id, config),
  }));
}

function renderIronGridShell(
  tabId,
  bodyHtml,
  config = DEFAULT_CONFIG,
  { extraBodyHtml = "", extraScriptHtml = "", jsonLd = null } = {},
) {
  const tabIndex = IRON_GRID_TABS.findIndex((t) => t.id === tabId);
  const tab = IRON_GRID_TABS[tabIndex >= 0 ? tabIndex : 0];
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const pageUrl = `${siteUrl}${tab.path}`;
  const heroImageUrl = `${siteUrl}/assets/projects/iron-grid/battle-arena.png`;
  const isOverview = tab.id === "overview";
  const { header, footer } = renderSharedChrome({ activeProject: "iron-grid" });

  const tabsHtml = IRON_GRID_TABS.map(
    (item) =>
      `          <a class="project-tab" href="${escapeHtml(item.path)}"${item.id === tab.id ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`,
  ).join("\n");

  const brandHeading = isOverview
    ? '<h1 class="page-title">Iron Grid: Tank Arena</h1>'
    : '<p class="project-brand-title"><a href="/projects/iron-grid/">Iron Grid: Tank Arena</a></p>';

  const jsonLdTag = jsonLd
    ? `\n    <script type="application/ld+json">${jsonLd}</script>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(tab.description)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(tab.title)}" />
    <meta property="og:description" content="${escapeHtml(tab.description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(heroImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(tab.title)}" />
    <meta name="twitter:description" content="${escapeHtml(tab.description)}" />
    <meta name="twitter:image" content="${escapeHtml(heroImageUrl)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(tab.title)} — Sergey Vilgelm</title>${jsonLdTag}${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}${PROJECT_PAGE_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/">&larr; Home</a>
      </div>

      <header class="project-header">
        <div class="project-title-row">
          <img
            class="project-icon"
            src="/assets/projects/iron-grid/icon.png"
            alt="Iron Grid: Tank Arena app icon"
            width="56"
            height="56"
          />
          <div>
            ${brandHeading}
            <div class="project-badges">
              <span class="project-badge">v1.0</span>
              <span class="project-badge">iPhone &bull; iPad &bull; Mac &bull; Apple TV</span>
              <span class="project-badge">Up to 8 Players</span>
              <span class="project-badge">Game Center &amp; Local Wi-Fi</span>
              <span class="project-badge">PS5 / Xbox / Siri Remote</span>
              <span class="project-badge">Zero Ads &amp; Tracking</span>
            </div>
          </div>
        </div>
      </header>

      <nav class="project-tabs" aria-label="Iron Grid sections">
${tabsHtml}
      </nav>

${bodyHtml}
    </main>${extraBodyHtml ? `\n${extraBodyHtml}` : ""}
${footer}${THEME_TOGGLE_SCRIPT}${extraScriptHtml}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

const IRON_GRID_OVERVIEW_BODY_HTML = `      <section class="project-hero">
        <p class="project-lead">
          <strong>Iron Grid: Tank Arena</strong> is a native Swift &amp; SpriteKit tactical
          multiplayer tank arena built for iPhone, iPad, Mac, and Apple TV.
          Squad up with up to 8 friends online via Apple Game Center or over
          local Wi-Fi with zero dedicated servers — featuring destructible brick
          and steel fortresses, symmetric procedural maps up to 64&times;64,
          distinct tank upgrade silhouettes, 15-second highlight clips, and full
          gamepad, keyboard, touch, and Siri Remote support.
        </p>

        <div class="project-actions">
          <a
            class="btn btn-primary"
            href="https://apps.apple.com/app/iron-grid-tank-arena/id6853789990"
            target="_blank"
            rel="noopener noreferrer"
          >Download on the App Store</a>
          <a
            class="btn"
            href="https://github.com/orgs/sv-orbital/discussions/categories/iron-grid"
            target="_blank"
            rel="noopener noreferrer"
          >Community Forum</a>
          <a class="btn" href="#screenshots">View Screenshots</a>
          <a class="btn" href="#features">Features</a>
          <a class="btn" href="#controls">Platforms &amp; Controls</a>
          <a class="btn" href="/projects/iron-grid/privacy/">Privacy Policy</a>
          <a class="btn" href="mailto:sergey@vilgelm.com?subject=Iron%20Grid%20Support">Support</a>
        </div>

        <figure class="shot-figure">
          <button
            class="shot-trigger"
            type="button"
            data-lightbox-src="/assets/projects/iron-grid/battle-arena.png"
            data-lightbox-alt="Iron Grid live Co-op Defense battle showing player Valkyrie, Apex, and Striker tanks fighting Scout Dart, Rapid Viper, and Heavy Goliath 4-HP enemies across a destructible procedural arena with tactical minimap"
          >
            <img
              src="/assets/projects/iron-grid/battle-arena.png"
              alt="Iron Grid live Co-op Defense battle showing player Valkyrie, Apex, and Striker tanks fighting Scout Dart, Rapid Viper, and Heavy Goliath 4-HP enemies across a destructible procedural arena with tactical minimap"
              width="1520"
              height="950"
            />
          </button>
          <figcaption>
            Live Co-op Defense arena with destructible brick &amp; steel cover,
            forest canopies, water &amp; ice terrain, glowing power-ups,
            tactical minimap, and wave HUD.
          </figcaption>
        </figure>
      </section>

      <section id="features" class="project-section">
        <h2>Key Features</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>Serverless Online &amp; Local Wi-Fi (2&ndash;8 Players)</h3>
            <p>
              Invite friends from anywhere using <strong>Apple Game Center</strong>
              or play peer-to-peer over <strong>Local Wi-Fi</strong>
              (<code>MultipeerConnectivity</code>). One player acts as the
              authoritative host — no subscriptions, accounts, or rented game
              servers required.
            </p>
          </div>
          <div class="feature-card">
            <h3>Three Modes &amp; Base-at-Bottom View</h3>
            <p>
              Play <strong>Co-op Defense</strong> (with configurable Allied Bot
              Squad Size and optional growing stage maps from 26&times;26 up to
              52&times;40), <strong>Team Assault</strong> (Blue vs. Red HQ), or
              <strong>Free-for-All</strong>. Automatic per-player orientation
              keeps <strong>your own HQ base at the bottom</strong> for every
              player — even in online Blue vs. Red matches.
            </p>
          </div>
          <div class="feature-card">
            <h3>BFS-Verified Procedural Map Generator</h3>
            <p>
              Generate balanced, symmetric arenas on the fly in
              <strong>26&times;26</strong>, <strong>40&times;40</strong>,
              <strong>52&times;40</strong>, and <strong>64&times;64</strong>
              sizes — every seed is breadth-first verified so spawns, lanes, and
              objectives are always cleanly navigable.
            </p>
          </div>
          <div class="feature-card">
            <h3>Unique Tank Silhouettes &amp; 8 Tactical Power-Ups</h3>
            <p>
              Upgrade through four handcrafted pixel-art chassis tiers
              (<strong>Vanguard</strong>, <strong>Striker</strong>,
              <strong>Valkyrie</strong> twin cannon, and steel-piercing
              <strong>Apex</strong> plasma rail) against
              <strong>Scout Dart</strong>, <strong>Rapid Viper</strong>, and
              4-HP <strong>Heavy Goliath</strong> enemies, backed by 8 power-ups
              (Star, Shield, Fortify, Freeze, Artillery, Repair, Amphibious, and
              Overdrive).
            </p>
          </div>
          <div class="feature-card">
            <h3>Universal Apple Support &amp; Full Controller UX</h3>
            <p>
              One native app across <strong>iPhone, iPad, Mac, and Apple TV</strong>.
              Play and navigate every menu seamlessly with touch controls,
              <strong>PS5 DualSense / Xbox / MFi</strong> controllers, Mac/iPad
              hardware keyboards, or the <strong>Apple TV Siri Remote</strong>.
            </p>
          </div>
          <div class="feature-card">
            <h3>15-Second Highlight Clips &amp; 12 Achievements</h3>
            <p>
              Opt in to rolling <strong>15-second ReplayKit highlight clips</strong>
              that automatically trim out Pause and Match Summary overlays before
              saving or sharing, plus <strong>12 Game Center achievements</strong>
              tracked locally and synced with Apple Game Center.
            </p>
          </div>
        </div>
      </section>

      <section id="screenshots" class="project-section">
        <h2>Screenshots</h2>
        <div class="screenshot-grid">
          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-grid/lobby-preview.png"
              data-lightbox-alt="Iron Grid multiplayer lobby showing Co-op Defense, Team Assault, and Free-for-All modes, game speed and AI difficulty settings, 15s Highlight Clips toggle, 4-player squad roster, and live 40x40 procedural map preview"
            >
              <img
                src="/assets/projects/iron-grid/lobby-preview.png"
                alt="Iron Grid multiplayer lobby showing Co-op Defense, Team Assault, and Free-for-All modes, game speed and AI difficulty settings, 15s Highlight Clips toggle, 4-player squad roster, and live 40x40 procedural map preview"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Multiplayer &amp; Solo Lobby with live procedural map preview,
              selectable game speed (0.75&times;&ndash;1.5&times;), AI skill
              levels, growing stage maps, and opt-in 15-second highlight clips.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-grid/tanks-showcase.png"
              data-lightbox-alt="Iron Grid handcrafted 32x32 pixel-art tank showcase displaying Tier 0 Vanguard, Tier 1 Striker, Tier 2 Valkyrie, Tier 3 Apex, Scout Dart, Rapid Viper, and Heavy Goliath 4-HP and 1-HP damage states"
            >
              <img
                src="/assets/projects/iron-grid/tanks-showcase.png"
                alt="Iron Grid handcrafted 32x32 pixel-art tank showcase displaying Tier 0 Vanguard, Tier 1 Striker, Tier 2 Valkyrie, Tier 3 Apex, Scout Dart, Rapid Viper, and Heavy Goliath 4-HP and 1-HP damage states"
                loading="lazy"
                width="1230"
                height="742"
              />
            </button>
            <figcaption>
              Handcrafted 32&times;32 pixel-art tank roster: four player upgrade
              tiers (Vanguard, Striker, Valkyrie, Apex) and distinct enemy
              classes (Scout Dart, Rapid Viper, and multi-HP Heavy Goliath).
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-grid/home-screen.png"
              data-lightbox-alt="Iron Grid home screen showing Game Center connection status, achievements progress card, Play Online With Friends, Host Wi-Fi, Join Wi-Fi, and Solo &amp; AI Bots modes"
            >
              <img
                src="/assets/projects/iron-grid/home-screen.png"
                alt="Iron Grid home screen showing Game Center connection status, achievements progress card, Play Online With Friends, Host Wi-Fi, Join Wi-Fi, and Solo &amp; AI Bots modes"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Home menu supporting instant Game Center matchmaking, local Wi-Fi
              hosting/joining, offline Solo &amp; AI Bot matches, and full
              controller navigation.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="controls" class="project-section">
        <h2>Platforms &amp; Controls</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Input / Platform</th>
                <th>Move &amp; Aim</th>
                <th>Fire</th>
                <th>Camera Zoom / Menu</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>iPhone &amp; iPad (Touch)</strong></td>
                <td>Left thumb virtual stick / D-pad</td>
                <td>Right thumb Fire button</td>
                <td>Top HUD Zoom (<code>WIDE</code> / <code>STD</code> / <code>CLOSE</code>) &amp; Pause</td>
              </tr>
              <tr>
                <td><strong>PS5 / Xbox / MFi Controller</strong></td>
                <td>Left Stick or D-pad (in-game &amp; menus)</td>
                <td><code>&times;</code> / <code>A</code> or <code>R2</code> / <code>RT</code></td>
                <td><code>L1</code> / <code>R1</code> / <code>&triangle;</code> Zoom &middot; <code>Options</code> Pause</td>
              </tr>
              <tr>
                <td><strong>Mac &amp; iPad Keyboard</strong></td>
                <td><code>WASD</code> or Arrow Keys</td>
                <td><code>Space</code></td>
                <td><code>Z</code> Zoom &middot; <code>Esc</code> Pause</td>
              </tr>
              <tr>
                <td><strong>Apple TV Siri Remote</strong></td>
                <td>Hold sideways (Pad Left) &mdash; slide left thumb on pad</td>
                <td>Right thumb <code>Play/Pause</code> or Center Click</td>
                <td><code>Back</code> Pause &amp; Zoom</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="editions" class="project-section">
        <h2>Free Starter &amp; Full Edition</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>Free Starter (Included)</h3>
            <p>
              Download and play for free: Solo <strong>Co-op Defense</strong> on
              <strong>Outpost Grid</strong> (26&times;26, Squad Size up to 2),
              <strong>2-player Online</strong> via Game Center (you + 1 friend),
              <strong>15-second Highlight Clips</strong>, 12 Achievements, and
              full Touch, Controller, Keyboard &amp; Siri Remote support.
            </p>
          </div>
          <div class="feature-card">
            <h3>Full Edition (One-Time Unlock)</h3>
            <p>
              One-time App Store purchase (no subscription, with
              <strong>Family Sharing</strong> across iPhone, iPad, Mac &amp;
              Apple TV) unlocking <strong>Local Wi-Fi</strong> Host &amp; Join,
              <strong>3&ndash;8 player</strong> online &amp; squad sizes,
              <strong>Team Assault</strong> &amp; <strong>Free-for-All</strong>,
              all preset arenas, Growing Stage Maps, and the
              <strong>Procedural Map Generator</strong> up to 64&times;64.
            </p>
          </div>
        </div>
      </section>

      <section id="privacy" class="project-section">
        <h2>Privacy Disclaimer</h2>
        <div class="license-box">
          <p>
            <strong>Iron Grid: Tank Arena collects zero personal data.</strong> There are no
            accounts to create, no third-party analytics, no advertising SDKs,
            and no tracking of any kind.
          </p>
          <p>
            Online multiplayer and achievements run exclusively through
            <strong>Apple Game Center</strong>, local Wi-Fi matches communicate
            strictly peer-to-peer on your local network via
            <code>MultipeerConnectivity</code>, and optional 15-second highlight
            clips use <strong>Apple ReplayKit</strong> locally on your device
            only when you explicitly opt in (with microphone capture disabled).
          </p>
          <p>
            Read the complete
            <a href="/projects/iron-grid/privacy/">Iron Grid: Tank Arena Privacy Policy &amp; Support</a>
            page, join the
            <a
              href="https://github.com/orgs/sv-orbital/discussions/categories/iron-grid"
              target="_blank"
              rel="noopener noreferrer"
            >Iron Grid Community Forum</a>,
            or reach out at
            <a href="mailto:sergey@vilgelm.com">sergey@vilgelm.com</a>.
          </p>
        </div>
      </section>`;

const IRON_GRID_PRIVACY_BODY_HTML = `      <section id="privacy-policy" class="project-section doc-lead-section">
        <h1>Privacy Policy &amp; Support</h1>
        <p>
          <strong>Effective Date:</strong> December 28, 2026 &middot;
          <strong>Developer:</strong> Sergey Vilgelm (<code>com.svtools.irongrid</code>)
        </p>

        <div class="docs-callout">
          <p>
            <strong>Summary:</strong> Iron Grid: Tank Arena does not collect, sell, rent, or
            transmit any personal data. The game contains no advertisements, no
            third-party analytics, no crash-reporting SDKs, and no behavioral
            tracking.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>1. Data We Do Not Collect</h3>
          <p>
            Iron Grid does not operate any backend servers and does not collect
            personal information such as your name, email address, location,
            contacts, advertising identifiers (IDFA), usage telemetry, or device
            fingerprints.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>2. Apple Game Center (Online Multiplayer &amp; Achievements)</h3>
          <p>
            When you choose to play online with friends or sync achievements,
            Iron Grid uses Apple&rsquo;s <strong>GameKit / Game Center</strong>
            framework. Your Game Center display name and match connection are
            managed directly by Apple under
            <a href="https://www.apple.com/legal/privacy/">Apple&rsquo;s Privacy Policy</a>.
            Iron Grid only uses your Game Center display name in-memory during
            active matches to label your tank and never stores or sends it to
            any third-party server.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>3. Local Wi-Fi Multiplayer</h3>
          <p>
            When hosting or joining a local match, Iron Grid requests macOS/iOS
            Local Network permission to discover nearby players over your local
            Wi-Fi network using Apple&rsquo;s <code>MultipeerConnectivity</code>
            framework (Bonjour service <code>_irongrid-lan</code>). Match state
            is exchanged strictly peer-to-peer between participating devices on
            your local network and never leaves your network.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>4. Optional 15-Second Highlight Clips (ReplayKit &amp; Photos)</h3>
          <p>
            Highlight clip buffering is <strong>disabled by default</strong> and
            only runs when you explicitly enable it in the Lobby. When enabled,
            Iron Grid uses Apple&rsquo;s <strong>ReplayKit</strong> framework to
            maintain a local rolling 15-second video buffer of gameplay with
            microphone capture disabled. Exported clips are saved strictly on
            your own device inside the app&rsquo;s local storage and are only
            shared or saved to your Photos library if you explicitly choose to
            do so via the system Share Sheet.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>5. In-App Purchases (Apple StoreKit 2)</h3>
          <p>
            The optional one-time <strong>Iron Grid: Tank Arena Full Edition</strong> unlock
            is processed entirely by Apple through <strong>StoreKit 2</strong>.
            Iron Grid verifies signed Apple entitlements on-device and never
            sees, receives, or stores your payment details or Apple Account
            information.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>6. On-Device Preferences &amp; Progress</h3>
          <p>
            Game settings (such as highlight clip preference) and offline
            achievement progress are stored locally on your device via standard
            Apple <code>UserDefaults</code> / app storage. Deleting the app
            removes this local data from your device.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>7. Children&rsquo;s Privacy</h3>
          <p>
            Iron Grid is rated 4+ and safe for all ages. Because Iron Grid does
            not collect any personal information from any user, it does not
            knowingly collect personal information from children under 13 (or
            the applicable minimum age in your jurisdiction).
          </p>
        </div>

        <div class="doc-subsection">
          <h3>8. Changes to This Policy &amp; Support Contact</h3>
          <p>
            If Iron Grid&rsquo;s privacy practices ever change in a future
            update, this page will be updated with a new effective date before
            the update is released.
          </p>
          <p>
            For technical support, bug reports, feature requests, or privacy
            questions, post in the
            <a
              href="https://github.com/orgs/sv-orbital/discussions/categories/iron-grid"
              target="_blank"
              rel="noopener noreferrer"
            >Iron Grid Community Forum</a>
            or email
            <a href="mailto:sergey@vilgelm.com">sergey@vilgelm.com</a>.
          </p>
        </div>
      </section>`;

const IRON_GRID_OVERVIEW_EXTRA_SCRIPT = `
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
    </script>`;

const IRON_GRID_TAB_BODIES = {
  overview: IRON_GRID_OVERVIEW_BODY_HTML,
  privacy: IRON_GRID_PRIVACY_BODY_HTML,
};

export function renderIronGridTabPageHtml(tabId, config = DEFAULT_CONFIG) {
  const bodyHtml = IRON_GRID_TAB_BODIES[tabId];
  if (!bodyHtml) {
    throw new Error(`Unknown Iron Grid tab: ${tabId}`);
  }
  if (tabId === "overview") {
    const siteUrl = config.siteUrl.replace(/\/+$/, "");
    const pageUrl = `${siteUrl}/projects/iron-grid/`;
    const heroImageUrl = `${siteUrl}/assets/projects/iron-grid/battle-arena.png`;
    const tab = IRON_GRID_TABS[0];
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "VideoGame",
      name: "Iron Grid: Tank Arena",
      applicationCategory: "Game",
      gamePlatform: ["iOS", "iPadOS", "macOS", "tvOS"],
      operatingSystem: "iOS, iPadOS, macOS, tvOS",
      playMode: ["SinglePlayer", "CoOp", "MultiPlayer"],
      url: pageUrl,
      installUrl: "https://apps.apple.com/app/iron-grid-tank-arena/id6853789990",
      downloadUrl: "https://apps.apple.com/app/iron-grid-tank-arena/id6853789990",
      image: heroImageUrl,
      description: tab.description,
      author: {
        "@type": "Person",
        name: "Sergey Vilgelm",
        url: `${siteUrl}/`,
      },
    }).replaceAll("<", "\\u003c");

    return renderIronGridShell("overview", bodyHtml, config, {
      extraBodyHtml: MESHWATCH_OVERVIEW_EXTRA_BODY,
      extraScriptHtml: IRON_GRID_OVERVIEW_EXTRA_SCRIPT,
      jsonLd,
    });
  }

  return renderIronGridShell(tabId, bodyHtml, config);
}

export function renderIronGridPageHtml(config = DEFAULT_CONFIG) {
  return renderIronGridTabPageHtml("overview", config);
}

export function renderIronGridPages(config = DEFAULT_CONFIG) {
  return IRON_GRID_TABS.map((tab) => ({
    ...tab,
    html: renderIronGridTabPageHtml(tab.id, config),
  }));
}

function renderIronPulseShell(
  tabId,
  bodyHtml,
  config = DEFAULT_CONFIG,
  { extraBodyHtml = "", extraScriptHtml = "", jsonLd = null } = {},
) {
  const tabIndex = IRON_PULSE_TABS.findIndex((t) => t.id === tabId);
  const tab = IRON_PULSE_TABS[tabIndex >= 0 ? tabIndex : 0];
  const siteUrl = config.siteUrl.replace(/\/+$/, "");
  const pageUrl = `${siteUrl}${tab.path}`;
  const heroImageUrl = `${siteUrl}/assets/projects/iron-pulse/canyon-boss.png`;
  const isOverview = tab.id === "overview";
  const { header, footer } = renderSharedChrome({ activeProject: "iron-pulse" });

  const tabsHtml = IRON_PULSE_TABS.map(
    (item) =>
      `          <a class="project-tab" href="${escapeHtml(item.path)}"${item.id === tab.id ? ' aria-current="page"' : ""}>${escapeHtml(item.label)}</a>`,
  ).join("\n");

  const brandHeading = isOverview
    ? '<h1 class="page-title">Iron Pulse: Run &amp; Gun</h1>'
    : '<p class="project-brand-title"><a href="/projects/iron-pulse/">Iron Pulse: Run &amp; Gun</a></p>';

  const jsonLdTag = jsonLd
    ? `\n    <script type="application/ld+json">${jsonLd}</script>`
    : "";

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <meta name="description" content="${escapeHtml(tab.description)}" />
    <meta name="author" content="Sergey Vilgelm" />
    <link rel="canonical" href="${escapeHtml(pageUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Sergey Vilgelm" />
    <meta property="og:title" content="${escapeHtml(tab.title)}" />
    <meta property="og:description" content="${escapeHtml(tab.description)}" />
    <meta property="og:url" content="${escapeHtml(pageUrl)}" />
    <meta property="og:image" content="${escapeHtml(heroImageUrl)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtml(tab.title)}" />
    <meta name="twitter:description" content="${escapeHtml(tab.description)}" />
    <meta name="twitter:image" content="${escapeHtml(heroImageUrl)}" />
    <link href="/assets/favicon.ico" rel="shortcut icon" />
    <link
      rel="alternate"
      type="application/rss+xml"
      title="${escapeHtml(config.siteTitle)}"
      href="/feed.xml"
    />
    <title>${escapeHtml(tab.title)} — Sergey Vilgelm</title>${jsonLdTag}${THEME_INIT_SCRIPT}
    <style>${SHARED_BLOG_CSS}${PROJECT_PAGE_CSS}
    </style>
  </head>
  <body>
${header}
    <main class="container">
      <div class="breadcrumb">
        <a href="/">&larr; Home</a>
      </div>

      <header class="project-header">
        <div class="project-title-row">
          <img
            class="project-icon"
            src="/assets/projects/iron-pulse/icon.png"
            alt="Iron Pulse: Run &amp; Gun app icon"
            width="56"
            height="56"
          />
          <div>
            ${brandHeading}
            <div class="project-badges">
              <span class="project-badge">v1.0</span>
              <span class="project-badge">iPhone &bull; iPad &bull; Mac &bull; Apple TV</span>
              <span class="project-badge">10 Earth Zones &bull; 30 Stages</span>
              <span class="project-badge">2D Run &amp; Gun + 3D Bunkers</span>
              <span class="project-badge">2&ndash;4P Rollback Co-Op</span>
              <span class="project-badge">Zero Ads &amp; Tracking</span>
            </div>
          </div>
        </div>
      </header>

      <nav class="project-tabs" aria-label="Iron Pulse sections">
${tabsHtml}
      </nav>

${bodyHtml}
    </main>${extraBodyHtml ? `\n${extraBodyHtml}` : ""}
${footer}${THEME_TOGGLE_SCRIPT}${extraScriptHtml}${VIEW_COUNTER_SCRIPT}
  </body>
</html>
`;
}

const IRON_PULSE_OVERVIEW_BODY_HTML = `      <section class="project-hero">
        <p class="project-lead">
          <strong>Iron Pulse: Run &amp; Gun</strong> is a native Swift, SpriteKit &amp;
          SceneKit 32-bit arcade run-and-gun built for iPhone, iPad, Mac, and Apple TV.
          Lead a 4-operator human resistance across <strong>10 Earth Strongholds</strong>
          and <strong>30 campaign stages</strong> to shut down the rogue NEXUS AI
          uprising &mdash; combining side-scrolling firefights, vertical waterfall
          climbs, first-person 3D AI bunker breaches, bespoke multi-part bosses,
          2&ndash;4 player deterministic rollback Co-Op, 24 Game Center medals,
          4 global leaderboards, and 15-second highlight clips.
        </p>

        <div class="project-actions">
          <a
            class="btn btn-primary"
            href="https://apps.apple.com/app/iron-pulse-run-gun/id6855280068"
            target="_blank"
            rel="noopener noreferrer"
          >View on the App Store</a>
          <a class="btn" href="#screenshots">View Screenshots</a>
          <a class="btn" href="#features">Features</a>
          <a class="btn" href="#controls">Platforms &amp; Controls</a>
          <a class="btn" href="/projects/iron-pulse/privacy/">Privacy Policy</a>
          <a
            class="btn"
            href="https://github.com/orgs/sv-orbital/discussions/categories/iron-pulse"
            target="_blank"
            rel="noopener noreferrer"
          >Community Forum</a>
          <a class="btn" href="mailto:sergey@vilgelm.com?subject=Iron%20Pulse%20Support">Support</a>
        </div>

        <figure class="shot-figure">
          <button
            class="shot-trigger"
            type="button"
            data-lightbox-src="/assets/projects/iron-pulse/canyon-boss.png"
            data-lightbox-alt="Iron Pulse: Run &amp; Gun Nevada Canyon boss battle featuring the armored Canyon Rail Juggernaut, overhead AI Supply Drone, and Resistance Marine firing across steel bridges"
          >
            <img
              src="/assets/projects/iron-pulse/canyon-boss.png"
              alt="Iron Pulse: Run &amp; Gun Nevada Canyon boss battle featuring the armored Canyon Rail Juggernaut, overhead AI Supply Drone, and Resistance Marine firing across steel bridges"
              width="1520"
              height="950"
            />
          </button>
          <figcaption>
            Sector 09 Nevada Canyon boss battle against the multi-part Canyon Rail
            Juggernaut with an overhead AI Supply Drone carrying weapon drops.
          </figcaption>
        </figure>
      </section>

      <section id="features" class="project-section">
        <h2>Key Features</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>10 Earth Strongholds &amp; 3-Act Triad Campaign</h3>
            <p>
              Liberate the globe from Amazon Basin to the Antarctic NEXUS Citadel.
              Every stronghold features a signature 3-part assault:
              <strong>Perimeter Run &amp; Gun</strong>,
              <strong>First-Person 3D AI Bunker Breach</strong>, and
              <strong>Vertical Waterfall / Spire Ascent</strong> &mdash; with automatic
              progress saving across all 30 sectors.
            </p>
          </div>
          <div class="feature-card">
            <h3>Bespoke Multi-Part 2D &amp; 3D Bosses</h3>
            <p>
              Every sector ends with a unique boss encounter &mdash; armored rail
              juggernauts, hydro-serpents, orbital dreadnoughts, and 3D bunker
              citadels with destructible turrets, shields, and articulated weapon
              arms.
            </p>
          </div>
          <div class="feature-card">
            <h3>Heavy Arsenal &amp; 4 Resistance Operators</h3>
            <p>
              Shoot down rogue AI Supply Drones to grab <strong>Spread Shot</strong>,
              <strong>Piercing Laser</strong>, <strong>Homing Missiles</strong>,
              <strong>Arc Rail</strong>, <strong>Plasma Burst</strong>,
              <strong>Rapid Machine Gun</strong>, <strong>EMP Nova</strong>, and
              extra lives. Play as <strong>Marine</strong>, <strong>Cyber</strong>,
              <strong>Trooper</strong>, or <strong>Orbital</strong> across
              <strong>Easy, Medium, and Hard</strong> difficulty plus
              <strong>Classic 88</strong> 1-Hit Kill mode.
            </p>
          </div>
          <div class="feature-card">
            <h3>2&ndash;4 Player Rollback Co-Op (Online &amp; LAN)</h3>
            <p>
              Team up with up to 4 friends via <strong>Apple Game Center</strong> or
              <strong>Local Wi-Fi</strong> (<code>MultipeerConnectivity</code>) on a
              deterministic fixed-point GGPO-style rollback engine &mdash; zero
              dedicated servers or subscriptions required.
            </p>
          </div>
          <div class="feature-card">
            <h3>24 Resistance Medals &amp; 4 Global Leaderboards</h3>
            <p>
              Unlock <strong>24 achievements</strong> spanning Campaign, Hardcore,
              Boss Mastery, Combat, and Co-Op Squad tiers, synced two-way with
              <strong>Apple Game Center</strong> alongside <strong>4 global &amp;
              friends leaderboards</strong> (Best Stage Score, Career Score, Robots
              Scrapped, and Hard Mode Clears).
            </p>
          </div>
          <div class="feature-card">
            <h3>Universal Apple Support &amp; 15s Highlight Clips</h3>
            <p>
              One native app across <strong>iPhone, iPad, Mac, and Apple TV</strong>
              with crisp 32-bit parallax visuals, twin-stick touch controls,
              <strong>PS5 / Xbox / MFi</strong> controllers, Mac
              <strong>WASD + Mouse</strong> aiming, and opt-in 60fps
              <strong>15-second ReplayKit highlight clips</strong>.
            </p>
          </div>
        </div>
      </section>

      <section id="screenshots" class="project-section">
        <h2>Screenshots</h2>
        <div class="screenshot-grid">
          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-pulse/bunker-3d-boss.png"
              data-lightbox-alt="Iron Pulse first-person 3D AI Bunker Tunnel boss room showing the Iron Bastion Citadel, wall turrets, plasma volleys, laser sight, and 3D pulse rifle"
            >
              <img
                src="/assets/projects/iron-pulse/bunker-3d-boss.png"
                alt="Iron Pulse first-person 3D AI Bunker Tunnel boss room showing the Iron Bastion Citadel, wall turrets, plasma volleys, laser sight, and 3D pulse rifle"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              First-person 3D AI Bunker Breach inside Sector Z01 &mdash; dodge
              incoming plasma volleys, take cover, and shatter the Iron Bastion
              Citadel core.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-pulse/waterfall-ascent.png"
              data-lightbox-alt="Iron Pulse vertical Waterfall Ascent stage showing the Resistance Marine climbing moss stone ledges and firing past enemy plasma turrets"
            >
              <img
                src="/assets/projects/iron-pulse/waterfall-ascent.png"
                alt="Iron Pulse vertical Waterfall Ascent stage showing the Resistance Marine climbing moss stone ledges and firing past enemy plasma turrets"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Vertical Waterfall Ascent with roaring multi-layer cascades,
              360&deg; manual aiming, brass shell casings, and heavy turret
              crossfire.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-pulse/jungle-assault.png"
              data-lightbox-alt="Iron Pulse Amazon Basin Sector 01 side-scrolling run-and-gun action across layered jungle temple ruins"
            >
              <img
                src="/assets/projects/iron-pulse/jungle-assault.png"
                alt="Iron Pulse Amazon Basin Sector 01 side-scrolling run-and-gun action across layered jungle temple ruins"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Amazon Basin Perimeter Assault with deep multi-layer parallax temple
              ruins, foreground canopy framing, and rogue AI walker patrols.
            </figcaption>
          </figure>

          <figure class="shot-figure">
            <button
              class="shot-trigger"
              type="button"
              data-lightbox-src="/assets/projects/iron-pulse/earth-map.png"
              data-lightbox-alt="Iron Pulse Earth Tactical Campaign Map displaying 10 global strongholds, operator selection, Easy Medium Hard difficulty, Game Center Medals and Leaderboards, and 2-4P Co-Op"
            >
              <img
                src="/assets/projects/iron-pulse/earth-map.png"
                alt="Iron Pulse Earth Tactical Campaign Map displaying 10 global strongholds, operator selection, Easy Medium Hard difficulty, Game Center Medals and Leaderboards, and 2-4P Co-Op"
                loading="lazy"
                width="1520"
                height="950"
              />
            </button>
            <figcaption>
              Global Earth Tactical Map with 10 liberatable strongholds, 4 playable
              operators, Modern &amp; Classic 88 modes, difficulty selector, Medals,
              and Leaderboards.
            </figcaption>
          </figure>
        </div>
      </section>

      <section id="controls" class="project-section">
        <h2>Platforms &amp; Controls</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Input / Platform</th>
                <th>Move &amp; Cover</th>
                <th>Aim &amp; Fire</th>
                <th>Jump / Swap / Pause</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>iPhone &amp; iPad (Touch)</strong></td>
                <td>Left thumb stick (down to crouch/roll or take 3D cover)</td>
                <td>Right thumb 360&deg; aim &amp; fire stick</td>
                <td>On-screen <code>JUMP</code>, <code>SWAP</code> &amp; Pause</td>
              </tr>
              <tr>
                <td><strong>Mac (Keyboard &amp; Mouse)</strong></td>
                <td><code>WASD</code> (<code>S</code> crouch/cover)</td>
                <td>Mouse cursor aim &amp; Left Click fire</td>
                <td><code>W</code> / <code>Space</code> Jump &middot; <code>Q</code> Swap &middot; <code>Esc</code> Pause</td>
              </tr>
              <tr>
                <td><strong>PS5 / Xbox / MFi Controller</strong></td>
                <td>Left Stick or D-pad</td>
                <td>Right Stick aim &middot; <code>R2</code> / <code>RT</code> / <code>&square;</code> Fire</td>
                <td><code>&times;</code> / <code>A</code> Jump &middot; <code>L1</code> / <code>R1</code> Swap &middot; <code>Options</code> Pause</td>
              </tr>
              <tr>
                <td><strong>Apple TV (Controller / Remote)</strong></td>
                <td>Left Stick / Siri Remote directional pad</td>
                <td>Right Stick / Fire button</td>
                <td>Jump / Swap / <code>Menu</code> Pause</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="editions" class="project-section">
        <h2>Free Starter &amp; Full Edition</h2>
        <div class="feature-grid">
          <div class="feature-card">
            <h3>Free Starter (Included)</h3>
            <p>
              Download and play for free: the complete <strong>30-Stage Solo
              Campaign</strong> across all 10 Earth Strongholds (2D Run &amp; Gun,
              3D AI Bunker Tunnels, and Vertical Waterfall Ascents), all 4
              Resistance Operators, <strong>2-Player Online Co-Op</strong> via
              Game Center (you + 1 friend), <strong>24 Resistance Medals</strong>,
              <strong>15-second Highlight Clips</strong>, and full Touch,
              Controller, Keyboard/Mouse, and Apple TV support.
            </p>
          </div>
          <div class="feature-card">
            <h3>Full Edition ($2.99 One-Time Unlock)</h3>
            <p>
              One-time App Store purchase (no subscription, with
              <strong>Family Sharing</strong> across iPhone, iPad, Mac &amp;
              Apple TV) unlocking <strong>3&ndash;4 Player Online Co-Op</strong>
              squads, <strong>Local Wi-Fi Co-Op</strong> (Host &amp; Join over
              LAN), and all <strong>4 Global &amp; Friends Game Center
              Leaderboards</strong> (Best Stage Score, Career Score, Robots
              Scrapped, and Hard Mode Clears).
            </p>
          </div>
        </div>
      </section>

      <section id="privacy" class="project-section">
        <h2>Privacy Disclaimer</h2>
        <div class="license-box">
          <p>
            <strong>Iron Pulse: Run &amp; Gun collects zero personal data.</strong>
            There are no accounts to create, no ads, no third-party analytics,
            and no tracking of any kind.
          </p>
          <p>
            Online Co-Op, 24 Achievements, and 4 Leaderboards run exclusively
            through <strong>Apple Game Center</strong>, local Wi-Fi Co-Op
            communicates strictly peer-to-peer on your local network via
            <code>MultipeerConnectivity</code>, and optional 15-second highlight
            clips use <strong>Apple ReplayKit</strong> locally on your device
            only when you explicitly opt in (with microphone capture disabled).
          </p>
          <p>
            Read the complete
            <a href="/projects/iron-pulse/privacy/">Iron Pulse: Run &amp; Gun Privacy Policy &amp; Support</a>
            page, join the
            <a
              href="https://github.com/orgs/sv-orbital/discussions/categories/iron-pulse"
              target="_blank"
              rel="noopener noreferrer"
            >Iron Pulse Community Forum</a>, or reach out at
            <a href="mailto:sergey@vilgelm.com">sergey@vilgelm.com</a>.
          </p>
        </div>
      </section>`;

const IRON_PULSE_PRIVACY_BODY_HTML = `      <section id="privacy-policy" class="project-section doc-lead-section">
        <h1>Privacy Policy &amp; Support</h1>
        <p>
          <strong>Effective Date:</strong> January 1, 2027 &middot;
          <strong>Developer:</strong> Sergey Vilgelm (<code>com.svtools.ironpulse</code>)
        </p>

        <div class="docs-callout">
          <p>
            <strong>Summary:</strong> Iron Pulse: Run &amp; Gun does not collect, sell,
            rent, or transmit any personal data. The game contains no advertisements,
            no third-party analytics, no crash-reporting SDKs, and no behavioral
            tracking.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>1. Data We Do Not Collect</h3>
          <p>
            Iron Pulse does not operate any backend servers and does not collect
            personal information such as your name, email address, location,
            contacts, advertising identifiers (IDFA), usage telemetry, or device
            fingerprints.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>2. Apple Game Center (Co-Op, Achievements &amp; Leaderboards)</h3>
          <p>
            When you play online Co-Op with friends, sync achievements, or view
            global and friends leaderboards, Iron Pulse uses Apple&rsquo;s
            <strong>GameKit / Game Center</strong> framework. Your Game Center
            display name, match sessions, achievements, and leaderboard scores
            are managed directly by Apple under
            <a href="https://www.apple.com/legal/privacy/">Apple&rsquo;s Privacy Policy</a>.
            Iron Pulse never stores or transmits your Game Center information to
            any third-party server.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>3. Local Wi-Fi Co-Op Multiplayer</h3>
          <p>
            When hosting or joining a local Co-Op mission, Iron Pulse requests
            macOS/iOS Local Network permission to discover nearby players over
            your local Wi-Fi network using Apple&rsquo;s
            <code>MultipeerConnectivity</code> framework (Bonjour service
            <code>_ironpulse-lan</code>). Gameplay inputs are exchanged strictly
            peer-to-peer between participating devices on your local network and
            never leave your network.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>4. Optional 15-Second Highlight Clips (ReplayKit &amp; Photos)</h3>
          <p>
            Highlight clip buffering is <strong>disabled by default</strong> and
            only runs when you explicitly enable it on the Earth Map. When
            enabled, Iron Pulse uses Apple&rsquo;s <strong>ReplayKit</strong>
            framework to maintain a local rolling 15-second video buffer of
            gameplay with microphone capture disabled. Exported clips are saved
            strictly on your own device inside the app&rsquo;s local storage and
            are only shared or saved to your Photos library if you explicitly
            choose to do so via the system Share Sheet.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>5. In-App Purchases (Apple StoreKit 2)</h3>
          <p>
            The optional one-time <strong>Iron Pulse Full Edition</strong> unlock
            ($2.99) is processed entirely by Apple through <strong>StoreKit 2</strong>.
            Iron Pulse verifies signed Apple entitlements on-device and never sees,
            receives, or stores your payment details or Apple Account information.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>6. On-Device Preferences &amp; Campaign Progress</h3>
          <p>
            Your campaign progress (cleared strongholds and sectors), selected
            operator, difficulty, audio and clip settings, and offline medal
            progress are stored locally on your device via standard Apple
            <code>UserDefaults</code> / app storage. Deleting the app removes
            this local data from your device.
          </p>
        </div>

        <div class="doc-subsection">
          <h3>7. Children&rsquo;s Privacy</h3>
          <p>
            Because Iron Pulse does not collect any personal information from any
            user, it does not knowingly collect personal information from
            children under 13 (or the applicable minimum age in your
            jurisdiction).
          </p>
        </div>

        <div class="doc-subsection">
          <h3>8. Changes to This Policy &amp; Support Contact</h3>
          <p>
            If Iron Pulse&rsquo;s privacy practices ever change in a future
            update, this page will be updated with a new effective date before
            the update is released.
          </p>
          <p>
            For technical support, bug reports, feature requests, or privacy
            questions, post in the
            <a
              href="https://github.com/orgs/sv-orbital/discussions/categories/iron-pulse"
              target="_blank"
              rel="noopener noreferrer"
            >Iron Pulse Community Forum</a>
            or email
            <a href="mailto:sergey@vilgelm.com">sergey@vilgelm.com</a>.
          </p>
        </div>
      </section>`;

const IRON_PULSE_TAB_BODIES = {
  overview: IRON_PULSE_OVERVIEW_BODY_HTML,
  privacy: IRON_PULSE_PRIVACY_BODY_HTML,
};

export function renderIronPulseTabPageHtml(tabId, config = DEFAULT_CONFIG) {
  const bodyHtml = IRON_PULSE_TAB_BODIES[tabId];
  if (!bodyHtml) {
    throw new Error(`Unknown Iron Pulse tab: ${tabId}`);
  }
  if (tabId === "overview") {
    const siteUrl = config.siteUrl.replace(/\/+$/, "");
    const pageUrl = `${siteUrl}/projects/iron-pulse/`;
    const heroImageUrl = `${siteUrl}/assets/projects/iron-pulse/canyon-boss.png`;
    const tab = IRON_PULSE_TABS[0];
    const jsonLd = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "VideoGame",
      name: "Iron Pulse: Run & Gun",
      applicationCategory: "Game",
      gamePlatform: ["iOS", "iPadOS", "macOS", "tvOS"],
      operatingSystem: "iOS, iPadOS, macOS, tvOS",
      playMode: ["SinglePlayer", "CoOp", "MultiPlayer"],
      url: pageUrl,
      installUrl: "https://apps.apple.com/app/iron-pulse-run-gun/id6855280068",
      downloadUrl: "https://apps.apple.com/app/iron-pulse-run-gun/id6855280068",
      image: heroImageUrl,
      description: tab.description,
      author: {
        "@type": "Person",
        name: "Sergey Vilgelm",
        url: `${siteUrl}/`,
      },
    }).replaceAll("<", "\\u003c");

    return renderIronPulseShell("overview", bodyHtml, config, {
      extraBodyHtml: MESHWATCH_OVERVIEW_EXTRA_BODY,
      extraScriptHtml: IRON_GRID_OVERVIEW_EXTRA_SCRIPT,
      jsonLd,
    });
  }

  return renderIronPulseShell(tabId, bodyHtml, config);
}

export function renderIronPulsePageHtml(config = DEFAULT_CONFIG) {
  return renderIronPulseTabPageHtml("overview", config);
}

export function renderIronPulsePages(config = DEFAULT_CONFIG) {
  return IRON_PULSE_TABS.map((tab) => ({
    ...tab,
    html: renderIronPulseTabPageHtml(tab.id, config),
  }));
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
    ...MESHWATCH_TABS.filter((tab) => tab.id !== "overview").map((tab) => ({
      loc: `${siteUrl}${tab.path}`,
      changefreq: "monthly",
      priority: "0.80",
    })),
    ...IRON_GRID_TABS.filter((tab) => tab.id !== "overview").map((tab) => ({
      loc: `${siteUrl}${tab.path}`,
      changefreq: "monthly",
      priority: "0.80",
    })),
    ...IRON_PULSE_TABS.filter((tab) => tab.id !== "overview").map((tab) => ({
      loc: `${siteUrl}${tab.path}`,
      changefreq: "monthly",
      priority: "0.80",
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

  // Write dedicated project pages (/projects/meshwatch/* tabs + /meshwatch/ redirect)
  for (const page of renderMeshwatchPages(config)) {
    const relDir = page.path.replace(/^\/+|\/+$/g, "");
    const pageDir = path.join(resolvedOutDir, relDir);
    fs.mkdirSync(pageDir, { recursive: true });
    fs.writeFileSync(path.join(pageDir, "index.html"), page.html, "utf8");
  }

  const meshwatchShortDir = path.join(resolvedOutDir, "meshwatch");
  fs.mkdirSync(meshwatchShortDir, { recursive: true });
  fs.writeFileSync(
    path.join(meshwatchShortDir, "index.html"),
    renderRedirectHtml("/projects/meshwatch/"),
    "utf8",
  );

  // Write dedicated Iron Grid pages (/projects/iron-grid/* tabs + /iron-grid/ redirect)
  for (const page of renderIronGridPages(config)) {
    const relDir = page.path.replace(/^\/+|\/+$/g, "");
    const pageDir = path.join(resolvedOutDir, relDir);
    fs.mkdirSync(pageDir, { recursive: true });
    fs.writeFileSync(path.join(pageDir, "index.html"), page.html, "utf8");
  }

  const ironGridShortDir = path.join(resolvedOutDir, "iron-grid");
  fs.mkdirSync(ironGridShortDir, { recursive: true });
  fs.writeFileSync(
    path.join(ironGridShortDir, "index.html"),
    renderRedirectHtml("/projects/iron-grid/"),
    "utf8",
  );

  // Write dedicated Iron Pulse pages (/projects/iron-pulse/* tabs + /iron-pulse/ redirect)
  for (const page of renderIronPulsePages(config)) {
    const relDir = page.path.replace(/^\/+|\/+$/g, "");
    const pageDir = path.join(resolvedOutDir, relDir);
    fs.mkdirSync(pageDir, { recursive: true });
    fs.writeFileSync(path.join(pageDir, "index.html"), page.html, "utf8");
  }

  const ironPulseShortDir = path.join(resolvedOutDir, "iron-pulse");
  fs.mkdirSync(ironPulseShortDir, { recursive: true });
  fs.writeFileSync(
    path.join(ironPulseShortDir, "index.html"),
    renderRedirectHtml("/projects/iron-pulse/"),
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
