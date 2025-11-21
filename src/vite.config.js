import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// URL du backend Laravel
const LARAVEL_BACKEND_URL = 'http://localhost:8000';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [vue()],
  
  // Résolution des alias pour les imports
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  
  // Configuration du serveur de développement
  server: {
    port: 8000, // Utiliser le port 8080 pour le frontend
    open: true, // Ouvrir automatiquement le navigateur
    cors: true, // Autoriser les requêtes CORS
    
    // Configuration du proxy pour rediriger les requêtes API vers le backend Laravel
    proxy: {
      // Rediriger toutes les requêtes /api vers le backend Laravel
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false
      },
      // Rediriger les requêtes v1 API vers le backend Laravel
      '/v1': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        secure: false
      }
    }
  },
  
  // Options de build
  build: {
    outDir: 'dist', // Dossier de sortie des fichiers compilés
    sourcemap: true // Générer des sourcemaps pour le débogage
  }
}) 