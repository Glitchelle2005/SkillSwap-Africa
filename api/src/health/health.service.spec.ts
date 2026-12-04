import { checkSystemHealth } from './health.service';

describe('checkSystemHealth (pure service)', () => {
  it('returns status ok when database ping succeeds', async () => {
    const result = await checkSystemHealth({
      pingDatabase: async () => true,
    });

    expect(result.status).toBe('ok');
    expect(result.database).toBe('connected');
    expect(result.service).toBe('skillswap-africa-api');
  });

  it('returns status degraded when database ping throws', async () => {
    const result = await checkSystemHealth({
      pingDatabase: async () => {
        throw new Error('Connection refused');
      },
    });

    expect(result.status).toBe('degraded');
    expect(result.database).toBe('disconnected');
  });
});
