import { defineConfig } from 'astro/config'
import vue from '@astrojs/vue'
import sitemap from '@astrojs/sitemap'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import { resolve, dirname } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  site: 'https://www.atmospheris.org',
  output: 'static',
  integrations: [
    vue(),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': resolve(__dirname, 'src'),
        'atmospheris': process.env.ATMOSPHERIS_PATH
          ? resolve(process.env.ATMOSPHERIS_PATH)
          : resolve(__dirname, '../atmospheris-js/dist/index.js'),
      },
    },
    ssr: {
      noExternal: ['three', 'chart.js'],
    },
  },
})
