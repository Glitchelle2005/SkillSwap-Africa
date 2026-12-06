import { runExternalOpportunitiesImport } from '../opportunities.service';
import { matchExternalSkillsToCatalog } from './remotive.adapter';

describe('remotive.adapter & importer graceful degradation', () => {
  const catalog = [
    { id: 1, name: 'React', category: 'Web Development' },
    { id: 2, name: 'Node.js', category: 'Web Development' },
    { id: 3, name: 'PostgreSQL', category: 'Data' },
    { id: 4, name: 'UI/UX Design', category: 'Design' },
  ];

  it('maps direct skill tags, aliases, and title keywords without duplicates', () => {
    const matched = matchExternalSkillsToCatalog(
      {
        title: 'Senior React & PostgreSQL Engineer',
        rawTags: ['reactjs', 'nodejs', 'ux', 'unknown-tag'],
      },
      catalog,
    );

    expect(matched.sort()).toEqual([1, 2, 3, 4]);
  });

  it('degrades gracefully without crashing when external API fails', async () => {
    const failingAdapter = {
      name: 'remotive-mock',
      fetchListings: async () => {
        throw new Error('ENOTFOUND remotive.com');
      },
    };

    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    const res = await runExternalOpportunitiesImport(failingAdapter);
    warnSpy.mockRestore();

    expect(res.status).toBe('degraded_unreachable');
    expect(res.imported).toBe(0);
  });
});
