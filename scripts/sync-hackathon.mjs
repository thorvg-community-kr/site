import { readFile, writeFile } from 'node:fs/promises';

const output = new URL('../src/data/live-hackathon.json', import.meta.url);
const repository = process.env.GITHUB_REPOSITORY || 'thorvg-community-kr/site';

const nextPage = (link) =>
  link?.split(',').map((part) => part.trim()).find((part) => part.endsWith('rel="next"'))
    ?.match(/^<([^>]+)>/)?.[1] ?? null;

const headers = {
  Accept: 'application/vnd.github+json',
  'X-GitHub-Api-Version': '2022-11-28',
  'User-Agent': 'thorvg-community-kr-site',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchAll(url) {
  const items = [];

  while (url) {
    let response;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      response = await fetch(url, { method: 'GET', headers });
      if (response.ok) break;
      const retryable = response.status === 429 || response.status >= 500;
      if (retryable && attempt < 2) {
        await sleep(3000 * (attempt + 1));
        continue;
      }
      throw new Error(`GitHub hackathon sync failed: ${response.status} ${response.statusText}`);
    }
    items.push(...await response.json());
    url = nextPage(response.headers.get('link'));
  }

  return items;
}

const hasExistingSnapshot = async () => {
  try {
    const existing = JSON.parse(await readFile(output, 'utf8'));
    return Array.isArray(existing.issues);
  } catch {
    return false;
  }
};

try {
  const raw = (await Promise.all(['Hackathon', 'Gamejam'].map((label) => fetchAll(
    `https://api.github.com/repos/${repository}/issues?labels=${label}&state=all&per_page=100`
  )))).flat();
  const uniqueIssues = new Map(raw.map((issue) => [issue.number, issue]));
  const issues = [...uniqueIssues.values()]
    .filter((issue) => !issue.pull_request)
    .map((issue) => ({
      number: String(issue.number),
      title: issue.title,
      body: issue.body ?? '',
      state: issue.state,
      createdAt: issue.created_at,
      labels: issue.labels.map((label) => (typeof label === 'string' ? label : label.name)).filter(Boolean),
      assignees: (issue.assignees ?? []).map((assignee) => assignee.login).filter(Boolean),
      url: issue.html_url,
    }));

  await writeFile(output, `${JSON.stringify({ generatedAt: new Date().toISOString(), repository, issues }, null, 2)}\n`);
  console.log(`Synced ${issues.length} hackathon/gamejam issue(s) from ${repository}.`);
} catch (error) {
  if (await hasExistingSnapshot()) {
    console.warn(`${error instanceof Error ? error.message : error}\nKeeping the existing src/data/live-hackathon.json snapshot.`);
  } else {
    throw error;
  }
}
