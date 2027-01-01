import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }

export default defineConfig({
  worker: {
    name: 'api',
    compatibilityDate: '2026-12-17',
    entrypoint,
    env: {
      DB: bindings.d1({ name: 'aivo-auth', id: 'fe3a97ad-89ac-4edf-8515-83d641e1a776' }),
      EMAIL: bindings.sendEmail(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.text('http://localhost:8787'),
      WEB_APP_URL: bindings.text('http://localhost:5188'),
      AUTH_OTP_FROM: bindings.text('noreply@example.com'),
    },
  },
})
