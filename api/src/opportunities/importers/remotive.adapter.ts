import { SkillRecord } from '../../skills/skills.repository';

export interface ExternalOpportunityCandidate {
  externalId: string;
  title: string;
  company: string | null;
  description: string | null;
  url: string;
  type: 'job' | 'internship' | 'gig' | 'scholarship' | 'hackathon';
  location: string | null;
  rawTags: string[];
}

export interface OpportunityImportAdapter {
  readonly name: string;
  fetchListings(limit?: number): Promise<ExternalOpportunityCandidate[]>;
}

interface RemotiveApiJob {
  id: number;
  url: string;
  title: string;
  company_name: string;
  candidate_required_location?: string;
  job_type?: string;
  tags?: string[];
  description?: string;
}

function stripHtmlSnippet(html: string | undefined, maxLen = 360): string {
  if (!html) return '';
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLen) return plain;
  return `${plain.slice(0, maxLen - 1).trimEnd()}…`;
}

function mapRemotiveJobType(
  rawType?: string,
  title?: string,
): 'job' | 'internship' | 'gig' | 'scholarship' | 'hackathon' {
  const lower = `${rawType ?? ''} ${title ?? ''}`.toLowerCase();
  if (lower.includes('intern')) return 'internship';
  if (lower.includes('freelance') || lower.includes('contract')) return 'gig';
  return 'job';
}

const SKILL_ALIASES: Record<string, string> = {
  reactjs: 'React',
  'react.js': 'React',
  nodejs: 'Node.js',
  'node.js': 'Node.js',
  node: 'Node.js',
  nextjs: 'Next.js',
  'next.js': 'Next.js',
  js: 'JavaScript',
  ts: 'TypeScript',
  postgres: 'PostgreSQL',
  psql: 'PostgreSQL',
  tailwind: 'Tailwind CSS',
  tailwindcss: 'Tailwind CSS',
  ux: 'UI/UX Design',
  ui: 'UI/UX Design',
  'ui/ux': 'UI/UX Design',
  git: 'Git & GitHub',
  github: 'Git & GitHub',
  qa: 'Testing & QA',
  testing: 'Testing & QA',
  seo: 'SEO & Content Strategy',
  scrum: 'Agile & Scrum',
  agile: 'Agile & Scrum',
  rest: 'REST APIs',
  api: 'REST APIs',
};

/**
 * Pure skill tag/title matcher mapping external job tags and title keywords to our skills table.
 */
export function matchExternalSkillsToCatalog(
  candidate: Pick<ExternalOpportunityCandidate, 'title' | 'rawTags'>,
  catalog: SkillRecord[],
): number[] {
  const byLowerName = new Map<string, number>();
  for (const skill of catalog) {
    byLowerName.set(skill.name.toLowerCase(), skill.id);
  }

  const matched = new Set<number>();

  for (const rawTag of candidate.rawTags) {
    const clean = rawTag.trim().toLowerCase();
    if (!clean) continue;
    const directId = byLowerName.get(clean);
    if (directId) {
      matched.add(directId);
      continue;
    }
    const aliasName = SKILL_ALIASES[clean];
    if (aliasName) {
      const aliasId = byLowerName.get(aliasName.toLowerCase());
      if (aliasId) matched.add(aliasId);
    }
  }

  const titleLower = candidate.title.toLowerCase();
  for (const skill of catalog) {
    const nameLower = skill.name.toLowerCase();
    if (nameLower.length >= 3 && titleLower.includes(nameLower)) {
      matched.add(skill.id);
    }
  }

  return Array.from(matched);
}

export class RemotiveOpportunityAdapter implements OpportunityImportAdapter {
  public readonly name = 'remotive';

  async fetchListings(limit = 20): Promise<ExternalOpportunityCandidate[]> {
    const endpoint = `https://remotive.com/api/remote-jobs?limit=${encodeURIComponent(String(limit))}`;
    const response = await fetch(endpoint, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`Remotive API responded with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { jobs?: RemotiveApiJob[] };
    const jobs = Array.isArray(payload.jobs) ? payload.jobs.slice(0, limit) : [];

    return jobs
      .filter((j) => Boolean(j.id && j.title && j.url))
      .map((job) => ({
        externalId: `remotive:${job.id}`,
        title: job.title.slice(0, 150),
        company: job.company_name ? job.company_name.slice(0, 100) : null,
        description: stripHtmlSnippet(job.description),
        url: job.url,
        type: mapRemotiveJobType(job.job_type, job.title),
        location: job.candidate_required_location || 'Remote',
        rawTags: Array.isArray(job.tags) ? job.tags : [],
      }));
  }
}
