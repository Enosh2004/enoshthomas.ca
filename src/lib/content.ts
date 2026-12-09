/**
 * Shared content queries, so the page sections and the terminal read the same
 * data in the same order.
 */
import { getCollection, getEntry } from 'astro:content';

/** Projects in page order (frontmatter `order`, 1 first). */
export async function getProjects() {
  const projects = await getCollection('projects');
  return projects.sort((a, b) => a.data.order - b.data.order);
}

/** Lab projects in page order. */
export async function getLabProjects() {
  const items = await getCollection('labProjects');
  return items.sort((a, b) => a.data.order - b.data.order);
}

/**
 * Lab log entries, newest first. Fails the build if an entry names a lab
 * project that doesn't exist (Astro only logs that by default).
 */
export async function getLabLog() {
  const entries = await getCollection('lab');
  for (const entry of entries) {
    const project = await getEntry(entry.data.project);
    if (!project) {
      throw new Error(
        `src/content/lab/${entry.id}.md: project "${entry.data.project.id}" does not match any file in src/content/lab-projects/`,
      );
    }
  }
  return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Roles, most recent first (frontmatter `order`, 1 first). */
export async function getExperience() {
  const roles = await getCollection('experience');
  return roles.sort((a, b) => a.data.order - b.data.order);
}
