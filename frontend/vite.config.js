import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// وقت التطوير: الفرونت على 5173 وبيكلم الباك على 5050
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://127.0.0.1:5050' },
  },
});
