/**
 * Content collections. Each Markdown file in src/content/<collection>/ is one
 * entry; the schemas below are checked at build time, so a missing or
 * misspelt field fails `npm run build` with a message naming the file.
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        /** Position on the page: 1 comes first. */
        order: z.number().int().positive(),
        featured: z.boolean().default(false),
        /** One or two sentences for the card. */
        summary: z.string(),
        /** Short labels shown on the card, e.g. "AppSec". */
        tags: z.array(z.string()).min(1),
        /** Languages, libraries and tools. */
        tech: z.array(z.string()).min(1),
        links: z
          .object({
            repo: z.url().optional(),
            demo: z.url().optional(),
          })
          .strict()
          .default({}),
        cover: image().optional(),
        coverAlt: z.string().optional(),
      })
      .strict()
      .refine((p) => !p.cover || p.coverAlt, {
        message: 'coverAlt is required when cover is set',
        path: ['coverAlt'],
      }),
});

const labProjects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lab-projects' }),
  schema: z
    .object({
      title: z.string(),
      status: z.enum(['Building', 'Next up', 'Done']),
      order: z.number().int().positive(),
      summary: z.string(),
      /** Planned steps, shown as a checklist while the log is empty. */
      checklist: z.array(z.string()).default([]),
    })
    .strict(),
});

const lab = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lab' }),
  schema: z
    .object({
      date: z.coerce.date(),
      /** File name (without .md) of the lab project this entry belongs to. */
      project: reference('labProjects'),
      /** One-line status, e.g. "Wazuh manager installed". */
      status: z.string(),
      level: z.enum(['ok', 'pending', 'alert']),
    })
    .strict(),
});

const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM, e.g. 2026-08');

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z
    .object({
      company: z.string(),
      title: z.string(),
      order: z.number().int().positive(),
      start: yearMonth,
      /** Leave out for a current role ("Present"). */
      end: yearMonth.optional(),
      location: z.string().optional(),
      /** Full roles list bullets; short roles use a one-line summary instead. */
      bullets: z.array(z.string()).default([]),
      summary: z.string().optional(),
    })
    .strict()
    .refine((e) => e.bullets.length > 0 || e.summary, {
      message: 'Give either bullets or a summary',
      path: ['bullets'],
    }),
});

export const collections = { projects, labProjects, lab, experience };
