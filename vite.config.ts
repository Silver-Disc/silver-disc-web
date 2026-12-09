import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: '/silver-disc-web/',
  plugins: [react(), tailwindcss()],
  build: {
    target: 'safari16',
    cssTarget: 'safari16',
    sourcemap: true,
  },
});
