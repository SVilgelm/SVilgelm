import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  buildSite,
  collectTags,
  estimateReadingTimeMinutes,
  extractFirstImageUrl,
  extractFirstParagraph,
  formatDisplayDate,
  generateRssFeed,
  generateSitemapXml,
  getCanonicalUrl,
  getPostPath,
  getPostUrl,
  getTagPath,
  injectBlogSection,
  injectProjectsSection,
  normalizeGithubImageUrl,
  renderArticlesHtml,
  renderBlogIndexPageHtml,
  renderCvRedirectHtml,
  renderIronGridPageHtml,
  renderIronGridTabPageHtml,
  renderIronPulsePageHtml,
  renderIronPulseTabPageHtml,
  renderMeshwatchPageHtml,
  renderMeshwatchTabPageHtml,
  renderPostPageHtml,
  renderProjectsHtml,
  renderTagIndexPageHtml,
  sanitizeArticleHtml,
  sanitizeInlineHtml,
  slugifyTitle,
} from "./build-site.mjs";

test("slugifyTitle and getPostPath build stable /blog/<number>-<slug>/ paths", () => {
  assert.equal(
    slugifyTitle("Building a 100K-Star Rust Space Sim from Scratch"),
    "building-a-100k-star-rust-space-sim-from-scratch",
  );
  assert.equal(
    getPostPath({
      number: 20,
      title: "Building a 100K-Star Rust Space Sim from Scratch",
    }),
    "/blog/20-building-a-100k-star-rust-space-sim-from-scratch/",
  );
  assert.equal(
    getPostUrl({
      number: 20,
      title: "Building a 100K-Star Rust Space Sim from Scratch",
    }),
    "https://vilgelm.com/blog/20-building-a-100k-star-rust-space-sim-from-scratch/",
  );
  assert.equal(
    slugifyTitle("What's New in roas 1.3"),
    "whats-new-in-roas-1-3",
  );
  assert.equal(
    getPostPath({ number: 7, title: "!!!" }),
    "/blog/7/",
  );
  assert.equal(
    slugifyTitle("a".repeat(80), 64).length <= 64,
    true,
  );
});

test("extractFirstParagraph skips headings and image-only paragraphs", () => {
  const bodyHTML = `
    <div class="markdown-heading"><h1 class="heading-element">Intro</h1></div>
    <p dir="auto"><a href="https://example.com/img.png"><img src="https://example.com/img.png" alt="banner"></a></p>
    <p dir="auto">Hello <strong>Rust</strong> &amp; <code>Go</code> via <a href="https://vilgelm.com" rel="nofollow">vilgelm.com</a>.</p>
    <p dir="auto">Second paragraph should not appear.</p>
  `;

  const result = extractFirstParagraph(bodyHTML);
  assert.equal(
    result,
    'Hello <strong>Rust</strong> &amp; <code>Go</code> via <a href="https://vilgelm.com">vilgelm.com</a>.',
  );
});

test("extractFirstImageUrl extracts first safe HTTP(S) image URL", () => {
  const html = `
    <p><img src="javascript:alert(1)" alt="bad"></p>
    <p><img width="1344" src="https://github.com/user-attachments/assets/abc" alt="arch"></p>
    <p><img src="https://example.com/second.png" alt="second"></p>
  `;
  assert.equal(
    extractFirstImageUrl(html),
    "https://github.com/user-attachments/assets/abc",
  );
  assert.equal(
    extractFirstImageUrl('<img src="/blog/assets/a.png" alt="local">'),
    "https://vilgelm.com/blog/assets/a.png",
  );
  assert.equal(
    normalizeGithubImageUrl(
      "https://private-user-images.githubusercontent.com/523825/744002037-6a1c1d9c-00ab-41f1-94c9-e1fa80f4bcf4.png?jwt=secret",
    ),
    "https://github.com/user-attachments/assets/6a1c1d9c-00ab-41f1-94c9-e1fa80f4bcf4",
  );
  assert.equal(extractFirstImageUrl("<p>No images</p>"), null);
});

test("sanitizeInlineHtml strips scripts and unsafe link protocols", () => {
  const dirty =
    'Click <a href="javascript:alert(1)">bad</a> and <a href="https://example.com">good</a><script>evil()</script> <span class="x">plain</span>';
  assert.equal(
    sanitizeInlineHtml(dirty),
    'Click bad and <a href="https://example.com">good</a> plain',
  );
});

