import { existsSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

const demoDirectory = new URL('./public/media/', import.meta.url)
const demoFiles = existsSync(demoDirectory) ? readdirSync(demoDirectory) : []

export default defineConfig({
  base: './',
  define: { __LOCAL_DEMO_FILES__: JSON.stringify(demoFiles) },
  esbuild: { jsx: 'automatic' },
  server: { host: '127.0.0.1' },
})
