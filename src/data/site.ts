/**
 * Site-wide data (name, headline, about, skills, certifications, contact).
 * Edit site.json; this file checks it at build time so a wrong field fails
 * the build instead of silently breaking the page.
 */
import { z } from 'astro/zod';
import raw from './site.json';

const siteSchema = z
  .object({
    name: z.string(),
    domain: z.string(),
    role: z.string(),
    headline: z.string(),
    context: z.array(z.string()).min(1),
    about: z.array(z.string()).min(1),
    skills: z
      .array(
        z.object({ group: z.string(), items: z.array(z.string()).min(1) }).strict(),
      )
      .min(1),
    certifications: z.array(
      z
        .object({
          name: z.string(),
          status: z.enum(['In progress', 'Certified']),
          /** Optional target or earned date, e.g. "2027-02". */
          date: z.string().optional(),
        })
        .strict(),
    ),
    contact: z
      .object({
        invitation: z.string(),
        email: z.email(),
        linkedin: z.url(),
        github: z.url(),
      })
      .strict(),
    /** Path under public/ to the résumé PDF. */
    resume: z.string().startsWith('/'),
  })
  .strict();

const parsed = siteSchema.safeParse(raw);
if (!parsed.success) {
  throw new Error(`src/data/site.json is invalid:\n${z.prettifyError(parsed.error)}`);
}

export const site = parsed.data;
export type Site = typeof site;
