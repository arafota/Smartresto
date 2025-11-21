import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

// URL du backend Laravel
const LARAVEL_BACKEND_URL = 'http://127.0.0.1:8000';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    vue(),
  ],
  
  // Résolution des alias pour les imports
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  
  // Configuration du serveur de développement
  server: {
    port: 8000,
    open: true,
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true
    },
    
    proxy: {
      '/api/v1': {
        target: LARAVEL_BACKEND_URL,
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path
      }
    }
  },
  
  build: {
    outDir: 'dist',
    sourcemap: true
  }
}) 