export type WikiSectionKey = 'engine' | 'cpu-engine' | 'case-studies' | 'guides';

export interface WikiSectionMeta {
  key: WikiSectionKey;
  label: string;
  enLabel: string;
  description: string;
}

export interface WikiDocItem {
  id: string;
  wikiSlug: string;
  title: string;
  section: WikiSectionKey;
  group?: string;
  order: number;
  summary: string;
  tags: string[];
  github: string;
  date: Date;
  body?: string;
}

export interface WikiGroupNode {
  name: string;
  items: WikiDocItem[];
}

export interface WikiSectionNode extends WikiSectionMeta {
  items: WikiDocItem[];
  direct: WikiDocItem[];
  groups: WikiGroupNode[];
}

export interface WikiGraphNode {
  slug: string;
  title: string;
  section: WikiSectionKey;
  group: string;
}

export interface WikiGraphEdge {
  source: string;
  target: string;
  kind: 'reference' | 'sibling';
}

export interface WikiLinkRef {
  slug: string;
  title: string;
  section: WikiSectionKey;
}

export interface WikiGraphData {
  nodes: WikiGraphNode[];
  edges: WikiGraphEdge[];
  outgoing: Record<string, WikiLinkRef[]>;
  backlinks: Record<string, WikiLinkRef[]>;
}

export const WIKI_SECTIONS: WikiSectionMeta[];
export const WIKI_SECTION_MAP: Map<WikiSectionKey, WikiSectionMeta>;

export function buildWikiTree(docs?: WikiDocItem[]): WikiSectionNode[];
export function flattenWikiOrder(tree?: WikiSectionNode[]): WikiDocItem[];
export function getWikiNeighbors(
  flatDocs: WikiDocItem[],
  currentSlug: string
): { prev: WikiDocItem | null; next: WikiDocItem | null };
export function getWikiBreadcrumbs(doc: Pick<WikiDocItem, 'section' | 'group'>): string[];
export function extractWikiLinks(
  body?: string,
  knownSlugs?: Set<string>,
  selfSlug?: string
): string[];
export function buildWikiGraph(docs?: WikiDocItem[]): WikiGraphData;
