import { CareerPathDefinition, CareerSkillItem, scoreCareerPaths } from './career-path.engine';

const sk = (id: number, name: string): CareerSkillItem => ({
  id,
  name,
  category: 'Web Development',
});

const HTML = sk(1, 'HTML');
const CSS = sk(2, 'CSS');
const JS = sk(3, 'JavaScript');
const REACT = sk(4, 'React');
const NODE = sk(5, 'Node.js');
const SQL = sk(6, 'SQL');
const FIGMA = sk(7, 'Figma');

describe('career-path.engine (pure scorer)', () => {
  const paths: CareerPathDefinition[] = [
    {
      id: 1,
      name: 'Frontend Developer',
      description: 'UI web dev',
      skills: [HTML, CSS, JS, REACT],
    },
    {
      id: 2,
      name: 'Backend Developer',
      description: 'APIs and DBs',
      skills: [JS, NODE, SQL],
    },
    {
      id: 3,
      name: 'UI/UX Designer',
      description: 'Design',
      skills: [FIGMA],
    },
  ];

  it('ranks career paths by offered + wanted skill overlap and generates clear explanations', () => {
    const result = scoreCareerPaths({
      offeredSkills: [HTML, CSS, JS],
      wantedSkills: [REACT],
      careerPaths: paths,
    });

    expect(result.length).toBe(2); // UI/UX Designer has 0 overlap and is excluded
    expect(result[0].name).toBe('Frontend Developer');
    expect(result[0].score).toBe(100);
    expect(result[0].reason).toContain('You already offer');
    expect(result[0].reason).toContain('and want React');
    expect(result[0].reason).toContain('Frontend Developer');
  });

  it('caps output at top 3 career paths', () => {
    const manyPaths: CareerPathDefinition[] = [1, 2, 3, 4, 5].map((n) => ({
      id: n,
      name: `Path ${n}`,
      description: null,
      skills: [JS],
    }));

    const result = scoreCareerPaths({
      offeredSkills: [JS],
      wantedSkills: [],
      careerPaths: manyPaths,
    });

    expect(result).toHaveLength(3);
  });
});
