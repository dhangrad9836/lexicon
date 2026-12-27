import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base lets the same build work on a GitHub Pages project site
// (username.github.io/repo-name/) or a custom domain.
export default defineConfig({
  plugins: [react()],
  base: './',
});
