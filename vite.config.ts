import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    target: 'es2022',
    assetsInlineLimit: 0,
    rollupOptions: {
      output: { manualChunks: { three: ['three'] } },
    },
  },
})
