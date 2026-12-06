export interface CareerSkillItem {
  id: number;
  name: string;
  category: string | null;
}

export interface CareerPathDefinition {
  id: number;
  name: string;
  description: string | null;
  skills: CareerSkillItem[];
}

export interface ScoredCareerPath {
  id: number;
  name: string;
  description: string | null;
  score: number;
  matchedOffered: CareerSkillItem[];
  matchedWanted: CareerSkillItem[];
  missingSkills: CareerSkillItem[];
  totalSkills: number;
  reason: string;
}

function joinNames(items: CareerSkillItem[], max = 3): string {
  const names = items.slice(0, max).map((s) => s.name);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * Pure career path overlap scorer (zero DB access).
 * Scores each career path by overlap with the user's offered + wanted skills
 * and returns the best 1–3 paths with a human-readable reason.
 */
export function scoreCareerPaths(params: {
  offeredSkills: CareerSkillItem[];
  wantedSkills: CareerSkillItem[];
  careerPaths: CareerPathDefinition[];
  limit?: number;
}): ScoredCareerPath[] {
  const { offeredSkills, wantedSkills, careerPaths, limit = 3 } = params;

  const offeredIds = new Set(offeredSkills.map((s) => s.id));
  const wantedIds = new Set(
    wantedSkills.filter((s) => !offeredIds.has(s.id)).map((s) => s.id),
  );

  const scored: ScoredCareerPath[] = [];

  for (const cp of careerPaths) {
    if (cp.skills.length === 0) continue;

    const matchedOffered = cp.skills.filter((s) => offeredIds.has(s.id));
    const matchedWanted = cp.skills.filter((s) => wantedIds.has(s.id));
    const missingSkills = cp.skills.filter(
      (s) => !offeredIds.has(s.id) && !wantedIds.has(s.id),
    );

    const overlapCount = matchedOffered.length + matchedWanted.length;
    if (overlapCount === 0) continue;

    const score = Math.round((overlapCount / cp.skills.length) * 100);

    let reason: string;
    if (matchedOffered.length > 0 && matchedWanted.length > 0) {
      reason = `You already offer ${joinNames(matchedOffered, 2)} and want ${joinNames(matchedWanted, 2)}, which are core to ${cp.name}.`;
    } else if (matchedOffered.length > 0) {
      reason = `You already offer ${joinNames(matchedOffered, 3)}, which are core to ${cp.name}.`;
    } else {
      reason = `You want to learn ${joinNames(matchedWanted, 3)}, which are core to ${cp.name}.`;
    }

    scored.push({
      id: cp.id,
      name: cp.name,
      description: cp.description,
      score,
      matchedOffered,
      matchedWanted,
      missingSkills,
      totalSkills: cp.skills.length,
      reason,
    });
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.matchedOffered.length + b.matchedWanted.length -
          (a.matchedOffered.length + a.matchedWanted.length) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit);
}