test("sanitizeArticleHtml preserves prose, code highlighting, images, and tables while stripping unsafe HTML", () => {
  const dirty = `
    <div class="markdown-heading">
      <h2 id="arch">Architecture</h2>
      <a class="anchor" href="#arch"><svg><path d="M0 0"></path></svg></a>
    </div>
    <p>Visit <a href="https://vilgelm.com" onclick="evil()">site</a> or <a href="javascript:alert(1)">bad</a>.</p>
    <script>alert("xss")</script>
    <div class="highlight highlight-source-rust"><pre><span class="pl-k">fn</span> main() {}</pre><clipboard-copy value="fn main() {}"></clipboard-copy></div>
    <img src="https://example.com/pic.png" alt="diagram" width="800" onerror="evil()" />
    <table><thead><tr><th align="right">Metric</th></tr></thead><tbody><tr><td>216 ms</td></tr></tbody></table>
  `;

  const clean = sanitizeArticleHtml(dirty);
  assert.match(clean, /<h2 id="arch">Architecture<\/h2>/);
  assert.doesNotMatch(clean, /<script|<svg|<clipboard-copy|onclick|onerror|javascript:/i);
  assert.match(clean, /<a href="https:\/\/vilgelm\.com">site<\/a>/);
  assert.match(clean, /<span class="pl-k">fn<\/span>/);
  assert.match(
    clean,
    /<img src="https:\/\/example\.com\/pic\.png" alt="diagram" loading="lazy" width="800" \/>/,
  );
  assert.match(clean, /<div class="table-wrap"><table>[\s\S]*<\/table><\/div>/);
});

test("extractFirstParagraph falls back to bodyText when no <p> exists", () => {
  const result = extractFirstParagraph(
    "<ul><li>item</li></ul>",
    "First plain paragraph <with> tags.\n\nSecond paragraph.",
  );
  assert.equal(result, "First plain paragraph &lt;with&gt; tags.");
});

test("formatDisplayDate formats ISO date in UTC", () => {
  assert.equal(formatDisplayDate("2026-11-29T19:00:00Z"), "Nov 29, 2026");
  assert.equal(formatDisplayDate("invalid"), "");
});

test("estimateReadingTimeMinutes estimates minutes from text or HTML", () => {
  assert.equal(estimateReadingTimeMinutes("", ""), null);
  assert.equal(estimateReadingTimeMinutes("Short post."), 1);
  assert.equal(
    estimateReadingTimeMinutes(Array.from({ length: 620 }, () => "word").join(" ")),
    3,
  );
  assert.equal(
    estimateReadingTimeMinutes("", "<p>Fallback from <strong>HTML</strong>.</p>"),
    1,
  );
});

test("renderArticlesHtml renders reading time, comments, labels, local links, and footer", () => {
  const html = renderArticlesHtml(
    [
      {
        number: 15,
        title: "Rust Post",
        url: "https://github.com/SVilgelm/SVilgelm/discussions/15",
        createdAt: "2026-11-30T07:00:21Z",
        bodyHTML: "<p>First paragraph.</p>",
        bodyText: Array.from({ length: 400 }, () => "rust").join(" "),
        labels: { nodes: [{ name: "Rust" }, { name: "CLI & <Tools>" }] },
        comments: { totalCount: 2 },
      },
    ],
    {
      discussionsUrl:
        "https://github.com/SVilgelm/SVilgelm/discussions?discussions_q=is%3Aopen+sort%3Adate_created",
    },
  );
  assert.match(html, /Nov 30, 2026/);
  assert.match(html, /2 min read/);
  assert.match(html, /2 comments/);
  assert.match(html, /<li><a class="article-tag" href="\/blog\/tag\/rust\/">Rust<\/a><\/li>/);
  assert.match(
    html,
    /<li><a class="article-tag" href="\/blog\/tag\/cli-tools\/">CLI &amp; &lt;Tools&gt;<\/a><\/li>/,
  );
  assert.match(html, /href="\/blog\/15-rust-post\/"/);
  assert.match(
    html,
    /<span class="post-views" data-view-count="\/blog\/15-rust-post\/"><\/span>/,
  );
  assert.match(html, /href="\/blog\/" class="articles-all-link">All Articles<\/a>/);
  assert.doesNotMatch(html, /articles-rss-link/);
});

test("renderArticlesHtml renders fallback when there are no posts", () => {
  const html = renderArticlesHtml([], {
    discussionsUrl:
      "https://github.com/SVilgelm/SVilgelm/discussions?discussions_q=is%3Aopen+sort%3Adate_created",
  });
  assert.match(html, /GitHub Discussions/);
  assert.match(
    html,
    /https:\/\/github\.com\/SVilgelm\/SVilgelm\/discussions\?discussions_q=is%3Aopen\+sort%3Adate_created/,
  );
});

test("renderPostPageHtml renders full article, OG image, canonical URL, JSON-LD, and GitHub discussion link", () => {
  const html = renderPostPageHtml({
    number: 20,
    title: "Building a 100K-Star Rust Space Sim",
    url: "https://github.com/SVilgelm/SVilgelm/discussions/20",
    createdAt: "2026-12-16T02:52:00Z",
    updatedAt: "2026-12-16T03:00:00Z",
    bodyHTML:
      '<p>First paragraph.</p><img src="https://example.com/arch.png" alt="arch"><p>Second paragraph.</p>',
    bodyText: "First paragraph.\n\nSecond paragraph.",
    labels: { nodes: [{ name: "Rust" }] },
    comments: { totalCount: 3 },
  });

  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/blog\/20-building-a-100k-star-rust-space-sim\/" \/>/,
  );
  assert.match(
    html,
    /<meta property="og:image" content="https:\/\/example\.com\/arch\.png" \/>/,
  );
  assert.match(html, /<meta name="twitter:card" content="summary_large_image" \/>/);
  assert.match(html, /"@type":"BlogPosting"/);
  assert.match(html, /Second paragraph\./);
  assert.doesNotMatch(html, /post-discuss/);
  assert.match(html, /https:\/\/giscus\.app\/client\.js/);
  assert.match(html, /s\.dataset\.mapping = "number"/);
  assert.match(html, /s\.dataset\.term = "20"/);
  assert.match(html, /<span class="post-views" data-view-count><\/span>/);
  assert.match(html, /href="\/cv">CV<\/a>/);
  assert.match(
    html,
    /<script src="https:\/\/view-counter-vilgelm\.svilgelm\.workers\.dev\/tracker\.js" defer><\/script>/,
  );
});

