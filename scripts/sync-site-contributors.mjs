import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { normalizeGithubHandle } from '../src/lib/contributors.js';

const output = new URL('../src/data/site-contributors.json', import.meta.url);
const repository = process.env.GITHUB_REPOSITORY || 'thorvg-community-kr/site';

const nextPage = (link) =>
  link?.split(',').map((part) => part.trim()).find((part) => part.endsWith('rel="next"'))
    ?.match(/^<([^>]+)>/)?.[1] ?? null;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const dedupeSorted = (values) => {
  const seen = new Map();
  for (const raw of values) {
    const handle = normalizeGithubHandle(raw);
    if (!handle) continue;
    const key = handle.toLowerCase();
    if (!seen.has(key)) seen.set(key, handle);
  }
  return [...seen.values()].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' }));
};

export function extractSiteIssueAssignees(issues = []) {
  return dedupeSorted(
    issues
      .filter((issue) => !issue?.pull_request)
      .flatMap((issue) => (issue?.assignees ?? []).map((assignee) => assignee?.login))
  );
}

export function extractDiscussionAuthors(discussions = []) {
  return dedupeSorted(discussions.map((discussion) => discussion?.author?.login));
}

async function fetchJsonWithRetry(url, options) {
  let response;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    response = await fetch(url, options);
    if (response.ok) return response;
    const retryable = response.status === 429 || response.status >= 500;
    if (retryable && attempt < 2) {
      await sleep(3000 * (attempt + 1));
      continue;
    }
    throw new Error(`GitHub request failed (${response.status} ${response.statusText}) for ${url}`);
  }
  return response;
}

async function fetchAllSiteIssues(repo, token) {
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'thorvg-community-kr-site',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const issues = [];
  let url = `https://api.github.com/repos/${repo}/issues?state=all&per_page=100`;

  while (url) {
    const response = await fetchJsonWithRetry(url, { method: 'GET', headers });
    issues.push(...await response.json());
    url = nextPage(response.headers.get('link'));
  }

  return issues;
}

async function fetchAllSiteDiscussions(repo, token) {
  if (!token) return null;
  const [owner, name] = repo.split('/');
  if (!owner || !name) throw new Error('GITHUB_REPOSITORY must use owner/repository format.');

  const query = `
    query SiteDiscussionAuthors($owner: String!, $name: String!, $after: String) {
      repository(owner: $owner, name: $name) {
        discussions(first: 100, after: $after, orderBy: { field: CREATED_AT, direction: DESC }) {
          pageInfo { hasNextPage endCursor }
          nodes {
            author { login }
          }
        }
      }
    }
  `;
  const discussions = [];
  let after = null;

  do {
    const response = await fetchJsonWithRetry('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${token}`,
        'content-type': 'application/json',
        'user-agent': 'thorvg-community-kr-site',
      },
      body: JSON.stringify({ query, variables: { owner, name, after } }),
    });
    const payload = await response.json();
    if (payload.errors?.length) {
      throw new Error(payload.errors.map(({ message }) => message).join('; '));
    }
    const connection = payload.data?.repository?.discussions;
    if (!connection) throw new Error(`GitHub repository ${repo} discussions were not found.`);

    discussions.push(...(connection.nodes ?? []));
    after = connection.pageInfo?.hasNextPage ? connection.pageInfo.endCursor : null;
  } while (after);

  return discussions;
}

async function readExistingSnapshot() {
  try {
    const parsed = JSON.parse(await readFile(output, 'utf8'));
    if (Array.isArray(parsed.issueAssignees) && Array.isArray(parsed.discussionAuthors)) {
      return parsed;
    }
  } catch {}
  return null;
}

export async function syncSiteContributors({
  repo = repository,
  token = process.env.GITHUB_TOKEN,
} = {}) {
  const existing = await readExistingSnapshot();

  try {
    const issues = await fetchAllSiteIssues(repo, token);
    const issueAssignees = extractSiteIssueAssignees(issues);

    let discussionAuthors = existing?.discussionAuthors ?? [];
    if (token) {
      const discussions = await fetchAllSiteDiscussions(repo, token);
      if (discussions) discussionAuthors = extractDiscussionAuthors(discussions);
    }

    const snapshot = {
      generatedAt: new Date().toISOString(),
      repository: repo,
      issueAssignees,
      discussionAuthors,
    };
    await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`);
    console.log(
      `Synced ${issueAssignees.length} site issue assignee(s) and ${discussionAuthors.length} discussion author(s) from ${repo}.`
    );
  } catch (error) {
    if (existing) {
      console.warn(
        `${error instanceof Error ? error.message : error}\nKeeping the existing src/data/site-contributors.json snapshot.`
      );
    } else {
      throw error;
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  syncSiteContributors().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
