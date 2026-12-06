import { calculateJobFit, FitSkill } from './job-fit.engine';

const sk = (id: number, name: string): FitSkill => ({
  id,
  name,
  category: 'Web Development',
});

const REACT = sk(1, 'React');
const JS = sk(2, 'JavaScript');
const CSS = sk(3, 'CSS');

describe('job-fit.engine (pure fit % and explanation generator)', () => {
  it('computes 100% full fit when user offers all required skills', () => {
    const res = calculateJobFit({
      opportunityTitle: 'Frontend Developer',
      requiredSkills: [REACT, JS, CSS],
      offeredSkillIds: [1, 2, 3],
    });

    expect(res.fitPercent).toBe(100);
    expect(res.youHave).toHaveLength(3);
    expect(res.youNeed).toHaveLength(0);
    expect(res.explanation).toContain('all 3 of 3');
  });

  it('computes partial fit and highlights missing skills that are on the learning path', () => {
    const res = calculateJobFit({
      opportunityTitle: 'Frontend Developer',
      requiredSkills: [REACT, JS, CSS],
      offeredSkillIds: [2, 3], // Has JS & CSS (2 of 3 = 67%)
      learningPathSkillIds: [1], // React is on learning path
    });

    expect(res.fitPercent).toBe(67);
    expect(res.youHave.map((s) => s.name)).toEqual(['JavaScript', 'CSS']);
    expect(res.youNeed.map((s) => s.name)).toEqual(['React']);
    expect(res.explanation).toBe(
      'This Frontend Developer role requires React, JavaScript and CSS. You already have 2 of 3, and React is on your learning path.',
    );
  });

  it('computes 0% fit cleanly when user offers none of the required skills', () => {
    const res = calculateJobFit({
      opportunityTitle: 'Frontend Developer',
      requiredSkills: [REACT, JS],
      offeredSkillIds: [],
    });

    expect(res.fitPercent).toBe(0);
    expect(res.youHave).toHaveLength(0);
    expect(res.youNeed).toHaveLength(2);
    expect(res.explanation).toContain('0 of 2');
  });

  it('handles opportunities with zero required skills without dividing by zero', () => {
    const res = calculateJobFit({
      opportunityTitle: 'Open Tech Scholarship',
      requiredSkills: [],
      offeredSkillIds: [1],
    });

    expect(res.fitPercent).toBe(100);
    expect(res.youHave).toHaveLength(0);
    expect(res.youNeed).toHaveLength(0);
    expect(res.explanation).toContain('no specific skill prerequisites');
  });
});
