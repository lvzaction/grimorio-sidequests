/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// Nome do repositório no GitHub: o site fica em https://<usuario>.github.io/grimorio-sidequests/
const base = '/grimorio-sidequests/'

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      pwaAssets: { config: true, overrideManifestIcons: true },
      manifest: {
        name: 'Grimório de Side Quests',
        short_name: 'Grimório',
        description: 'Uma side quest por dia, num grimório de tinta.',
        lang: 'pt-BR',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#e3d0a2',
        theme_color: '#2f2216',
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
        // A fonte japonesa vem em ~100 pedaços; só os usados são baixados e guardados.
        globIgnores: ['**/noto-serif-jp-*'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.includes('/assets/noto-serif-jp-'),
            handler: 'CacheFirst',
            options: { cacheName: 'fonte-jp', expiration: { maxEntries: 60 } },
          },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
})
