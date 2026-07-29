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
    cssCodeSplit: true, // Splits CSS per chunk for faster stylesheet loading
    chunkSizeWarningLimit: 1000, // Lower warning limit now that chunks are optimized
    rollupOptions: {
      output: {
        manualChunks(id) {
          // 1. Keep your large custom databases separate (Safe)
          if (id.includes('alloilsdb') || id.includes('marketingclaimsdb')) {
            return 'db-assets';
          }

          // 2. Third-Party Vendor Chunking (Eliminates the 2.2MB monolith)
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react';
            }
            if (id.includes('lucide-react')) {
              return 'vendor-lucide';
            }
            if (id.includes('firebase')) {
              return 'vendor-firebase';
            }
            if (id.includes('html2canvas') || id.includes('dompurify') || id.includes('purify')) {
              return 'vendor-export';
            }
            return 'vendor-libs'; // All other small npm packages
          }
        }
      }
    }
  }
});