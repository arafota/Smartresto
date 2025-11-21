import axios from 'axios';
// Imports inutilisés supprimés pour résoudre les erreurs ESLint
// import router from '@/router';
// import authService from '@/services/auth.service';

// Configuration de base pour Axios
const BACKEND_URL = 'http://127.0.0.1:8000';
const API_URL = `${BACKEND_URL}/api/v1`;
const API_TIMEOUT = 30000;
const VITE_APP_MOCK_API = 'false';

// Configuration d'Axios
const axiosInstance = axios.create({
    baseURL: API_URL,
    timeout: API_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest'
    },
    withCredentials: true
});

// Log pour confirmer la configuration
console.log('Axios initialisé avec baseURL:', API_URL);

// Mode démo/mock
const USE_MOCK = VITE_APP_MOCK_API === 'true';
console.log('Mode MOCK API:', USE_MOCK ? 'Activé' : 'Désactivé');

// Intercepteur pour ajouter le token d'authentification
axiosInstance.interceptors.request.use(
    config => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        console.log('Requête envoyée:', config.method.toUpperCase(), config.url, config.data);
        return config;
    },
    error => {
        console.error('Erreur lors de la préparation de la requête:', error);
        return Promise.reject(error);
    }
);

// Intercepteur pour gérer les erreurs
axiosInstance.interceptors.response.use(
    response => {
        console.log('Réponse reçue:', response.status, response.data);
        return response;
    },
    error => {
        console.error('Erreur de réponse:', error.response?.status, error.response?.data);
        if (error.response) {
            switch (error.response.status) {
                case 404:
                    console.error('Ressource non trouvée');
                    break;
                case 401:
                    console.error('Non autorisé');
                    break;
                case 422:
                    console.error('Erreur de validation:', error.response.data.errors);
                    break;
                default:
                    console.error('Erreur serveur:', error.response.data);
            }
        }
        return Promise.reject(error);
    }
);

/**
 * Fonction pour envoyer une requête directe sans passer par l'instance avec intercepteurs
 * Utile pour déboguer les problèmes d'API
 * @param {string} method - Méthode HTTP (get, post, put, delete, etc.)
 * @param {string} url - URL relative à l'API
 * @param {Object} data - Données à envoyer (pour POST, PUT)
 * @param {Object} options - Options supplémentaires pour axios
 * @returns {Promise} - Promesse avec la réponse
 */
export const sendDirectRequest = async (method, url, data = null, options = {}) => {
    const fullUrl = url.startsWith('http') ? url : `${API_URL}${url}`;
    
    console.log(`📡 Envoi direct (${method.toUpperCase()}) vers ${fullUrl}`);
    
    const requestOptions = {
        method: method.toLowerCase(),
        url: fullUrl,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
        ...options
    };
    
    // Ajouter les données pour les méthodes qui en ont besoin
    if (['post', 'put', 'patch'].includes(method.toLowerCase()) && data) {
        requestOptions.data = data;
    } else if (data) {
        requestOptions.params = data;
    }
    
    try {
        const response = await axios(requestOptions);
        console.log(`✅ Réponse directe reçue (${response.status}):`, response.data);
        return response;
    } catch (error) {
        console.error(`❌ Erreur lors de la requête directe:`, error.response?.status || error.message);
        throw error;
    }
};

/**
 * Fonction pour tester la connexion à l'API
 * @returns {Promise} Promesse avec le résultat du test
 */
export const testApiConnection = async () => {
    try {
        console.log('🔄 Test de connexion au backend...');
        const response = await axios.get(`${BACKEND_URL}/api/test`);
        console.log('✅ Connexion au backend réussie:', response.data);
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('❌ Échec de connexion au backend:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
};

/**
 * Fonction pour tester l'endpoint de santé
 * @returns {Promise} Promesse avec le résultat du test
 */
export const testHealthEndpoint = async () => {
    try {
        console.log('🏥 Test de l\'endpoint de santé...');
        const response = await axios.get(`${BACKEND_URL}/api/v1/health`);
        console.log('✅ Endpoint de santé OK:', response.data);
        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('❌ Échec du test de santé:', error.message);
        return {
            success: false,
            error: error.message
        };
    }
};

export default axiosInstance; 