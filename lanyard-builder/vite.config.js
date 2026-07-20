import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  assetsInclude: ['**/*.glb'],
  build: {
    rollupOptions: {
      output: {
        entryFileNames: 'lanyard-bundle.js',
        assetFileNames: 'assets/[name][extname]',
      },
    },
  },
})
