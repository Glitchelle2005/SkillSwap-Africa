import app from './app';
import { env } from './config/env';

app.listen(env.PORT, () => {
  console.log(`[SkillSwap Africa API] Listening on http://localhost:${env.PORT}`);
});