test("a leading canonical comment points reposts at the original and drops them from the sitemap", () => {
  const original = "https://www.union.ai/blog-post/example";
  const post = {
    number: 29,
    title: "Repost",
    createdAt: "2026-12-22T00:12:17Z",
    body: `<!-- canonical: ${original} -->\n\nText.`,
    bodyHTML: "<p>Text.</p>",
    bodyText: "Text.",
  };
  const ownUrl = "https://vilgelm.com/blog/29-repost/";

  const html = renderPostPageHtml(post);
  assert.ok(html.includes(`<link rel="canonical" href="${original}" />`));
  assert.ok(html.includes(`<meta property="og:url" content="${ownUrl}" />`));
  assert.ok(!generateSitemapXml([post]).includes(ownUrl));

  for (const body of [
    undefined,
    "Text.",
    `Text.\n\n<!-- canonical: ${original} -->`,
    "<!-- canonical: javascript:alert(1) -->",
  ]) {
    assert.equal(getCanonicalUrl({ ...post, body }), ownUrl);
  }
});

test("renderMeshwatchPageHtml and docs tab pages split overview and CLI/config/viewer/MCP docs across tabs", () => {
  const overview = renderMeshwatchPageHtml();
  assert.match(
    overview,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/meshwatch\/" \/>/,
  );
  assert.match(
    overview,
    /<meta property="og:image" content="https:\/\/vilgelm\.com\/assets\/projects\/meshwatch\/pbr-inspector\.png" \/>/,
  );
  assert.match(overview, /"@type":"SoftwareApplication"/);
  assert.match(overview, /v0\.7\.0/);
  assert.match(overview, /brew install sv-tools\/apps\/meshwatch/);
  assert.match(overview, /\/assets\/projects\/meshwatch\/uv-checker\.png/);
  assert.match(overview, /\/assets\/projects\/meshwatch\/wireframe-normal\.png/);
  assert.match(overview, /\/assets\/projects\/meshwatch\/character-pbr\.png/);
  assert.match(overview, /\.meshwatch\.toml/);
  assert.match(overview, /GPU Vertex Skinning/);
  assert.match(overview, /Native KTX2 \(BC7\/BC5\)/);
  assert.match(overview, /launch-meshwatch-demo/);
  assert.match(overview, /https:\/\/meshwatch\.vilgelm\.com\//);
  assert.match(overview, /class="project-tabs"/);
  assert.match(overview, /class="project-tab" href="\/projects\/meshwatch\/" aria-current="page">Overview<\/a>/);
  assert.match(overview, /class="project-tab" href="\/projects\/meshwatch\/cli\/">CLI<\/a>/);
  assert.match(overview, /class="project-tab" href="\/projects\/meshwatch\/config\/">Config &amp; Rules<\/a>/);
  assert.match(overview, /class="project-tab" href="\/projects\/meshwatch\/viewer\/">Viewer<\/a>/);
  assert.match(overview, /class="project-tab" href="\/projects\/meshwatch\/mcp\/">MCP<\/a>/);
  assert.doesNotMatch(overview, /id="cli-reference"/);
  assert.doesNotMatch(overview, /id="mcp-reference"/);
  assert.match(overview, /"#cli-reference": "\/projects\/meshwatch\/cli\/"/);
  assert.match(overview, /class="nav-toggle"/);
  assert.match(overview, /id="nav-menu"/);
  assert.match(overview, /class="nav-sponsor" href="https:\/\/github\.com\/sponsors\/SVilgelm"/);
  assert.match(overview, /class="nav-dropdown"/);
  assert.match(
    overview,
    /href="\/projects\/meshwatch\/" aria-current="page"><img class="dropdown-icon" src="\/assets\/projects\/meshwatch\/icon\.png" alt="" width="20" height="20" \/>meshwatch<\/a>/,
  );

  const cli = renderMeshwatchTabPageHtml("cli");
  assert.match(cli, /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/meshwatch\/cli\/" \/>/);
  assert.match(cli, /class="project-tab" href="\/projects\/meshwatch\/cli\/" aria-current="page">CLI<\/a>/);
  assert.match(cli, /id="cli-reference"/);
  assert.match(cli, /--headless/);
  assert.match(cli, /--max-vertices/);
  assert.match(cli, /--warn-embedded-mb/);
  assert.match(cli, /--fix-plan/);
  assert.match(cli, /--summary/);
  assert.match(cli, /--prefer-ktx2/);
  assert.match(cli, /--fail-on-regression/);
  assert.match(cli, /--fail-on-removed/);
  assert.match(cli, /--exit-with-client/);
  assert.match(cli, /content_changed/);
  assert.match(cli, /meshwatch-cli diff/);
  assert.match(cli, /meshwatch-cli inspect/);
  assert.match(cli, /meshwatch-cli convert/);
  assert.match(cli, /meshwatch-cli mcp/);

  const config = renderMeshwatchTabPageHtml("config");
  assert.match(config, /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/meshwatch\/config\/" \/>/);
  assert.match(config, /class="project-tab" href="\/projects\/meshwatch\/config\/" aria-current="page">Config &amp; Rules<\/a>/);
  assert.match(config, /id="config-reference"/);
  assert.match(config, /id="rules-reference"/);
  assert.match(config, /textures\.missing/);
  assert.match(config, /textures\.embedded_uncompressed/);

  const viewer = renderMeshwatchTabPageHtml("viewer");
  assert.match(viewer, /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/meshwatch\/viewer\/" \/>/);
  assert.match(viewer, /class="project-tab" href="\/projects\/meshwatch\/viewer\/" aria-current="page">Viewer<\/a>/);
  assert.match(viewer, /id="viewer-reference"/);

  const mcp = renderMeshwatchTabPageHtml("mcp");
  assert.match(mcp, /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/meshwatch\/mcp\/" \/>/);
  assert.match(mcp, /class="project-tab" href="\/projects\/meshwatch\/mcp\/" aria-current="page">MCP<\/a>/);
  assert.match(mcp, /id="mcp-reference"/);
  assert.match(mcp, /show_open_edges/);
  assert.match(mcp, /inspect_contact_sheet/);
  assert.match(mcp, /diff_assets/);
});

test("renderIronGridPageHtml and privacy tab render overview, screenshots, and privacy policy", () => {
  const overview = renderIronGridPageHtml();
  assert.match(
    overview,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/iron-grid\/" \/>/,
  );
  assert.match(
    overview,
    /<meta property="og:image" content="https:\/\/vilgelm\.com\/assets\/projects\/iron-grid\/battle-arena\.png" \/>/,
  );
  assert.match(overview, /"@type":"VideoGame"/);
  assert.match(overview, /https:\/\/apps\.apple\.com\/app\/iron-grid-tank-arena\/id6853789990/);
  assert.match(overview, /https:\/\/github\.com\/orgs\/sv-orbital\/discussions\/categories\/iron-grid/);
  assert.match(overview, /<h1 class="page-title">Iron Grid: Tank Arena<\/h1>/);
  assert.match(overview, /\/assets\/projects\/iron-grid\/battle-arena\.png/);
  assert.match(overview, /\/assets\/projects\/iron-grid\/lobby-preview\.png/);
  assert.match(overview, /\/assets\/projects\/iron-grid\/tanks-showcase\.png/);
  assert.match(overview, /\/assets\/projects\/iron-grid\/home-screen\.png/);
  assert.match(overview, /Privacy Disclaimer/);
  assert.match(overview, /Iron Grid: Tank Arena collects zero personal data/);
  assert.match(
    overview,
    /class="project-tab" href="\/projects\/iron-grid\/" aria-current="page">Overview<\/a>/,
  );
  assert.match(
    overview,
    /class="project-tab" href="\/projects\/iron-grid\/privacy\/">Privacy Policy<\/a>/,
  );
  assert.match(
    overview,
    /href="\/projects\/iron-grid\/" aria-current="page"><img class="dropdown-icon" src="\/assets\/projects\/iron-grid\/icon\.png" alt="" width="20" height="20" \/>Iron Grid: Tank Arena<\/a>/,
  );

  const privacy = renderIronGridTabPageHtml("privacy");
  assert.match(
    privacy,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/iron-grid\/privacy\/" \/>/,
  );
  assert.match(
    privacy,
    /class="project-tab" href="\/projects\/iron-grid\/privacy\/" aria-current="page">Privacy Policy<\/a>/,
  );
  assert.match(privacy, /https:\/\/github\.com\/orgs\/sv-orbital\/discussions\/categories\/iron-grid/);
  assert.match(privacy, /id="privacy-policy"/);
  assert.match(privacy, /Apple Game Center/);
  assert.match(privacy, /MultipeerConnectivity/);
  assert.match(privacy, /ReplayKit/);
  assert.match(privacy, /sergey@vilgelm\.com/);
});

test("renderIronPulsePageHtml and privacy tab render overview, screenshots, and privacy policy", () => {
  const overview = renderIronPulsePageHtml();
  assert.match(
    overview,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/iron-pulse\/" \/>/,
  );
  assert.match(
    overview,
    /<meta property="og:image" content="https:\/\/vilgelm\.com\/assets\/projects\/iron-pulse\/canyon-boss\.png" \/>/,
  );
  assert.match(overview, /"@type":"VideoGame"/);
  assert.match(overview, /https:\/\/apps\.apple\.com\/app\/iron-pulse-run-gun\/id6855280068/);
  assert.match(overview, /https:\/\/github\.com\/orgs\/sv-orbital\/discussions\/categories\/iron-pulse/);
  assert.match(overview, /<h1 class="page-title">Iron Pulse: Run &amp; Gun<\/h1>/);
  assert.match(overview, /\/assets\/projects\/iron-pulse\/canyon-boss\.png/);
  assert.match(overview, /\/assets\/projects\/iron-pulse\/bunker-3d-boss\.png/);
  assert.match(overview, /\/assets\/projects\/iron-pulse\/waterfall-ascent\.png/);
  assert.match(overview, /\/assets\/projects\/iron-pulse\/jungle-assault\.png/);
  assert.match(overview, /\/assets\/projects\/iron-pulse\/earth-map\.png/);
  assert.match(overview, /Privacy Disclaimer/);
  assert.match(overview, /Iron Pulse: Run &amp; Gun collects zero personal data/);
  assert.match(
    overview,
    /class="project-tab" href="\/projects\/iron-pulse\/" aria-current="page">Overview<\/a>/,
  );
  assert.match(
    overview,
    /class="project-tab" href="\/projects\/iron-pulse\/privacy\/">Privacy Policy<\/a>/,
  );
  assert.match(
    overview,
    /href="\/projects\/iron-pulse\/" aria-current="page"><img class="dropdown-icon" src="\/assets\/projects\/iron-pulse\/icon\.png" alt="" width="20" height="20" \/>Iron Pulse: Run &amp; Gun<\/a>/,
  );

  const privacy = renderIronPulseTabPageHtml("privacy");
  assert.match(
    privacy,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/projects\/iron-pulse\/privacy\/" \/>/,
  );
  assert.match(
    privacy,
    /class="project-tab" href="\/projects\/iron-pulse\/privacy\/" aria-current="page">Privacy Policy<\/a>/,
  );
  assert.match(privacy, /id="privacy-policy"/);
  assert.match(privacy, /Apple Game Center/);
  assert.match(privacy, /MultipeerConnectivity/);
  assert.match(privacy, /ReplayKit/);
  assert.match(privacy, /https:\/\/github\.com\/orgs\/sv-orbital\/discussions\/categories\/iron-pulse/);
  assert.match(privacy, /sergey@vilgelm\.com/);
});

test("renderCvRedirectHtml tracks /cv view and redirects to /SergeyVilgelmCV.pdf", () => {
  const html = renderCvRedirectHtml();
  assert.match(
    html,
    /<link rel="canonical" href="https:\/\/vilgelm\.com\/SergeyVilgelmCV\.pdf" \/>/,
  );
  assert.match(html, /<meta http-equiv="refresh" content="0; url=\/SergeyVilgelmCV\.pdf" \/>/);
  assert.match(html, /https:\/\/view-counter-vilgelm\.svilgelm\.workers\.dev\/api\/view/);
  assert.match(html, /const slug = "\/cv";/);
  assert.match(html, /window\.location\.replace\(target\);/);
  assert.match(html, /href="\/SergeyVilgelmCV\.pdf">SergeyVilgelmCV\.pdf<\/a>/);
});

test("collectTags, getTagPath, and renderTagIndexPageHtml build clickable topic archives", () => {
  assert.equal(getTagPath("100K-Star Rust Space Sim"), "/blog/tag/100k-star-rust-space-sim/");
  const posts = [
    {
      number: 20,
      title: "Space Sim",
      createdAt: "2026-12-16T00:00:00Z",
      bodyHTML: "<p>Intro.</p>",
      labels: { nodes: [{ name: "Rust" }, { name: "100K-Star Rust Space Sim" }] },
    },
    {
      number: 19,
      title: "Allocators",
      createdAt: "2026-12-07T00:00:00Z",
      bodyHTML: "<p>Bench.</p>",
      labels: { nodes: [{ name: "Rust" }] },
    },
  ];
  const tags = collectTags(posts);
  assert.equal(tags[0].name, "Rust");
  assert.equal(tags[0].posts.length, 2);

  const html = renderTagIndexPageHtml(tags[0]);
  assert.match(html, /<link rel="canonical" href="https:\/\/vilgelm\.com\/blog\/tag\/rust\/" \/>/);
  assert.match(html, /<h1 class="page-title">Rust<\/h1>/);
  assert.match(html, /2 articles/);
  assert.match(html, /href="\/blog\/tag\/rust\/" aria-current="page">Rust<\/a>/);
});

test("renderBlogIndexPageHtml lists all posts", () => {
  const html = renderBlogIndexPageHtml([
    {
      number: 20,
      title: "Space Sim",
      url: "https://github.com/SVilgelm/SVilgelm/discussions/20",
      createdAt: "2026-12-16T02:52:00Z",
      bodyHTML: "<p>Intro.</p>",
      bodyText: "Intro.",
    },
  ]);
  assert.match(html, /<h1 class="page-title">Blog<\/h1>/);
  assert.match(html, /href="\/blog\/20-space-sim\/"/);
  assert.match(
    html,
    /<span class="post-views" data-view-count="\/blog\/20-space-sim\/"><\/span>/,
  );
});

test("generateRssFeed creates valid RSS 2.0 XML pointing to vilgelm.com with full article HTML", () => {
  const xml = generateRssFeed([
    {
      number: 42,
      title: "Rust & Go <Notes>",
      url: "https://github.com/SVilgelm/SVilgelm/discussions/42",
      createdAt: "2026-11-29T12:00:00Z",
      bodyHTML: "<p>First <code>paragraph</code>.</p><p>Second.</p>",
      bodyText: "First paragraph.\n\nSecond.",
    },
  ]);

  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<title>Rust &amp; Go &lt;Notes&gt;<\/title>/);
  assert.match(
    xml,
    /<guid isPermaLink="true">https:\/\/vilgelm\.com\/blog\/42-rust-go-notes\/<\/guid>/,
  );
  assert.match(
    xml,
    /<atom:link href="https:\/\/vilgelm\.com\/feed\.xml" rel="self" type="application\/rss\+xml" \/>/,
  );
  assert.match(xml, /First &lt;code&gt;paragraph&lt;\/code&gt;\./);
  assert.match(xml, /Second\./);
  assert.match(xml, /Discuss on GitHub/);
});

test("generateSitemapXml includes core pages and blog post URLs", () => {
  const xml = generateSitemapXml([
    {
      number: 20,
      title: "Space Sim",
      createdAt: "2026-12-16T02:52:00Z",
      updatedAt: "2026-12-16T03:00:00Z",
    },
  ]);
  assert.match(xml, /<loc>https:\/\/vilgelm\.com\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/vilgelm\.com\/blog\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/vilgelm\.com\/blog\/20-space-sim\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-12-16<\/lastmod>/);
});

test("injectBlogSection replaces markers and rejects missing markers", () => {
  const template =
    "before\n        <!-- BLOG:START -->\nold\n        <!-- BLOG:END -->\nafter";
  const output = injectBlogSection(template, "        <div>new</div>");
  assert.match(output, /<div>new<\/div>/);
  assert.doesNotMatch(output, /\bold\b/);

  assert.throws(() => injectBlogSection("<html></html>", "<div>x</div>"));
});

test("renderProjectsHtml renders pinned repositories and handles empty descriptions", () => {
  assert.equal(renderProjectsHtml([]), "");

  const html = renderProjectsHtml([
    {
      name: "roas",
      nameWithOwner: "sv-tools/roas",
      description: "Rust   OpenAPI & <AsyncAPI> CLI",
      url: "https://github.com/sv-tools/roas",
      primaryLanguage: { name: "Rust" },
    },
    {
      name: "drive-tracker",
      nameWithOwner: "sv-garmin/drive-tracker",
      description: null,
      url: "https://github.com/sv-garmin/drive-tracker",
      primaryLanguage: { name: "Monkey C" },
    },
  ]);

  assert.match(html, /Featured Projects/);
  assert.match(html, /sv-tools\/roas/);
  assert.match(html, /Rust OpenAPI &amp; &lt;AsyncAPI&gt; CLI/);
  assert.match(html, /sv-garmin\/drive-tracker/);
  assert.doesNotMatch(html, /drive-tracker[\s\S]*project-card-desc/);
});

test("injectProjectsSection replaces markers and rejects missing markers", () => {
  const template =
    "before\n        <!-- PROJECTS:START -->\nold\n        <!-- PROJECTS:END -->\nafter";
  const output = injectProjectsSection(template, "        <div>projects</div>");
  assert.match(output, /<div>projects<\/div>/);
  assert.doesNotMatch(output, /\bold\b/);

  const emptyOutput = injectProjectsSection(template, "");
  assert.doesNotMatch(emptyOutput, /\bold\b/);

  assert.throws(() => injectProjectsSection("<html></html>", "<div>x</div>"));
});

test("buildSite generates full blog pages, archive, sitemap, RSS, and limits homepage to 3 posts", async () => {
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "svilgelm-site-"));
  try {
    const samplePosts = [1, 2, 3, 4].map((n) => ({
      id: `id-${n}`,
      number: n,
      title: `Article ${n}`,
      url: `https://github.com/SVilgelm/SVilgelm/discussions/${n}`,
      createdAt: `2026-11-0${n}T12:00:00Z`,
      updatedAt: `2026-11-0${n}T12:00:00Z`,
      bodyHTML: `<p>First paragraph of article ${n}.</p><p>Second paragraph ${n}.</p>`,
      bodyText: `First paragraph of article ${n}.\n\nSecond paragraph ${n}.`,
      labels: { nodes: n <= 2 ? [{ name: "Rust" }] : [{ name: "Go" }] },
    }));

    const sampleProjects = [
      {
        name: "roas",
        nameWithOwner: "sv-tools/roas",
        description: "OpenAPI validator in Rust",
        url: "https://github.com/sv-tools/roas",
        primaryLanguage: { name: "Rust" },
      },
    ];

    const summary = await buildSite({
      outDir: tmpOut,
      posts: samplePosts,
      projects: sampleProjects,
    });
    assert.equal(summary.homepagePosts, 3);
    assert.equal(summary.postPages, 4);
    assert.equal(summary.tagPages, 2);
    assert.equal(summary.projectPages, 3);
    assert.equal(summary.feedPosts, 4);
    assert.equal(summary.pinnedProjects, 1);

    const builtIndex = fs.readFileSync(path.join(tmpOut, "index.html"), "utf8");
    assert.match(builtIndex, /Article 1/);
    assert.match(builtIndex, /Article 2/);
    assert.match(builtIndex, /Article 3/);
    assert.doesNotMatch(builtIndex, /Article 4/);
    assert.doesNotMatch(builtIndex, /Second paragraph/);
    assert.match(builtIndex, /href="\/blog\/1-article-1\/"/);
    assert.match(
      builtIndex,
      /<span class="post-views" data-view-count="\/blog\/1-article-1\/"><\/span>/,
    );
    assert.match(
      builtIndex,
      /<span class="post-views" data-view-count="\/blog\/3-article-3\/"><\/span>/,
    );
    assert.match(builtIndex, /Read full article &rarr;/);
    assert.match(
      builtIndex,
      /<footer class="articles-footer">[\s\S]*href="\/blog\/"[\s\S]*>All Articles<\/a>/,
    );
    assert.match(builtIndex, /href="\/projects\/meshwatch\/"/);
    assert.match(builtIndex, /class="dropdown-icon"[\s\S]*src="\/assets\/projects\/meshwatch\/icon\.png"/);
    assert.match(builtIndex, /href="\/projects\/iron-grid\/"/);
    assert.match(builtIndex, /class="dropdown-icon"[\s\S]*src="\/assets\/projects\/iron-grid\/icon\.png"/);
    assert.match(builtIndex, /href="\/projects\/iron-pulse\/"/);
    assert.match(builtIndex, /class="dropdown-icon"[\s\S]*src="\/assets\/projects\/iron-pulse\/icon\.png"/);
    assert.match(builtIndex, /class="nav-sponsor"[\s\S]*href="https:\/\/github\.com\/sponsors\/SVilgelm"/);
    assert.doesNotMatch(builtIndex, /Public Keys/);
    assert.match(builtIndex, /<dt>Keys<\/dt>/);
    assert.match(builtIndex, /href="\/age\.txt"/);
    assert.match(builtIndex, /href="\/iMessage\.txt"/);
    assert.match(builtIndex, /OpenAPI validator in Rust/);
    assert.doesNotMatch(builtIndex, /sv-garmin\/drive-tracker/);

    // Archive page has all 4 articles
    const blogArchive = fs.readFileSync(
      path.join(tmpOut, "blog", "index.html"),
      "utf8",
    );
    assert.match(blogArchive, /Article 1/);
    assert.match(blogArchive, /Article 4/);
    assert.match(
      blogArchive,
      /<span class="post-views" data-view-count="\/blog\/4-article-4\/"><\/span>/,
    );

    // Full post page has full body + canonical URL + Giscus comments
    const post4Html = fs.readFileSync(
      path.join(tmpOut, "blog", "4-article-4", "index.html"),
      "utf8",
    );
    assert.match(post4Html, /Second paragraph 4\./);
    assert.match(post4Html, /s\.dataset\.term = "4"/);

    // Short /blog/4/ redirects to /blog/4-article-4/
    const post4Redirect = fs.readFileSync(
      path.join(tmpOut, "blog", "4", "index.html"),
      "utf8",
    );
    assert.match(post4Redirect, /url=\/blog\/4-article-4\//);

    // Feed and sitemap include all 4 posts on vilgelm.com
    const builtFeed = fs.readFileSync(path.join(tmpOut, "feed.xml"), "utf8");
    assert.match(builtFeed, /https:\/\/vilgelm\.com\/blog\/4-article-4\//);

    const builtSitemap = fs.readFileSync(
      path.join(tmpOut, "sitemap.xml"),
      "utf8",
    );
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/meshwatch\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/meshwatch\/cli\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/meshwatch\/config\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/meshwatch\/viewer\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/meshwatch\/mcp\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/iron-grid\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/iron-grid\/privacy\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/iron-pulse\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/projects\/iron-pulse\/privacy\/<\/loc>/);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/blog\/4-article-4\//);
    assert.match(builtSitemap, /https:\/\/vilgelm\.com\/blog\/tag\/rust\/<\/loc>/);

    // /projects/meshwatch/* tab pages, /meshwatch/ redirect, and screenshot assets
    const meshwatchPage = fs.readFileSync(
      path.join(tmpOut, "projects", "meshwatch", "index.html"),
      "utf8",
    );
    assert.match(meshwatchPage, /<h1 class="page-title">meshwatch<\/h1>/);
    assert.match(meshwatchPage, /pbr-inspector\.png/);
    for (const subtab of ["cli", "config", "viewer", "mcp"]) {
      const tabPath = path.join(tmpOut, "projects", "meshwatch", subtab, "index.html");
      assert.equal(fs.existsSync(tabPath), true);
    }
    const meshwatchRedirect = fs.readFileSync(
      path.join(tmpOut, "meshwatch", "index.html"),
      "utf8",
    );
    assert.match(meshwatchRedirect, /url=\/projects\/meshwatch\//);
    assert.equal(
      fs.existsSync(
        path.join(tmpOut, "assets", "projects", "meshwatch", "pbr-inspector.png"),
      ),
      true,
    );

    // /projects/iron-grid/* pages, /iron-grid/ redirect, and screenshot assets
    const ironGridPage = fs.readFileSync(
      path.join(tmpOut, "projects", "iron-grid", "index.html"),
      "utf8",
    );
    assert.match(ironGridPage, /<h1 class="page-title">Iron Grid: Tank Arena<\/h1>/);
    assert.match(ironGridPage, /battle-arena\.png/);
    assert.match(ironGridPage, /Privacy Disclaimer/);
    const ironGridPrivacy = fs.readFileSync(
      path.join(tmpOut, "projects", "iron-grid", "privacy", "index.html"),
      "utf8",
    );
    assert.match(ironGridPrivacy, /Privacy Policy &amp; Support/);
    const ironGridRedirect = fs.readFileSync(
      path.join(tmpOut, "iron-grid", "index.html"),
      "utf8",
    );
    assert.match(ironGridRedirect, /url=\/projects\/iron-grid\//);
    for (const asset of [
      "icon.png",
      "battle-arena.png",
      "lobby-preview.png",
      "tanks-showcase.png",
      "home-screen.png",
    ]) {
      assert.equal(
        fs.existsSync(
          path.join(tmpOut, "assets", "projects", "iron-grid", asset),
        ),
        true,
      );
    }

    // /projects/iron-pulse/* pages, /iron-pulse/ redirect, and screenshot assets
    const ironPulsePage = fs.readFileSync(
      path.join(tmpOut, "projects", "iron-pulse", "index.html"),
      "utf8",
    );
    assert.match(ironPulsePage, /<h1 class="page-title">Iron Pulse: Run &amp; Gun<\/h1>/);
    assert.match(ironPulsePage, /canyon-boss\.png/);
    assert.match(ironPulsePage, /Privacy Disclaimer/);
    const ironPulsePrivacy = fs.readFileSync(
      path.join(tmpOut, "projects", "iron-pulse", "privacy", "index.html"),
      "utf8",
    );
    assert.match(ironPulsePrivacy, /Privacy Policy &amp; Support/);
    const ironPulseRedirect = fs.readFileSync(
      path.join(tmpOut, "iron-pulse", "index.html"),
      "utf8",
    );
    assert.match(ironPulseRedirect, /url=\/projects\/iron-pulse\//);
    for (const asset of [
      "icon.png",
      "canyon-boss.png",
      "bunker-3d-boss.png",
      "waterfall-ascent.png",
      "jungle-assault.png",
      "earth-map.png",
    ]) {
      assert.equal(
        fs.existsSync(
          path.join(tmpOut, "assets", "projects", "iron-pulse", asset),
        ),
        true,
      );
    }

    const rustTagPage = fs.readFileSync(
      path.join(tmpOut, "blog", "tag", "rust", "index.html"),
      "utf8",
    );
    assert.match(rustTagPage, /Article 1/);
    assert.match(rustTagPage, /Article 2/);
    assert.doesNotMatch(rustTagPage, /Article 3/);

    // /cv tracked redirect page exists alongside static SergeyVilgelmCV.pdf
    const cvPage = fs.readFileSync(path.join(tmpOut, "cv", "index.html"), "utf8");
    assert.match(cvPage, /https:\/\/view-counter-vilgelm\.svilgelm\.workers\.dev\/api\/view/);
    assert.match(cvPage, /const target = "\/SergeyVilgelmCV\.pdf";/);
    assert.equal(fs.existsSync(path.join(tmpOut, "SergeyVilgelmCV.pdf")), true);

    assert.equal(fs.existsSync(path.join(tmpOut, "CNAME")), true);
    assert.equal(fs.existsSync(path.join(tmpOut, ".nojekyll")), true);
    assert.equal(fs.existsSync(path.join(tmpOut, "assets", "favicon.ico")), true);
    assert.equal(fs.existsSync(path.join(tmpOut, "package.json")), false);
    assert.equal(fs.existsSync(path.join(tmpOut, "scripts")), false);
    assert.doesNotMatch(builtIndex, /cdn\.jsdelivr\.net|fonts\.googleapis\.com/);
  } finally {
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }
});

test("buildSite links empty blog fallback to discussions sorted by date_created", async () => {
  const tmpOut = fs.mkdtempSync(path.join(os.tmpdir(), "svilgelm-site-empty-"));
  try {
    await buildSite({ outDir: tmpOut, posts: [], projects: [] });
    const builtIndex = fs.readFileSync(path.join(tmpOut, "index.html"), "utf8");
    assert.match(
      builtIndex,
      /href="https:\/\/github\.com\/SVilgelm\/SVilgelm\/discussions\?discussions_q=is%3Aopen\+sort%3Adate_created"/,
    );
    assert.doesNotMatch(builtIndex, /<div class="projects-block">/);
  } finally {
    fs.rmSync(tmpOut, { recursive: true, force: true });
  }
});
