import { createApp } from "vue";
import App from "./App.vue";
import router from "./router/index.js";
import { createPinia } from "pinia";
import Toast from "vue-toastification";
import "vue-toastification/dist/index.css";
import './assets/main.css';
import axios from './plugins/axios';
import { FontAwesomeIcon } from './plugins/fontawesome';
import authService from './services/auth.service';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';

console.log('=== DÉMARRAGE DE L\'APPLICATION ===');
const VITE_API_URL = 'http://localhost:8000/api/v1';
const VITE_API_TIMEOUT = '30000';
const VITE_WITH_CREDENTIALS = 'true';
const VITE_MOCK_API = 'true';

// Rendre disponible globalement
window.VITE_MOCK_API = VITE_MOCK_API;
console.log('Mode mock activé:', VITE_MOCK_API === 'true');

// Configuration globale d'Axios
axios.defaults.baseURL = VITE_API_URL || 'http://localhost:8000/api/v1';
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';
axios.defaults.timeout = parseInt(VITE_API_TIMEOUT || 30000);
axios.defaults.withCredentials = VITE_WITH_CREDENTIALS === 'true';

// Intercepteur pour gérer les tokens automatiquement
axios.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => {
    console.error('Erreur dans l\'intercepteur de requête:', error);
    return Promise.reject(error);
  }
);

// Gestion des erreurs globales d'Axios
axios.interceptors.response.use(
  response => response,
  error => {
    console.error('=== ERREUR API DÉTECTÉE ===');
    console.error('URL:', error.config?.url);
    console.error('Méthode:', error.config?.method?.toUpperCase());
    console.error('Status:', error.response?.status);
    console.error('Message:', error.message);
    console.error('Headers:', error.config?.headers);
    console.error('Data envoyée:', error.config?.data);
    console.error('=== FIN ERREUR API ===');

    // Debug spécifique pour la création de tenant
    if (error.config?.url.includes('/tenants') && error.config?.method === 'post') {
      console.log('Interception d\'une erreur lors de la création d\'un tenant');
      console.log('Mode mock est actif:', VITE_MOCK_API === 'true');
    }

    // Gestion des erreurs d'authentification
    if (error.response?.status === 401) {
      console.warn('Erreur d\'authentification détectée - Redirection vers la page de connexion');
      localStorage.removeItem('token');
      router.push('/login');
    }

    // Mode mock pour les erreurs 404 et 500
    if (VITE_MOCK_API === 'true' && (error.response?.status === 404 || error.response?.status === 500)) {
      console.warn(`Erreur ${error.response?.status} détectée:`, error.config?.url);
      console.log('Mode mock activé - Retour de données simulées');
      
      // Création d'un tenant (POST /tenants)
      if (error.config?.url.includes('/tenants') && error.config?.method === 'post') {
        console.log('Création d\'un tenant en mode mock');
        try {
          const tenantData = JSON.parse(error.config.data);
          const mockResponse = {
            id: Date.now(),
            ...tenantData,
            created_at: new Date().toISOString()
          };
          console.log('Données simulées pour la création du tenant:', mockResponse);
          return Promise.resolve({ data: mockResponse });
        } catch (e) {
          console.error('Erreur lors du parsing des données du tenant:', e);
        }
      }
      
      // Retourner des données fictives selon le type de requête pour GET /tenants
      if (error.config?.url.includes('/tenants') && error.config?.method === 'get') {
        return Promise.resolve({ 
          data: {
            data: [
              {
                id: 1,
                name: 'Restaurant Paris',
                email: 'paris@example.com',
                phone: '+33 1 23 45 67 89',
                address: '123 Rue de Paris, 75001 Paris',
                description: 'Restaurant français à Paris',
                status: 'active',
                created_at: new Date().toISOString()
              },
              {
                id: 2,
                name: 'Bistro Lyon',
                email: 'lyon@example.com',
                phone: '+33 4 56 78 90 12',
                address: '456 Avenue de Lyon, 69001 Lyon',
                description: 'Bistro traditionnel à Lyon',
                status: 'active',
                created_at: new Date().toISOString()
              },
              {
                id: 3,
                name: 'Café Marseille',
                email: 'marseille@example.com',
                phone: '+33 4 91 23 45 67',
                address: '789 Boulevard de Marseille, 13001 Marseille',
                description: 'Café méditerranéen à Marseille',
                status: 'inactive',
                created_at: new Date().toISOString()
              }
            ]
          }
        });
      }
      
      // Pour les autres types de requêtes
      return Promise.resolve({ data: [] });
    }

    return Promise.reject(error);
  }
);

// Vérifier que router est correctement défini
console.log('Router chargé:', !!router);
console.log('Routes disponibles:', router.getRoutes().map(route => route.path));
console.log('Mode d\'historique:', router.options.history ? 'history' : 'hash');

// Création et configuration de l'application
const app = createApp(App);

// Création et initialisation de Pinia
const pinia = createPinia();
app.use(pinia);

// Configuration d'Element Plus
app.use(ElementPlus);

// Configuration de FontAwesome
app.component('font-awesome-icon', FontAwesomeIcon);

// Configuration de Toast
app.use(Toast, {
  transition: "Vue-Toastification__bounce",
  maxToasts: 5,
  newestOnTop: true
});

// Configuration des propriétés globales
app.config.globalProperties.$axios = axios;
app.config.globalProperties.$auth = authService;
app.config.globalProperties.$appVersion = process.env.VUE_APP_VERSION || '1.0.0';

// Configuration de la gestion des erreurs globales
app.config.errorHandler = (err, vm, info) => {
  console.error('Erreur Vue globale:', {
    error: err,
    component: vm?.$options?.name || 'Unknown',
    info: info
  });
};

// Utilisation du router
app.use(router);

// Montage de l'application
app.mount("#app");

console.log('Application initialisée avec succès');

// Gestion de l'état de connexion
window.addEventListener('online', () => {
  console.log('Application connectée au réseau');
});

window.addEventListener('offline', () => {
  console.log('Application déconnectée du réseau');
});

// Debug pour vérifier la configuration du router
console.log('Routes disponibles:', router.getRoutes().map(route => route.path));

// Log pour confirmer le démarrage de l'application
console.log('Application démarrée en mode:', process.env.NODE_ENV);
console.log('API Mock activé:', VITE_MOCK_API === 'true');
console.log('=== APPLICATION PRÊTE ===');
