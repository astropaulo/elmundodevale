import { cpSync, existsSync, readdirSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const publicDirectory = fileURLToPath(new URL('./public', import.meta.url))
const demoDirectory = join(publicDirectory, 'media')
const demoFiles = existsSync(demoDirectory) ? readdirSync(demoDirectory) : []

const publishedPhoto = name => /^[a-z0-9-]+\.webp$/i.test(name)

export default defineConfig(({ command }) => ({
  base: './',
  define: {
    __DEMO_MEDIA_FILES__: JSON.stringify(command === 'build' ? demoFiles.filter(publishedPhoto) : demoFiles),
  },
  esbuild: { jsx: 'automatic' },
  server: { host: '127.0.0.1' },
  build: { copyPublicDir: false },
  plugins: [{
    name: 'publish-webp-demo-assets',
    apply: 'build',
    writeBundle({ dir, file }) {
      const destination = dir ?? dirname(file)
      cpSync(publicDirectory, destination, {
        recursive: true,
        filter(source) {
          const path = relative(publicDirectory, source)
          if (!path.startsWith(`media${sep}`)) return true
          return publishedPhoto(path.slice(`media${sep}`.length))
        },
      })
    },
  }],
}))
