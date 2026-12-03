import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog: community posts from GitHub Discussions or src/content/blog/.
// Frontmatter drives the filterable board and GitHub-attributed cards.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    github: z.string().trim().min(1).regex(/^(?!-)(?!.*--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/),
    date: z.coerce.date(),
    summary: z.string().default(''),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    'no-blog': z.boolean().default(false),
    'no-series': z.boolean().default(false),
    discussionNumber: z.number().int().positive().optional(),
  }),
});

// Wiki: structured ThorVG technical documentation authored for the community.
const wiki = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/wiki' }),
  schema: z.object({
    title: z.string(),
    wikiSlug: z.string().trim().min(1),
    section: z.enum(['engine', 'cpu-engine', 'case-studies', 'guides']),
    group: z.string().optional(),
    order: z.number().int().nonnegative(),
    github: z.string().trim().min(1).regex(/^(?!-)(?!.*--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/),
    date: z.coerce.date(),
    summary: z.string().default(''),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    legacySlug: z.string().optional(),
  }),
});

// Archive: historical records preserved from past programs such as OSSCA 2026.
const archive = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/archive' }),
  schema: z.object({
    title: z.string(),
    github: z.string().trim().min(1).regex(/^(?!-)(?!.*--)[A-Za-z0-9](?:[A-Za-z0-9-]{0,37}[A-Za-z0-9])?$/),
    date: z.coerce.date(),
    summary: z.string().default(''),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

// AI review: per-issue analysis markdown named `<issueNumber>-<difficulty>.md`.
// Files carry no frontmatter; the issue number comes from the file name.
const aiReview = defineCollection({
  loader: glob({ pattern: '*.md', base: './ai-review-issue/core' }),
  schema: z.object({}),
});

export const collections = { blog, wiki, archive, aiReview };
