<template>
  <div id="app" :class="{ 'auth-layout': isAuthRoute }">
    <TheNavbar v-if="!isAuthRoute" />

    <main :class="{ 'main-content': !isAuthRoute }">
      <router-view v-slot="{ Component }">
        <transition name="fade" mode="out-in">
          <component :is="Component" :key="$route.fullPath" ref="currentPage" />
        </transition>
      </router-view>
    </main>
    <div v-if="loading" class="global-loading">
      <div class="spinner"></div>
    </div>
    
    <!-- Indicateur d'état du serveur -->
    <AppHealthIndicator v-if="showHealthIndicator" />
  </div>
</template>

<script>
import TheNavbar from '@/components/theNavbar.vue'
import AppHealthIndicator from '@/components/AppHealthIndicator.vue'
import authService from '@/services/auth.service';
import axios from 'axios';
const VITE_APP_ENV = 'development';

export default {
  name: 'App',
  components: {
    TheNavbar,
    AppHealthIndicator
  },
  data() {
    return {
      loading: false,
      showDebugNav: VITE_APP_ENV === 'development',
      showHealthIndicator: true // Peut être désactivé par configuration
    };
  },
  computed: {
    isAuthRoute() {
      return this.$route.meta.hideNavbar || 
        this.$route.path === '/login' || 
        this.$route.path === '/register'
    },
    isAuthenticated() {
      return authService.isAuthenticated();
    }
  },
  created() {
    console.log('App component created');
    console.log('Environnement:', VITE_APP_ENV);
    
    // Vérification du token au démarrage de l'application
    const token = localStorage.getItem('token');
    if (token) {
      console.log('Token trouvé au démarrage de l\'application');
      authService.setAuthHeader(token);
    } else {
      console.log('Aucun token trouvé au démarrage');
    }

    // Intercepteurs pour afficher/masquer le loader global
    axios.interceptors.request.use(
      config => {
        console.log('Requête interceptée:', config.url);
        // Ne pas afficher le loader pour les requêtes de santé
        if (!config.url.includes('health')) {
          this.loading = true;
        }
        return config;
      },
      error => {
        console.error('Erreur de requête:', error);
        this.loading = false;
        return Promise.reject(error);
      }
    );

    axios.interceptors.response.use(
      response => {
        console.log('Réponse interceptée:', response.config.url);
        // Ne pas afficher le loader pour les réponses de santé
        if (!response.config.url.includes('health')) {
          this.loading = false;
        }
        return response;
      },
      error => {
        console.error('Erreur de réponse:', error);
        this.loading = false;
        return Promise.reject(error);
      }
    );
  },
  methods: {
    logout() {
      console.log('Déconnexion...');
      authService.logout();
      this.$router.push('/login');
    },
    refreshPage() {
      console.log('Rafraîchissement de la page actuelle');
      const currentPage = this.$refs.currentPage;
      if (currentPage && typeof currentPage.refreshPageData === 'function') {
        currentPage.refreshPageData();
      } else if (currentPage && typeof currentPage.initializePageData === 'function') {
        currentPage.initializePageData();
      } 
    }
  }
};
</script>

<style>
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;
  background-color: #f8f9fa;
}

#app {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  padding-top: 60px; /* Hauteur de la navbar */
  padding-bottom: 30px;
  width: 100%;
  max-width: 1400px;
  margin: 0 auto;
}

.container-fluid {
  width: 100%;
  padding-right: 15px;
  padding-left: 15px;
  margin-right: auto;
  margin-left: auto;
}

/* Animation de transition entre les pages */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Styles de base pour les formulaires */
input, select, textarea, button {
  font-family: inherit;
}

a {
  text-decoration: none;
  color: #2196F3;
}

a:hover {
  text-decoration: underline;
}

/* Utilitaires */
.text-center {
  text-align: center;
}

.mt-3 {
  margin-top: 1rem;
}

.mb-3 {
  margin-bottom: 1rem;
}

.p-3 {
  padding: 1rem;
}

@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Poppins', sans-serif;
  background-color: #f8fafc;
  color: #334155;
  line-height: 1.6;
}

.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.router-link-active {
  font-weight: bold;
}

/* Classes d'utilité courantes */
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 15px;
}

.card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 20px;
  margin-bottom: 20px;
}

.btn {
  display: inline-block;
  padding: 8px 16px;
  background: #2196f3;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.2s;
}

.btn:hover {
  background: #1976d2;
}

.btn-secondary {
  background: #64748b;
}

.btn-secondary:hover {
  background: #475569;
}

.btn-danger {
  background: #ef4444;
}

.btn-danger:hover {
  background: #dc2626;
}

/* Responsive */
@media (max-width: 768px) {
  .container {
    padding: 0 10px;
  }
}

.global-loading {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(255, 255, 255, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 5px solid rgba(0, 123, 255, 0.2);
  border-top: 5px solid #007bff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.debug-nav {
  background-color: #f8f9fa;
  padding: 10px 0;
  border-bottom: 1px solid #ddd;
}

.debug-nav ul {
  display: flex;
  list-style: none;
  margin: 0;
  padding: 0;
  justify-content: center;
}

.debug-nav li {
  margin: 0 15px;
}

.debug-nav a {
  color: #4CAF50;
  text-decoration: none;
  font-weight: 600;
}

.debug-nav a.router-link-exact-active {
  color: #388E3C;
  border-bottom: 2px solid #388E3C;
}

.debug-nav button {
  background: none;
  border: none;
  cursor: pointer;
  color: #f44336;
  font-weight: 600;
}
</style>
