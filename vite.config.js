// vite.config.js
// Ce fichier configure Vite, le bundler qui compile et sert le projet.
// Sans ce fichier, Vite ne saurait pas que le projet utilise React.

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react' // Plugin qui active le support JSX + React

export default defineConfig({
  plugins: [react()], // Active la compilation JSX → JavaScript compréhensible par le navigateur
})
