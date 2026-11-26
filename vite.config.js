import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('src/data/questions.json')) return 'questions-bank';
          if (id.includes('node_modules/recharts') || id.includes('node_modules/d3-')) return 'recharts';
          if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) return 'react-core';
        },
      },
    },
  },
})
