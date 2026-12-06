import { closePool } from '../config/db';
import { runExternalOpportunitiesImport } from './opportunities.service';

runExternalOpportunitiesImport()
  .then(async (result) => {
    console.log(
      `[import:jobs] Completed (${result.status}): fetched=${result.fetched}, imported=${result.imported} from ${result.source}`,
    );
    await closePool();
  })
  .catch(async (err) => {
    console.error('[import:jobs] Unexpected error:', err instanceof Error ? err.message : err);
    await closePool();
    process.exit(1);
  });
