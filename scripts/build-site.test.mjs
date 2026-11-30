import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  buildSite,
  estimateReadingTimeMinutes,
  extractFirstParagraph,
  formatDisplayDate,
  generateRssFeed,
  injectBlogSection,
  injectProjectsSection,
  renderArticlesHtml,
  renderProjectsHtml,
  sanitizeInlineHtml,
} from "./build-site.mjs";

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

test("sanitizeInlineHtml strips scripts and unsafe link protocols", () => {
  const dirty =
    'Click <a href="javascript:alert(1)">bad</a> and <a href="https://example.com">good</a><script>evil()</script> <span class="x">plain</span>';
  assert.equal(
    sanitizeInlineHtml(dirty),
    'Click bad and <a href="https://example.com">good</a> plain',
  );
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

test("renderArticlesHtml renders reading time, comments, labels, and footer", () => {
  const html = renderArticlesHtml(
    [
      {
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
  assert.match(html, /<li class="article-tag">Rust<\/li>/);
  assert.match(html, /<li class="article-tag">CLI &amp; &lt;Tools&gt;<\/li>/);
  assert.match(html, />All Articles<\/a>/);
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

test("generateRssFeed creates valid RSS 2.0 XML", () => {
  const xml = generateRssFeed([
    {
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
    /<guid isPermaLink="true">https:\/\/github\.com\/SVilgelm\/SVilgelm\/discussions\/42<\/guid>/,
  );
  assert.match(
    xml,
    /<atom:link href="https:\/\/vilgelm\.com\/feed\.xml" rel="self" type="application\/rss\+xml" \/>/,
  );
  assert.match(xml, /First &lt;code&gt;paragraph&lt;\/code&gt;\./);
  assert.doesNotMatch(xml, /Second\./);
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

test("buildSite limits homepage to 3 posts, includes all in feed.xml, and copies only static assets", async () => {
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
    assert.equal(summary.feedPosts, 4);
    assert.equal(summary.pinnedProjects, 1);

    const builtIndex = fs.readFileSync(path.join(tmpOut, "index.html"), "utf8");
    assert.match(builtIndex, /Article 1/);
    assert.match(builtIndex, /Article 2/);
    assert.match(builtIndex, /Article 3/);
    assert.doesNotMatch(builtIndex, /Article 4/);
    assert.doesNotMatch(builtIndex, /Second paragraph/);
    assert.match(builtIndex, /Read full article &rarr;/);
    assert.match(
      builtIndex,
      /<footer class="articles-footer">[\s\S]*href="https:\/\/github\.com\/SVilgelm\/SVilgelm\/discussions\?discussions_q=is%3Aopen\+sort%3Adate_created"[\s\S]*>All Articles<\/a>/,
    );
    assert.match(builtIndex, /OpenAPI validator in Rust/);
    assert.doesNotMatch(builtIndex, /sv-garmin\/drive-tracker/);

    const builtFeed = fs.readFileSync(path.join(tmpOut, "feed.xml"), "utf8");
    assert.match(builtFeed, /Article 4/);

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
