import { HealthRepository, pgHealthRepository } from './health.repository';

export interface HealthStatus {
  status: 'ok' | 'degraded';
  service: string;
  database: 'connected' | 'disconnected';
  timestamp: string;
}

export async function checkSystemHealth(
  repo: HealthRepository = pgHealthRepository,
): Promise<HealthStatus> {
  try {
    const dbOk = await repo.pingDatabase();
    return {
      status: dbOk ? 'ok' : 'degraded',
      service: 'skillswap-africa-api',
      database: dbOk ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    };
  } catch {
    return {
      status: 'degraded',
      service: 'skillswap-africa-api',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    };
  }
}
