export type LearningStatus = 'not_started' | 'learning' | 'done';

export interface SkillCatalogNode {
  id: number;
  name: string;
  category: string | null;
  resources: Array<{ id: number; title: string; url: string }>;
}

export interface PrerequisiteEdge {
  skill_id: number;
  requires_skill_id: number;
}

export interface LearningPathStep {
  stepNumber: number;
  skill: {
    id: number;
    name: string;
    category: string | null;
  };
  isTargetSkill: boolean;
  isPrerequisiteOnly: boolean;
  reason: string;
  status: LearningStatus;
  resources: Array<{ id: number; title: string; url: string }>;
}

export interface LearningPathResult {
  steps: LearningPathStep[];
  summary: {
    totalSteps: number;
    completedSteps: number;
    learningSteps: number;
    notStartedSteps: number;
    percentComplete: number;
  };
}

function formatDependents(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

/**
 * Pure prerequisite-aware topological learning path builder (zero DB access).
 * - Expands missing prerequisites recursively for every wanted skill
 * - Skips skills already in offeredSkillIds (owned skills)
 * - De-duplicates shared prerequisites
 * - Orders prerequisites strictly before dependents
 * - Handles cyclic prerequisite graphs safely without infinite loops
 */
export function buildOrderedLearningPath(params: {
  offeredSkillIds: number[];
  wantedSkillIds: number[];
  skillsCatalog: SkillCatalogNode[];
  prerequisites: PrerequisiteEdge[];
  progressBySkillId?: Record<number, LearningStatus>;
}): LearningPathResult {
  const {
    offeredSkillIds,
    wantedSkillIds,
    skillsCatalog,
    prerequisites,
    progressBySkillId = {},
  } = params;

  const ownedSet = new Set(offeredSkillIds);
  const wantedTargets = Array.from(new Set(wantedSkillIds)).filter((id) => !ownedSet.has(id));
  const wantedSet = new Set(wantedTargets);

  const skillMap = new Map<number, SkillCatalogNode>();
  for (const s of skillsCatalog) {
    skillMap.set(s.id, s);
  }

  // adjacency: skillId -> list of prerequisite skillIds it directly requires
  const requiresMap = new Map<number, number[]>();
  for (const edge of prerequisites) {
    if (edge.skill_id === edge.requires_skill_id) continue;
    if (!skillMap.has(edge.skill_id) || !skillMap.has(edge.requires_skill_id)) continue;
    const list = requiresMap.get(edge.skill_id) ?? [];
    if (!list.includes(edge.requires_skill_id)) {
      list.push(edge.requires_skill_id);
    }
    requiresMap.set(edge.skill_id, list);
  }

  // Track which downstream skills in our path directly depend on each prerequisite
  const unlockedBySkill = new Map<number, Set<string>>();

  const UNVISITED = 0;
  const VISITING = 1;
  const VISITED = 2;
  const visitState = new Map<number, number>();
  const orderedIds: number[] = [];

  function dfs(skillId: number): void {
    if (ownedSet.has(skillId)) return;
    if (!skillMap.has(skillId)) return;

    const state = visitState.get(skillId) ?? UNVISITED;
    if (state === VISITED) return;
    if (state === VISITING) {
      // Cycle back-edge detected: break cycle gracefully without infinite recursion
      return;
    }

    visitState.set(skillId, VISITING);

    const reqs = requiresMap.get(skillId) ?? [];
    const currentNode = skillMap.get(skillId)!;

    for (const reqId of reqs) {
      if (ownedSet.has(reqId) || !skillMap.has(reqId)) continue;

      const dependents = unlockedBySkill.get(reqId) ?? new Set<string>();
      dependents.add(currentNode.name);
      unlockedBySkill.set(reqId, dependents);

      dfs(reqId);
    }

    visitState.set(skillId, VISITED);
    orderedIds.push(skillId);
  }

  for (const targetId of wantedTargets) {
    dfs(targetId);
  }

  const steps: LearningPathStep[] = orderedIds.map((id, idx) => {
    const node = skillMap.get(id)!;
    const isTarget = wantedSet.has(id);
    const dependents = Array.from(unlockedBySkill.get(id) ?? []);
    const status: LearningStatus = progressBySkillId[id] ?? 'not_started';

    let reason: string;
    if (!isTarget && dependents.length > 0) {
      reason = `Required before ${formatDependents(dependents)}`;
    } else if (isTarget && dependents.length > 0) {
      reason = `Wanted skill & required before ${formatDependents(dependents)}`;
    } else {
      reason = 'In your Skills Wanted learning goals';
    }

    return {
      stepNumber: idx + 1,
      skill: {
        id: node.id,
        name: node.name,
        category: node.category,
      },
      isTargetSkill: isTarget,
      isPrerequisiteOnly: !isTarget,
      reason,
      status,
      resources: node.resources,
    };
  });

  const totalSteps = steps.length;
  const completedSteps = steps.filter((s) => s.status === 'done').length;
  const learningSteps = steps.filter((s) => s.status === 'learning').length;
  const notStartedSteps = totalSteps - completedSteps - learningSteps;
  const percentComplete =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  return {
    steps,
    summary: {
      totalSteps,
      completedSteps,
      learningSteps,
      notStartedSteps,
      percentComplete,
    },
  };
}
