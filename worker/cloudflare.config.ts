import { defineConfig } from 'cf/config';
import * as entrypoint from './index.js' with { type: 'cf-worker' };

export default defineConfig({
  worker: { name: 'tesmp-oyuncu', entrypoint, compatibilityDate: '2026-12-08', workersDev: true },
});
