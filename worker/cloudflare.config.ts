import { bindings, defineConfig } from 'cf/config';
import * as entrypoint from './index.js' with { type: 'cf-worker' };

export default defineConfig({
  worker: { name: 'tesmp-oyuncu', entrypoint, compatibilityDate: '2026-12-08', workersDev: true, env: { ADLAR: bindings.kv(), YORUM: bindings.d1({ name: 'tesmp-yorum' }), HIZ: bindings.rateLimit({ namespace: '1001', simple: { limit: 3, period: 60 } }), YONETICI: bindings.secret() } },
});
