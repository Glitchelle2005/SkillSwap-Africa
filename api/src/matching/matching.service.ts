export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced';

export interface MatchSkill {
  id: number;
  name: string;
  category: string | null;
}

export interface MatchUserInput {
  id: number;
  handle: string;
  bio?: string | null;
  experience_level?: ExperienceLevel | null;
  avatar_url?: string | null;
  offeredSkills: MatchSkill[];
  wantedSkills: MatchSkill[];
}

export interface MatchResult {
  candidate: {
    id: number;
    handle: string;
    bio: string | null;
    experience_level: ExperienceLevel | null;
    avatar_url: string | null;
  };
  score: number;
  isMutual: boolean;
  theyCanTeachYou: MatchSkill[];
  youCanTeachThem: MatchSkill[];
  explanation: string;
}

function formatSkillList(skills: MatchSkill[]): string {
  const names = skills.map((s) => s.name);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * Pure complementary-skill match scorer (0–100). No database access.
 * - forward = skills A wants that B offers ("They can teach you")
 * - reverse = skills B wants that A offers ("You can teach them")
 * - Mutual exchange strictly outscores one-sided matches.
 * - Shared-only offered or shared-only wanted skills add 0.
 * - Self-match or zero complementary skills returns score 0.
 */
export function scoreCandidateMatch(
  currentUser: MatchUserInput,
  candidate: MatchUserInput,
): MatchResult {
  const baseCandidate = {
    id: candidate.id,
    handle: candidate.handle,
    bio: candidate.bio ?? null,
    experience_level: candidate.experience_level ?? null,
    avatar_url: candidate.avatar_url ?? null,
  };

  if (currentUser.id === candidate.id) {
    return {
      candidate: baseCandidate,
      score: 0,
      isMutual: false,
      theyCanTeachYou: [],
      youCanTeachThem: [],
      explanation: 'Cannot match a user with themselves.',
    };
  }

  const candidateOfferedIds = new Set(candidate.offeredSkills.map((s) => s.id));
  const currentUserOfferedIds = new Set(currentUser.offeredSkills.map((s) => s.id));

  // De-duplicate by skill id while preserving readable order
  const seenForward = new Set<number>();
  const theyCanTeachYou = currentUser.wantedSkills.filter((skill) => {
    if (!candidateOfferedIds.has(skill.id) || seenForward.has(skill.id)) return false;
    seenForward.add(skill.id);
    return true;
  });

  const seenReverse = new Set<number>();
  const youCanTeachThem = candidate.wantedSkills.filter((skill) => {
    if (!currentUserOfferedIds.has(skill.id) || seenReverse.has(skill.id)) return false;
    seenReverse.add(skill.id);
    return true;
  });

  const forwardCount = theyCanTeachYou.length;
  const reverseCount = youCanTeachThem.length;

  if (forwardCount === 0 && reverseCount === 0) {
    return {
      candidate: baseCandidate,
      score: 0,
      isMutual: false,
      theyCanTeachYou: [],
      youCanTeachThem: [],
      explanation: `No complementary skills between you and @${candidate.handle}.`,
    };
  }

  const forwardCoverage =
    currentUser.wantedSkills.length > 0 ? forwardCount / currentUser.wantedSkills.length : 0;
  const reverseCoverage =
    candidate.wantedSkills.length > 0 ? reverseCount / candidate.wantedSkills.length : 0;

  const isMutual = forwardCount > 0 && reverseCount > 0;
  let rawScore = 0;

  if (isMutual) {
    // Mutual exchanges score 58–100 based on wanted-skill coverage + exchange depth
    const depthBonus = Math.min(10, (forwardCount + reverseCount - 2) * 3);
    rawScore = Math.round(55 + forwardCoverage * 23 + reverseCoverage * 12 + depthBonus);
    rawScore = Math.max(58, Math.min(100, rawScore));
  } else if (forwardCount > 0) {
    // One-sided (candidate teaches current user): 25–54
    const depthBonus = Math.min(9, (forwardCount - 1) * 3);
    rawScore = Math.round(22 + forwardCoverage * 23 + depthBonus);
    rawScore = Math.max(25, Math.min(54, rawScore));
  } else {
    // One-sided (current user teaches candidate): 15–35
    const depthBonus = Math.min(6, (reverseCount - 1) * 2);
    rawScore = Math.round(13 + reverseCoverage * 16 + depthBonus);
    rawScore = Math.max(15, Math.min(35, rawScore));
  }

  let explanation: string;
  if (isMutual) {
    explanation = `Mutual skill swap: @${candidate.handle} can teach you ${formatSkillList(theyCanTeachYou)}, while you can teach them ${formatSkillList(youCanTeachThem)}.`;
  } else if (forwardCount > 0) {
    explanation = `@${candidate.handle} offers ${formatSkillList(theyCanTeachYou)}, which directly matches skills you want to learn.`;
  } else {
    explanation = `You can mentor @${candidate.handle} in ${formatSkillList(youCanTeachThem)}, which they are actively looking to learn.`;
  }

  return {
    candidate: baseCandidate,
    score: rawScore,
    isMutual,
    theyCanTeachYou,
    youCanTeachThem,
    explanation,
  };
}

export interface RankMatchesFilters {
  skillId?: number;
  level?: ExperienceLevel;
}

export function rankMatchesForUser(
  currentUser: MatchUserInput,
  candidates: MatchUserInput[],
  filters: RankMatchesFilters = {},
): MatchResult[] {
  const results: MatchResult[] = [];

  for (const candidate of candidates) {
    if (candidate.id === currentUser.id) continue;
    if (filters.level && candidate.experience_level !== filters.level) continue;

    const match = scoreCandidateMatch(currentUser, candidate);
    if (match.score <= 0) continue;

    if (filters.skillId) {
      const matchesComplementarySkill =
        match.theyCanTeachYou.some((s) => s.id === filters.skillId) ||
        match.youCanTeachThem.some((s) => s.id === filters.skillId);
      if (!matchesComplementarySkill) continue;
    }

    results.push(match);
  }

  return results.sort(
    (a, b) => b.score - a.score || a.candidate.handle.localeCompare(b.candidate.handle),
  );
}
