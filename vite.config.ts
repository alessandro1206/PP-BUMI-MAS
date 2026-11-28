import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 3000,
    host: true,
    proxy: {
      '/api': {
        target: 'https://pp-bumi-mas-erp.pp-bumi-mas.workers.dev',
        changeOrigin: true
      }
    }
  }
});
