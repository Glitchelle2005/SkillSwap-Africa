import {
  buildOrderedLearningPath,
  PrerequisiteEdge,
  SkillCatalogNode,
} from './learning-path.engine';

const node = (id: number, name: string): SkillCatalogNode => ({
  id,
  name,
  category: 'Web Development',
  resources: [{ id: id * 10, title: `Learn ${name}`, url: `https://example.com/${id}` }],
});

// 1: HTML, 2: CSS -> 3: JavaScript -> 4: React -> 5: Next.js
// 3: JavaScript -> 6: Node.js -> 7: Express
const CATALOG: SkillCatalogNode[] = [
  node(1, 'HTML'),
  node(2, 'CSS'),
  node(3, 'JavaScript'),
  node(4, 'React'),
  node(5, 'Next.js'),
  node(6, 'Node.js'),
  node(7, 'Express'),
];

const PREREQS: PrerequisiteEdge[] = [
  { skill_id: 3, requires_skill_id: 1 },
  { skill_id: 3, requires_skill_id: 2 },
  { skill_id: 4, requires_skill_id: 3 },
  { skill_id: 5, requires_skill_id: 4 },
  { skill_id: 6, requires_skill_id: 3 },
  { skill_id: 7, requires_skill_id: 6 },
];

describe('learning-path.engine (pure topological builder)', () => {
  it('places prerequisites strictly before dependent skills with clear explanations', () => {
    const res = buildOrderedLearningPath({
      offeredSkillIds: [],
      wantedSkillIds: [5], // Wants Next.js
      skillsCatalog: CATALOG,
      prerequisites: PREREQS,
    });

    const names = res.steps.map((s) => s.skill.name);
    expect(names).toEqual(['HTML', 'CSS', 'JavaScript', 'React', 'Next.js']);

    const reactStep = res.steps.find((s) => s.skill.name === 'React')!;
    expect(reactStep.isPrerequisiteOnly).toBe(true);
    expect(reactStep.reason).toBe('Required before Next.js');
  });

  it('skips owned (offered) skills automatically', () => {
    const res = buildOrderedLearningPath({
      offeredSkillIds: [1, 2, 3], // Already owns HTML, CSS, JavaScript
      wantedSkillIds: [5], // Wants Next.js
      skillsCatalog: CATALOG,
      prerequisites: PREREQS,
    });

    const names = res.steps.map((s) => s.skill.name);
    expect(names).toEqual(['React', 'Next.js']);
  });

  it('de-duplicates shared prerequisites across multiple wanted skills', () => {
    const res = buildOrderedLearningPath({
      offeredSkillIds: [1, 2], // Owns HTML & CSS, missing JavaScript
      wantedSkillIds: [5, 7], // Wants Next.js AND Express (both depend on JavaScript)
      skillsCatalog: CATALOG,
      prerequisites: PREREQS,
    });

    const names = res.steps.map((s) => s.skill.name);
    const jsOccurrences = names.filter((n) => n === 'JavaScript').length;
    expect(jsOccurrences).toBe(1);
    expect(names.indexOf('JavaScript')).toBeLessThan(names.indexOf('React'));
    expect(names.indexOf('JavaScript')).toBeLessThan(names.indexOf('Node.js'));
  });

  it('handles cyclic prerequisite graphs safely without infinite loops', () => {
    const cyclicEdges: PrerequisiteEdge[] = [
      { skill_id: 4, requires_skill_id: 5 }, // React requires Next.js
      { skill_id: 5, requires_skill_id: 4 }, // Next.js requires React (cycle!)
    ];

    const res = buildOrderedLearningPath({
      offeredSkillIds: [],
      wantedSkillIds: [5],
      skillsCatalog: [node(4, 'React'), node(5, 'Next.js')],
      prerequisites: cyclicEdges,
      progressBySkillId: { 4: 'done' },
    });

    expect(res.steps).toHaveLength(2);
    expect(res.summary.completedSteps).toBe(1);
    expect(res.summary.percentComplete).toBe(50);
  });
});
