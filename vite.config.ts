import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5175,
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('/three/') || id.includes('\\three\\')) {
            return 'three-vendor';
          }
          if (
            id.includes('/react/') ||
            id.includes('\\react\\') ||
            id.includes('/react-dom/') ||
            id.includes('\\react-dom\\') ||
            id.includes('/scheduler/') ||
            id.includes('\\scheduler\\')
          ) {
            return 'react-vendor';
          }
          if (
            id.includes('/framer-motion/') ||
            id.includes('\\framer-motion\\') ||
            id.includes('/gsap/') ||
            id.includes('\\gsap\\') ||
            id.includes('/lenis/') ||
            id.includes('\\lenis\\')
          ) {
            return 'motion-vendor';
          }
        },
      },
    },
  },
})
