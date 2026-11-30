import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT_DIR = path.resolve(__dirname, "..");

export const DEFAULT_CONFIG = {
  owner: "SVilgelm",
  repo: "SVilgelm",
  categorySlug: "blog",
  siteUrl: "https://vilgelm.com",
  siteTitle: "Sergey Vilgelm — Blog",
  siteDescription: "Latest articles by Sergey Vilgelm",
  homepagePostLimit: 3,
  feedPostLimit: 20,
  outDir: "_site",
};

const STATIC_ENTRIES = [
  ".nojekyll",
  "CNAME",
  "SergeyVilgelmCV.pdf",
  "age.txt",
  "iMessage.txt",
  "robots.txt",
  "sitemap.xml",
  "assets",
  "certificates",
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

function extractSafeHref(attrString) {
  const match = attrString.match(
    /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i,
  );
  if (!match) return null;
  const rawHref = (match[1] ?? match[2] ?? match[3] ?? "").trim();
  if (/^https?:\/\//i.test(rawHref) || /^mailto:/i.test(rawHref)) {
    return rawHref;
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

function stripTags(html) {
  return String(html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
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

export function renderArticlesHtml(posts, { discussionsUrl }) {
  if (!posts.length) {
    return [
      '        <p class="articles-empty">',
      "          No articles published yet. Check back soon or visit",
      `          <a href="${escapeHtml(discussionsUrl)}">GitHub Discussions</a>.`,
      "        </p>",
    ].join("\n");
  }

  const items = posts.map((post) => {
    const title = escapeHtml(post.title);
    const url = escapeHtml(post.url);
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

    const lines = ['          <article class="article-card">'];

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

    if (metaParts.length > 0 || labels.length > 0) {
      lines.push('            <div class="article-meta">');
      if (metaParts.length > 0) {
        lines.push(
          `              <div class="article-meta-info">${metaParts.join('<span aria-hidden="true">&middot;</span>')}</div>`,
        );
      }
      if (labels.length > 0) {
        const tagItems = labels
          .map((name) => `<li class="article-tag">${escapeHtml(name)}</li>`)
          .join("");
        lines.push(
          `              <ul class="article-tags" aria-label="Topics">${tagItems}</ul>`,
        );
      }
      lines.push("            </div>");
    }

    lines.push(
      '            <h2 class="article-title">',
      `              <a href="${url}">${title}</a>`,
      "            </h2>",
    );

    if (excerptHtml) {
      lines.push(
        `            <p class="article-excerpt">${excerptHtml}</p>`,
      );
    }

    lines.push(
      `            <a href="${url}" class="article-read-more">Read full article &rarr;</a>`,
      "          </article>",
    );

    return lines.join("\n");
  });

  return [
    '        <div class="articles-list">',
    ...items,
    "        </div>",
    '        <footer class="articles-footer">',
    `          <a href="${escapeHtml(discussionsUrl)}" class="articles-all-link">All Articles</a>`,
    "        </footer>",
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
      const link = escapeXml(post.url);
      const pubDate = new Date(post.createdAt).toUTCString();
      const excerptHtml = extractFirstParagraph(post.bodyHTML, post.bodyText);
      const descriptionHtml = excerptHtml
        ? `<p>${excerptHtml}</p><p><a href="${escapeHtml(post.url)}">Read on GitHub Discussions</a></p>`
        : `<p><a href="${escapeHtml(post.url)}">Read on GitHub Discussions</a></p>`;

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
  limit = DEFAULT_CONFIG.feedPostLimit,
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

  const allPosts = posts ?? (await fetchBlogPosts(config));
  const latestPosts = allPosts.slice(0, config.homepagePostLimit);
  const feedPosts = allPosts.slice(0, config.feedPostLimit);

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

  const discussionsUrl = `https://github.com/${config.owner}/${config.repo}/discussions?discussions_q=is%3Aopen+sort%3Adate_created`;
  const indexHtml = fs.readFileSync(path.join(rootDir, "index.html"), "utf8");
  const renderedBlog = renderArticlesHtml(latestPosts, { discussionsUrl });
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

  const rssXml = generateRssFeed(feedPosts, config);
  fs.writeFileSync(path.join(resolvedOutDir, "feed.xml"), rssXml, "utf8");

  return {
    outDir: resolvedOutDir,
    totalPosts: allPosts.length,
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
    `Built site to ${result.outDir} (${result.homepagePosts} homepage posts, ${result.feedPosts} RSS items, ${result.pinnedProjects ?? "fallback"} pinned projects).`,
  );
}
