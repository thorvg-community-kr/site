import { readFile, writeFile } from 'node:fs/promises';

const output = new URL('../src/data/core-contributions.json', import.meta.url);
const organization = 'thorvg';
const contributionSince = '2026-06-01';
const repositoriesEndpoint = `https://api.github.com/orgs/${organization}/repos?type=all&per_page=100`;
const coreMembers = [
  'alpakaDurumi',
  'J-unStiN',
  'jeongsunyong',
  'DaengDo',
  'Saususge',
  'tcpark11',
];
// Archive dashboard audience. Keep this list explicit: assignment authors are not
// inferred from content files, and the Core members above are already included.
const assignmentAuthors = [
  'alpakaDurumi',
  'J-unStiN',
  'jeongsunyong',
  'DaengDo',
  'Saususge',
  'tcpark11',
  'autlyr21',
  'chae-dahee',
  'hd1534',
  'hwiskim',
  'inmare',
  'jinlee0310',
  'juyonLee00',
  'KimSH39',
  'mnchnk',
  'mungjin01',
  'nowgnuesLeee',
  'numkite',
  'seobinpark',
  'taejun0',
  'YoungB0',
  'zurdhva',
];

const nextPage = (link) =>
  link?.split(',').map((part) => part.trim()).find((part) => part.endsWith('rel="next"'))
    ?.match(/^<([^>]+)>/)?.[1] ?? null;

const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'thorvg-community-kr-site',
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
};

const memberNames = assignmentAuthors;
const searchDelayMs = token ? 2100 : 6200;
const maxRetries = 3;
const maxWaitMs = 65_000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

class GitHubRequestError extends Error {
  constructor(response, detail) {
    super(`GitHub contribution sync failed: ${response.status} ${response.statusText} (${response.url})`);
    this.status = response.status;
    this.detail = detail;
  }
}

const retryDelayMs = (response, attempt) => {
  const retryAfter = Number(response.headers.get('retry-after'));
  if (Number.isFinite(retryAfter) && retryAfter > 0) {
    return Math.min(retryAfter * 1000 + 500, maxWaitMs);
  }
  const remaining = response.headers.get('x-ratelimit-remaining');
  const resetSeconds = Number(response.headers.get('x-ratelimit-reset'));
  if (remaining === '0' && Number.isFinite(resetSeconds) && resetSeconds > 0) {
    const untilReset = resetSeconds * 1000 - Date.now() + 1000;
    if (untilReset > 0) return Math.min(untilReset, maxWaitMs);
  }
  return Math.min(5000 * 2 ** attempt, maxWaitMs);
};

const getPage = async (url) => {
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    const response = await fetch(url, { method: 'GET', headers });
    if (response.ok) {
      return { data: await response.json(), next: nextPage(response.headers.get('link')) };
    }

    const detail = await response.text();
    const retryable = response.status === 429
      || response.status >= 500
      || (response.status === 403 && /rate limit/i.test(detail));
    if (retryable && attempt < maxRetries) {
      const waitMs = retryDelayMs(response, attempt);
      console.warn(`GitHub API ${response.status} on ${url}; retrying in ${Math.ceil(waitMs / 1000)}s...`);
      await sleep(waitMs);
      continue;
    }

    throw new GitHubRequestError(response, detail);
  }
};

const fetchAll = async (url, selectItems = (data) => data, delayMs = 0) => {
  const items = [];
  let pageIndex = 0;

  while (url) {
    if (delayMs > 0 && pageIndex > 0) await sleep(delayMs);
    const page = await getPage(url);
    items.push(...selectItems(page.data));
    url = page.next;
    pageIndex += 1;
  }

  return items;
};

const repositoryName = (item) =>
  item.repository_url.replace('https://api.github.com/repos/', '');

const toActivity = (member, item) => {
  const authored = item.user.login.toLowerCase() === member.toLowerCase();
  const pullRequest = Boolean(item.pull_request);

  // The dashboard tracks authored PRs, while issue participation also includes
  // assignments, mentions, and comments returned by GitHub's `involves:` search.
  if (pullRequest && !authored) return null;

  const state = pullRequest
    ? item.state === 'open'
      ? 'open'
      : item.pull_request.merged_at
        ? 'merged'
        : 'closed'
    : item.state;

  return {
    number: item.number,
    title: item.title,
    url: item.html_url,
    repo: repositoryName(item),
    kind: pullRequest ? 'pullRequest' : 'issue',
    state,
    authored,
    createdAt: item.created_at,
    updatedAt: item.updated_at,
  };
};

const hasExistingSnapshot = async () => {
  try {
    const existing = JSON.parse(await readFile(output, 'utf8'));
    return Array.isArray(existing.members) && Array.isArray(existing.repositories);
  } catch {
    return false;
  }
};

try {
  const repositories = (await fetchAll(repositoriesEndpoint))
    .filter((repository) => !repository.fork && !repository.private)
    .map((repository) => repository.full_name)
    .sort((a, b) => a.localeCompare(b));
  const repositorySet = new Set(repositories);

  const members = [];
  for (let index = 0; index < memberNames.length; index += 1) {
    const name = memberNames[index];
    if (index > 0) await sleep(searchDelayMs);

    const query = new URL('https://api.github.com/search/issues');
    query.searchParams.set('q', `org:${organization} involves:${name} updated:>=${contributionSince}`);
    query.searchParams.set('sort', 'updated');
    query.searchParams.set('order', 'desc');
    query.searchParams.set('per_page', '100');

    let searchItems = [];
    try {
      searchItems = await fetchAll(query.href, (data) => data.items, searchDelayMs);
    } catch (error) {
      const userCannotBeSearched = error instanceof GitHubRequestError &&
        error.status === 422 && error.detail.includes('listed users cannot be searched');
      if (!userCannotBeSearched) throw error;
      console.warn(`GitHub Search cannot query ${name}; keeping the assignment author with 0 activities.`);
    }

    const activities = searchItems
      .map((item) => toActivity(name, item))
      .filter((item) => item && repositorySet.has(item.repo))
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

    members.push({
      name,
      profile: `https://github.com/${name}`,
      activities,
    });
  }

  await writeFile(output, `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    organization,
    contributionSince,
    repositories,
    coreMembers,
    assignmentAuthors,
    members,
  }, null, 2)}\n`);

  console.log(`Synced ${members.reduce((total, member) => total + member.activities.length, 0)} activities for ${members.length} assignment authors across ${repositories.length} ThorVG repositories.`);
} catch (error) {
  if (await hasExistingSnapshot()) {
    console.warn(`${error instanceof Error ? error.message : error}\nKeeping the existing src/data/core-contributions.json snapshot.`);
  } else {
    throw error;
  }
}
