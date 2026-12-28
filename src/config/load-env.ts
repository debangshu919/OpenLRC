import { config as loadDotenv } from 'dotenv';
import { parseEnv, type Env } from './env.schema';

let dotenvLoaded = false;

export function loadEnv(): Env {
  if (!dotenvLoaded) {
    loadDotenv({ quiet: true });
    dotenvLoaded = true;
  }

  return parseEnv(process.env);
}
