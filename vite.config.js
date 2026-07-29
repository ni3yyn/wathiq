import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/', 
  server: {
    host: "0.0.0.0",
    port: 3000
  },
  build: {
    minify: 'esbuild',
    sourcemap: false, // Disabled to prevent source code exposure in DevTools
    cssCodeSplit: true,
    chunkSizeWarningLimit: 1500,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // 1. Keep your large custom databases separate
          if (id.includes('alloilsdb') || id.includes('marketingclaimsdb')) {
            return 'db-assets';
          }

          // 2. Strict Vendor Chunking
          if (id.includes('node_modules')) {
            // Core React Ecosystem + UI Icons (Must stay together to prevent createContext errors)
            if (
              id.includes('/node_modules/react/') ||
              id.includes('/node_modules/react-dom/') ||
              id.includes('/node_modules/scheduler/') ||
              id.includes('/node_modules/lucide-react/')
            ) {
              return 'vendor-core';
            }

            // Firebase SDK
            if (id.includes('firebase')) {
              return 'vendor-firebase';
            }

            // Export & Canvas Tools
            if (id.includes('html2canvas') || id.includes('dompurify') || id.includes('purify')) {
              return 'vendor-export';
            }

            // All other third-party libraries
            return 'vendor-libs';
          }
        }
      }
    }
  }
});