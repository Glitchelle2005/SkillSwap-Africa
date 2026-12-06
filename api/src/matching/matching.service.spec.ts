import {
  MatchSkill,
  MatchUserInput,
  rankMatchesForUser,
  scoreCandidateMatch,
} from './matching.service';

const s = (id: number, name: string): MatchSkill => ({
  id,
  name,
  category: 'Web Development',
});

const HTML = s(1, 'HTML');
const CSS = s(2, 'CSS');
const JS = s(3, 'JavaScript');
const REACT = s(4, 'React');
const NODE = s(5, 'Node.js');
const SQL = s(6, 'SQL');
const FIGMA = s(7, 'Figma');

describe('matching.service (pure complementary-skill engine)', () => {
  const userA: MatchUserInput = {
    id: 1,
    handle: 'amina_dev',
    experience_level: 'intermediate',
    offeredSkills: [HTML, CSS, JS, REACT],
    wantedSkills: [NODE, SQL],
  };

  it('never matches a user with themselves (score = 0 and excluded from ranked list)', () => {
    const selfScore = scoreCandidateMatch(userA, userA);
    expect(selfScore.score).toBe(0);

    const ranked = rankMatchesForUser(userA, [userA]);
    expect(ranked).toHaveLength(0);
  });

  it('returns score 0 when there is zero complementary overlap', () => {
    const unrelated: MatchUserInput = {
      id: 2,
      handle: 'other_user',
      offeredSkills: [FIGMA],
      wantedSkills: [FIGMA],
    };

    const res = scoreCandidateMatch(userA, unrelated);
    expect(res.score).toBe(0);
    expect(res.theyCanTeachYou).toHaveLength(0);
    expect(res.youCanTeachThem).toHaveLength(0);
    expect(rankMatchesForUser(userA, [unrelated])).toHaveLength(0);
  });

  it('adds nothing for skills both users only offer or both users only want', () => {
    const sharedOnly: MatchUserInput = {
      id: 3,
      handle: 'clone_dev',
      offeredSkills: [HTML, CSS, JS, REACT], // exact same offered
      wantedSkills: [NODE, SQL], // exact same wanted
    };

    expect(scoreCandidateMatch(userA, sharedOnly).score).toBe(0);

    const mutualBase: MatchUserInput = {
      id: 4,
      handle: 'kwame_base',
      offeredSkills: [NODE],
      wantedSkills: [REACT],
    };
    const mutualPlusShared: MatchUserInput = {
      id: 5,
      handle: 'kwame_shared',
      offeredSkills: [NODE, HTML, CSS], // HTML & CSS are also offered by A
      wantedSkills: [REACT],
    };

    expect(scoreCandidateMatch(userA, mutualPlusShared).score).toBe(
      scoreCandidateMatch(userA, mutualBase).score,
    );
  });

  it('scores mutual two-way exchange strictly higher than one-sided exchange', () => {
    const oneWayFullForward: MatchUserInput = {
      id: 6,
      handle: 'mentor_only',
      offeredSkills: [NODE, SQL], // covers 100% of A's wanted skills
      wantedSkills: [FIGMA], // A cannot teach Figma
    };

    const mutualPartner: MatchUserInput = {
      id: 7,
      handle: 'mutual_partner',
      offeredSkills: [NODE], // covers 50% of A's wanted skills
      wantedSkills: [REACT], // A CAN teach React
    };

    const oneWayResult = scoreCandidateMatch(userA, oneWayFullForward);
    const mutualResult = scoreCandidateMatch(userA, mutualPartner);

    expect(mutualResult.isMutual).toBe(true);
    expect(oneWayResult.isMutual).toBe(false);
    expect(mutualResult.score).toBeGreaterThan(oneWayResult.score);
    expect(mutualResult.explanation).toContain('Mutual skill swap');
    expect(mutualResult.explanation).toContain('@mutual_partner');
  });

  it('rewards higher coverage of current user wanted skills and sorts descending', () => {
    const partialMutual: MatchUserInput = {
      id: 8,
      handle: 'partial_match',
      experience_level: 'beginner',
      offeredSkills: [NODE],
      wantedSkills: [REACT],
    };

    const fullMutual: MatchUserInput = {
      id: 9,
      handle: 'strong_match',
      experience_level: 'advanced',
      offeredSkills: [NODE, SQL],
      wantedSkills: [REACT, JS],
    };

    const ranked = rankMatchesForUser(userA, [partialMutual, fullMutual]);
    expect(ranked).toHaveLength(2);
    expect(ranked[0].candidate.handle).toBe('strong_match');
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);

    // Filter by level and skill
    const filtered = rankMatchesForUser(userA, [partialMutual, fullMutual], {
      level: 'advanced',
      skillId: SQL.id,
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].candidate.handle).toBe('strong_match');
  });
});
