import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildWikiGraph,
  buildWikiTree,
  extractWikiLinks,
  flattenWikiOrder,
  getWikiBreadcrumbs,
  getWikiNeighbors,
} from '../src/lib/wiki.js';

const readPage = (path) => readFile(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const baseSegment = (process.env.BASE_PATH || '/').replace(/^\/+|\/+$/g, '');
const baseUrl = baseSegment ? `/${baseSegment}/` : '/';
const sitePath = (relative) => baseUrl + relative.replace(/^\/+/, '');

test('wiki tree and graph helpers order sections, parse cross-links, and compute backlinks', () => {
  const sample = [
    {
      id: 'b',
      wikiSlug: 'cpu-engine/shape',
      title: 'Shape',
      section: 'cpu-engine',
      group: '렌더링 요소',
      order: 30,
      summary: '',
      tags: [],
      github: 'Nor-s',
      date: new Date('2026-09-05'),
      body: 'See wiki/engine/overview for context.',
    },
    {
      id: 'a',
      wikiSlug: 'engine/overview',
      title: 'Engine Overview',
      section: 'engine',
      order: 10,
      summary: '',
      tags: [],
      github: 'Nor-s',
      date: new Date('2026-09-05'),
      body: 'Links to wiki/cpu-engine/pipeline/update-prepare#sec.',
    },
    {
      id: 'c',
      wikiSlug: 'cpu-engine/pipeline/update-prepare',
      title: 'Update / Prepare',
      section: 'cpu-engine',
      group: '파이프라인',
      order: 20,
      summary: '',
      tags: [],
      github: 'Nor-s',
      date: new Date('2026-09-13'),
      body: 'References wiki/cpu-engine/shape/ and wiki/cpu-engine/pipeline/update-prepare.',
    },
  ];

  const tree = buildWikiTree(sample);
  assert.deepEqual(tree.map((s) => s.key), ['engine', 'cpu-engine']);
  assert.deepEqual(tree[1].groups.map((g) => g.name), ['파이프라인', '렌더링 요소']);

  const flat = flattenWikiOrder(tree);
  assert.deepEqual(flat.map((d) => d.wikiSlug), [
    'engine/overview',
    'cpu-engine/pipeline/update-prepare',
    'cpu-engine/shape',
  ]);
  assert.equal(getWikiNeighbors(flat, 'engine/overview').prev, null);
  assert.equal(getWikiNeighbors(flat, 'engine/overview').next?.wikiSlug, 'cpu-engine/pipeline/update-prepare');
  assert.equal(getWikiNeighbors(flat, 'cpu-engine/shape').prev?.wikiSlug, 'cpu-engine/pipeline/update-prepare');
  assert.equal(getWikiNeighbors(flat, 'cpu-engine/shape').next, null);
  assert.deepEqual(getWikiBreadcrumbs(sample[2]), ['Wiki', 'CPU 엔진', '파이프라인']);

  const slugs = new Set(sample.map((d) => d.wikiSlug));
  assert.deepEqual(
    extractWikiLinks(sample[2].body, slugs, sample[2].wikiSlug),
    ['cpu-engine/shape'],
  );

  const graph = buildWikiGraph(sample);
  assert.equal(graph.nodes.length, 3);
  assert.deepEqual(
    graph.backlinks['cpu-engine/shape'].map((ref) => ref.slug),
    ['cpu-engine/pipeline/update-prepare'],
  );
  assert.deepEqual(
    graph.outgoing['engine/overview'].map((ref) => ref.slug),
    ['cpu-engine/pipeline/update-prepare'],
  );
});

test('wiki index renders Obsidian/Quartz MOC with all 20 Nor-s docs and Explorer without Graph View, cards, or em-dashes', async () => {
  const html = await readPage('wiki/index.html');
  const entries = html.match(/<li\b[^>]*data-wiki-entry\b/g) ?? [];

  assert.equal(entries.length, 20, 'wiki index must render all 20 technical docs');
  assert.match(html, /class="wiki-quartz"/);
  assert.match(html, /class="wiki-sidebar wiki-explorer"/);
  assert.match(html, /data-astro-transition-persist="wiki-explorer"/);
  assert.doesNotMatch(html, /data-wiki-graph|Graph View/);
  assert.match(html, /<h1\b[^>]*class="sr-only"[^>]*>ThorVG 기술 위키<\/h1>/);
  assert.match(html, /id="wiki-search"/);
  assert.match(html, /data-wiki-sidebar-search/);

  for (const section of ['엔진 아키텍처', 'CPU 엔진', '이슈 분석 사례', '개발 가이드 &amp; 참고']) {
    assert.ok(html.includes(section), `wiki index must include section ${section}`);
  }
  for (const subgroup of ['파이프라인', '렌더링 요소', '영역 및 합성']) {
    assert.ok(html.includes(subgroup), `wiki index must include subgroup ${subgroup}`);
  }

  assert.doesNotMatch(html, /wiki-card-grid|wiki-doc-card|wiki-start-callout/);
  assert.doesNotMatch(html, /\[Core2026\]/);
  assert.doesNotMatch(html, /Mentoring DashBoard|CoreProgressDashboard|ThorVG 기여 대시보드/);
  assert.doesNotMatch(html, /—/);
});

test('wiki article pages render Quartz 3-column shell with Explorer, TOC, Backlinks, and inline pager without Graph View', async () => {
  const html = await readPage('wiki/cpu-engine/pipeline/draw-raster/index.html');

  assert.match(html, /class="wiki-quartz wiki-quartz--article"/);
  assert.match(html, /class="wiki-breadcrumb"/);
  assert.match(html, /CPU 엔진/);
  assert.match(html, /파이프라인/);
  assert.match(html, /<h1\b[^>]*>Draw \/ Raster<\/h1>/);
  assert.match(html, /class="wiki-sidebar wiki-explorer"/);
  assert.match(html, /data-astro-transition-persist="wiki-explorer"/);
  assert.doesNotMatch(html, /data-wiki-graph|Graph View/);
  assert.match(html, /data-article-toc/);
  assert.match(html, /class="wiki-backlinks"/);
  assert.match(html, /class="wiki-pager"/);
  assert.match(html, /이전 문서/);
  assert.match(html, /다음 문서/);
  assert.doesNotMatch(html, /\[Core2026\]/);
  assert.doesNotMatch(html, /blog\/mentoring\//);
});

test('archive page unifies OSSCA 2026 in schedule, contributions, assignments, and Core mentoring order', async () => {
  const archiveHome = await readPage('archive/index.html');

  assert.match(archiveHome, /<h1\b[^>]*>OSSCA 2026<\/h1>/);
  const scheduleIdx = archiveHome.indexOf('id="schedule"');
  const contributionsIdx = archiveHome.indexOf('id="contributions"');
  const assignmentsIdx = archiveHome.indexOf('id="assignments"');
  const coreIdx = archiveHome.indexOf('id="core-mentoring"');
  assert.ok(
    scheduleIdx > -1 && contributionsIdx > -1 && assignmentsIdx > -1 && coreIdx > -1,
    'all four sections must exist'
  );
  assert.ok(
    scheduleIdx < contributionsIdx && contributionsIdx < assignmentsIdx && assignmentsIdx < coreIdx,
    'sections must be ordered schedule -> contributions -> assignments -> Core mentoring'
  );
  assert.match(
    archiveHome,
    /href="#schedule"[\s\S]*?href="#contributions"[\s\S]*?href="#assignments"[\s\S]*?href="#core-mentoring"/
  );
  assert.match(archiveHome, /aria-current="page"[^>]*>Archive<\/a>/);
  assert.match(archiveHome, /ThorVG 기여 대시보드/);
  assert.match(archiveHome, /Core 운영 방침 및 일정/);
  assert.match(archiveHome, /이슈 추천/);
  assert.doesNotMatch(archiveHome, /archive-card|archive-banner|blog-write-link/);
  assert.doesNotMatch(archiveHome, /프로그램 기간 동안 진행했던 과제/);
  const archiveSource = await readFile(new URL('../src/pages/archive/index.astro', import.meta.url), 'utf8');
  assert.doesNotMatch(archiveSource, /—/);
});

test('contribution dashboard stays scoped to Archive rather than Home or Wiki', async () => {
  const [home, wiki] = await Promise.all([
    readPage('index.html'),
    readPage('wiki/index.html'),
  ]);
  assert.doesNotMatch(home, /data-dashboard-scope|class="core-board/);
  assert.doesNotMatch(wiki, /data-dashboard-scope|class="core-board/);
});

test('legacy mentoring, assignments, schedule, and split archive URLs redirect cleanly', async () => {
  const checks = [
    ['assignments/index.html', sitePath('archive/#assignments')],
    ['schedule/index.html', sitePath('archive/#schedule')],
    ['archive/assignments/index.html', sitePath('archive/#assignments')],
    ['archive/schedule/index.html', sitePath('archive/#schedule')],
    ['archive/core-mentoring/index.html', sitePath('archive/#core-mentoring')],
    ['blog/mentoring/01-dashboard/index.html', sitePath('archive/#core-mentoring')],
    ['blog/mentoring/07-1-engine-overview/index.html', sitePath('wiki/engine/overview/')],
    ['blog/mentoring/cpuengine/matte/index.html', sitePath('wiki/cpu-engine/mask/#pixel-pipeline')],
  ];

  for (const [legacyPage, destination] of checks) {
    const html = await readPage(legacyPage);
    assert.ok(html.includes(destination), `${legacyPage} must redirect to ${destination}`);
  }
});

test('all wiki pages resolve every local image and PDF asset in dist', async () => {
  const distDir = fileURLToPath(new URL('../dist', import.meta.url));
  const collectHtml = async (dir) => {
    const entries = await readdir(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) files.push(...await collectHtml(full));
      else if (entry.name.endsWith('.html')) files.push(full);
    }
    return files;
  };

  const wikiHtmlFiles = await collectHtml(path.join(distDir, 'wiki'));
  assert.ok(wikiHtmlFiles.length >= 21, 'expected wiki index + 20 article pages');

  const broken = [];
  for (const file of wikiHtmlFiles) {
    const html = await readFile(file, 'utf8');
    const urls = [
      ...[...html.matchAll(/<(?:img|source|video|lottie-player)\b[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/\bdata-pdf-url="([^"]+)"/g)].map((m) => m[1]),
    ];
    for (const rawUrl of urls) {
      if (/^https?:|^data:/i.test(rawUrl)) continue;
      const clean = rawUrl.split(/[?#]/)[0];
      const rel = clean.startsWith(baseUrl)
        ? clean.slice(baseUrl.length)
        : clean.replace(/^\/+/, '');
      const target = path.join(distDir, rel);
      try {
        await access(target);
      } catch {
        broken.push(`${path.relative(distDir, file)} -> ${rawUrl}`);
      }
    }
  }

  assert.deepEqual(broken, [], `broken local wiki media links:\n${broken.join('\n')}`);
});
