import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages hosts project sites under /<repo-name>/, so built asset URLs
  // must start with /kodiset-app/. Local dev (`npm run dev`) stays at /.
  base: command === 'build' ? '/kodiset-app/' : '/',
  plugins: [react()],
}))
