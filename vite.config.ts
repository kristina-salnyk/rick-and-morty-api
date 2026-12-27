import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset URLs, because GitHub Pages serves the site from /<repository>/.
  base: './',
  plugins: [react(), tailwindcss()],
})
