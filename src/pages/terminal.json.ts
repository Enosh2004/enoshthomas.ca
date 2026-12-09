/**
 * Data for the hidden terminal, generated at build time from the same content
 * files as the page, so the terminal can never go stale.
 */
import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { getLabLog, getLabProjects, getProjects } from '../lib/content';
import { isoDate } from '../lib/format';

export const GET: APIRoute = async () => {
  const [projects, labProjects, log] = await Promise.all([
    getProjects(),
    getLabProjects(),
    getLabLog(),
  ]);

  const data = {
    name: site.name,
    headline: site.headline,
    context: site.context,
    resume: site.resume,
    contact: site.contact,
    skills: site.skills,
    certifications: site.certifications,
    projects: projects.map((p) => ({
      title: p.data.title,
      summary: p.data.summary,
      href: `/projects/${p.id}`,
    })),
    lab: labProjects.map((p) => ({
      title: p.data.title,
      status: p.data.status,
      summary: p.data.summary,
      checklist: p.data.checklist,
      log: log
        .filter((e) => e.data.project.id === p.id)
        .slice(0, 5)
        .map((e) => ({ date: isoDate(e.data.date), level: e.data.level, status: e.data.status })),
    })),
  };

  return new Response(JSON.stringify(data), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
