export const WIKI_SECTIONS = [
  {
    key: 'engine',
    label: 'Engine Overview',
    enLabel: 'Engine Overview',
    description: 'Paint 트리, RenderMethod 계약, 리테인드 렌더링 구조',
  },
  {
    key: 'cpu-engine',
    label: 'CPU 엔진',
    enLabel: 'CPU Engine',
    description: '파이프라인 및 렌더링 요소 구현',
  },
  {
    key: 'case-studies',
    label: '이슈 분석 사례',
    enLabel: 'Case Studies',
    description: 'Loader, Gradient AA, SIMD 최적화 분석 기록',
  },
  {
    key: 'guides',
    label: '개발 가이드 & 참고',
    enLabel: 'Guides & References',
    description: 'C++ 구조, 검증 도구, 테스트, 오픈소스 레퍼런스',
  },
];

export const WIKI_SECTION_MAP = new Map(WIKI_SECTIONS.map((section) => [section.key, section]));

const compareWikiDocs = (a, b) => (
  a.order - b.order
  || a.title.localeCompare(b.title, 'ko-KR', { numeric: true, sensitivity: 'base' })
);

export function buildWikiTree(docs = []) {
  return WIKI_SECTIONS.map((section) => {
    const items = docs
      .filter((doc) => doc.section === section.key)
      .sort(compareWikiDocs);

    const direct = [];
    const groupMap = new Map();

    for (const item of items) {
      if (!item.group) {
        direct.push(item);
        continue;
      }
      if (!groupMap.has(item.group)) {
        groupMap.set(item.group, { name: item.group, items: [] });
      }
      groupMap.get(item.group).items.push(item);
    }

    const groups = [...groupMap.values()].sort((a, b) => compareWikiDocs(a.items[0], b.items[0]));

    return {
      ...section,
      items,
      direct,
      groups,
    };
  }).filter((section) => section.items.length > 0);
}

export function flattenWikiOrder(tree = []) {
  const ordered = [];
  for (const section of tree) {
    ordered.push(...section.direct);
    for (const group of section.groups) {
      ordered.push(...group.items);
    }
  }
  return ordered;
}

export function getWikiNeighbors(flatDocs = [], currentSlug = '') {
  const index = flatDocs.findIndex((doc) => doc.wikiSlug === currentSlug);
  if (index < 0) return { prev: null, next: null };
  return {
    prev: index > 0 ? flatDocs[index - 1] : null,
    next: index + 1 < flatDocs.length ? flatDocs[index + 1] : null,
  };
}

export function getWikiBreadcrumbs(doc) {
  const section = WIKI_SECTION_MAP.get(doc.section);
  return [
    'Wiki',
    ...(section ? [section.label] : []),
    ...(doc.group ? [doc.group] : []),
  ];
}

/**
 * Extracts internal wiki cross-links (e.g. `wiki/cpu-engine/pipeline/draw-raster`)
 * from an MDX/Markdown document body and filters them against known wiki slugs.
 */
export function extractWikiLinks(body = '', knownSlugs = new Set(), selfSlug = '') {
  const targets = new Set();
  const pattern = /wiki\/([a-z0-9][a-z0-9/-]*)/gi;
  for (const match of String(body).matchAll(pattern)) {
    const normalized = match[1].replace(/\/+$/, '').toLowerCase();
    if (!normalized || normalized === selfSlug) continue;
    if (knownSlugs.has(normalized)) {
      targets.add(normalized);
    }
  }
  return [...targets];
}

/**
 * Builds an Obsidian/Quartz-style bidirectional link graph across all wiki notes.
 * Explicit internal references produce `reference` edges (and drive Backlinks);
 * sequential notes inside the same group/section get lightweight `sibling` edges
 * so every note sits in a meaningful local neighborhood.
 */
export function buildWikiGraph(docs = []) {
  const ordered = flattenWikiOrder(buildWikiTree(docs));
  const bySlug = new Map(ordered.map((doc) => [doc.wikiSlug, doc]));
  const knownSlugs = new Set(bySlug.keys());

  const nodes = ordered.map((doc) => ({
    slug: doc.wikiSlug,
    title: doc.title,
    section: doc.section,
    group: doc.group || '',
  }));

  const edgeMap = new Map();
  const outgoing = Object.fromEntries(ordered.map((doc) => [doc.wikiSlug, []]));
  const backlinks = Object.fromEntries(ordered.map((doc) => [doc.wikiSlug, []]));

  const addEdge = (source, target, kind) => {
    if (source === target) return;
    const key = source < target ? `${source}::${target}` : `${target}::${source}`;
    const existing = edgeMap.get(key);
    if (existing) {
      if (kind === 'reference') existing.kind = 'reference';
      return;
    }
    edgeMap.set(key, { source, target, kind });
  };

  for (const doc of ordered) {
    const refs = extractWikiLinks(doc.body ?? '', knownSlugs, doc.wikiSlug);
    for (const targetSlug of refs) {
      const targetDoc = bySlug.get(targetSlug);
      if (!targetDoc) continue;
      outgoing[doc.wikiSlug].push({
        slug: targetDoc.wikiSlug,
        title: targetDoc.title,
        section: targetDoc.section,
      });
      backlinks[targetSlug].push({
        slug: doc.wikiSlug,
        title: doc.title,
        section: doc.section,
      });
      addEdge(doc.wikiSlug, targetSlug, 'reference');
    }
  }

  // Add subtle structural edges within each section/group chain so standalone guides remain connected.
  const buckets = new Map();
  for (const doc of ordered) {
    const bucketKey = `${doc.section}::${doc.group || ''}`;
    if (!buckets.has(bucketKey)) buckets.set(bucketKey, []);
    buckets.get(bucketKey).push(doc);
  }
  for (const items of buckets.values()) {
    for (let i = 1; i < items.length; i += 1) {
      addEdge(items[i - 1].wikiSlug, items[i].wikiSlug, 'sibling');
    }
  }

  // Connect the Engine Overview root to each top-level section's lead document for global cohesion.
  if (bySlug.has('engine/overview')) {
    for (const section of WIKI_SECTIONS) {
      if (section.key === 'engine') continue;
      const lead = ordered.find((doc) => doc.section === section.key);
      if (lead) addEdge('engine/overview', lead.wikiSlug, 'sibling');
    }
  }

  return {
    nodes,
    edges: [...edgeMap.values()],
    outgoing,
    backlinks,
  };
}
