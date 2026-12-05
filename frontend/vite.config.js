// vite.config.js - build tool settings
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// react() lets Vite read JSX files, tailwindcss() turns on Tailwind styles
export default defineConfig({
  plugins: [react(), tailwindcss()],
});