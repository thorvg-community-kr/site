const GITHUB_HANDLE_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,37}[a-z0-9])?$/i;
const IGNORED_HANDLES = new Set(['github-id']);

/**
 * @param {unknown} value
 * @returns {string | null}
 */
export function normalizeGithubHandle(value) {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().replace(/^@+/, '');
  if (!cleaned || IGNORED_HANDLES.has(cleaned.toLowerCase())) return null;
  if (!GITHUB_HANDLE_PATTERN.test(cleaned)) return null;
  return cleaned;
}

/**
 * @param {{
 *   wikiAuthors?: Array<string | null | undefined>;
 *   blogAuthors?: Array<string | null | undefined>;
 *   discussionAuthors?: Array<string | null | undefined>;
 *   siteIssueAssignees?: Array<string | null | undefined>;
 * }} [sources]
 * @returns {string[]}
 */
export function collectCommunityContributors({
  wikiAuthors = [],
  blogAuthors = [],
  discussionAuthors = [],
  siteIssueAssignees = [],
} = {}) {
  /** @type {Set<string>} */
  const seen = new Set();
  /** @type {string[]} */
  const contributors = [];

  /** @param {Array<string | null | undefined>} list */
  const append = (list) => {
    for (const raw of list) {
      const handle = normalizeGithubHandle(raw);
      if (!handle) continue;
      const key = handle.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      contributors.push(handle);
    }
  };

  append(wikiAuthors);
  append(blogAuthors);
  append(discussionAuthors);
  append(siteIssueAssignees);

  return contributors;
}
