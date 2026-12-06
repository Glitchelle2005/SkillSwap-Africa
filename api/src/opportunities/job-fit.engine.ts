export interface FitSkill {
  id: number;
  name: string;
  category: string | null;
}

export interface JobFitResult {
  fitPercent: number;
  youHave: FitSkill[];
  youNeed: FitSkill[];
  onLearningPath: FitSkill[];
  explanation: string;
}

function formatList(skills: FitSkill[]): string {
  const names = skills.map((s) => s.name);
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * Pure job-fit calculator and explanation generator (zero DB access).
 * - Fit % = required skills the user offers / total required skills
 * - Safely handles opportunities with zero required skills
 * - Identifies which missing skills are already on the user's learning path
 */
export function calculateJobFit(params: {
  opportunityTitle: string;
  requiredSkills: FitSkill[];
  offeredSkillIds: number[];
  learningPathSkillIds?: number[];
}): JobFitResult {
  const {
    opportunityTitle,
    requiredSkills,
    offeredSkillIds,
    learningPathSkillIds = [],
  } = params;

  // De-duplicate required skills by id
  const seen = new Set<number>();
  const uniqueRequired = requiredSkills.filter((s) => {
    if (seen.has(s.id)) return false;
    seen.add(s.id);
    return true;
  });

  if (uniqueRequired.length === 0) {
    return {
      fitPercent: 100,
      youHave: [],
      youNeed: [],
      onLearningPath: [],
      explanation: `This ${opportunityTitle} opportunity has no specific skill prerequisites and is open to all learners.`,
    };
  }

  const offeredSet = new Set(offeredSkillIds);
  const learningSet = new Set(learningPathSkillIds);

  const youHave = uniqueRequired.filter((s) => offeredSet.has(s.id));
  const youNeed = uniqueRequired.filter((s) => !offeredSet.has(s.id));
  const onLearningPath = youNeed.filter((s) => learningSet.has(s.id));

  const total = uniqueRequired.length;
  const haveCount = youHave.length;
  const fitPercent = Math.round((haveCount / total) * 100);

  let explanation: string;
  if (haveCount === total) {
    explanation = `This ${opportunityTitle} role requires ${formatList(uniqueRequired)}. You already have all ${total} of ${total} required skills!`;
  } else if (haveCount > 0) {
    if (onLearningPath.length > 0) {
      const verb = onLearningPath.length === 1 ? 'is' : 'are';
      explanation = `This ${opportunityTitle} role requires ${formatList(uniqueRequired)}. You already have ${haveCount} of ${total}, and ${formatList(onLearningPath)} ${verb} on your learning path.`;
    } else {
      explanation = `This ${opportunityTitle} role requires ${formatList(uniqueRequired)}. You already have ${haveCount} of ${total}; learn ${formatList(youNeed)} to reach full fit.`;
    }
  } else {
    if (onLearningPath.length > 0) {
      const verb = onLearningPath.length === 1 ? 'is' : 'are';
      explanation = `This ${opportunityTitle} role requires ${formatList(uniqueRequired)}. You currently have 0 of ${total}, though ${formatList(onLearningPath)} ${verb} already on your learning path.`;
    } else {
      explanation = `This ${opportunityTitle} role requires ${formatList(uniqueRequired)}. You currently have 0 of ${total} required skills—match with a peer to build them.`;
    }
  }

  return {
    fitPercent,
    youHave,
    youNeed,
    onLearningPath,
    explanation,
  };
}
