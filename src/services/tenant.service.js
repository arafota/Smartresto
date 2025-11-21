import { useToast } from 'vue-toastification';
import apiService from '@/services/api.service';
import axios from 'axios';

const toast = useToast();

/**
 * Service pour la gestion des tenants
 */
class TenantService {
  constructor() {
    // Récupération de l'URL de l'API depuis les variables d'environnement
    const apiUrl = process.env.VITE_API_URL || 'http://localhost:8000/api/v1';
    
    this.api = axios.create({
      baseURL: apiUrl,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    // Ajouter un intercepteur pour les requêtes
    this.api.interceptors.request.use(
      config => {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    // Ajouter un intercepteur pour les réponses
    this.api.interceptors.response.use(
      response => response,
      error => {
        if (error.response && error.response.status === 401) {
          // Rediriger vers la page de connexion si non authentifié
          localStorage.removeItem('token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Récupère tous les tenants
   * @returns {Promise} Promesse contenant les données des tenants
   */
  async getAll() {
    try {
      const response = await this.api.get('/tenants');
      
      // Vérifier si la réponse contient des données
      if (!response.data) {
        throw new Error('Aucune donnée reçue du serveur');
      }

      // Traiter les différents formats de réponse possibles
      const tenants = Array.isArray(response.data) 
        ? response.data 
        : response.data.data || [];

      return {
        success: true,
        data: tenants
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des tenants:', error);
      
      // Gestion spécifique des erreurs 401
      if (error.response?.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
        return {
          success: false,
          error: 'Session expirée',
          data: []
        };
      }

      // Gestion des erreurs de réseau
      if (!error.response) {
        toast.error('Erreur de connexion au serveur');
        return {
          success: false,
          error: 'Erreur de connexion',
          data: []
        };
      }

      // Gestion des autres erreurs
      toast.error('Erreur lors de la récupération des tenants');
      return {
        success: false,
        error: error.response?.data?.message || error.message,
        data: []
      };
    }
  }

  /**
   * Récupère un tenant par son ID
   * @param {string|number} id Identifiant du tenant
   * @returns {Promise} Promesse contenant les données du tenant
   */
  async getById(id) {
    try {
      const response = await this.api.get(`/tenants/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération du tenant:', error);
      toast.error('Erreur lors de la récupération du tenant');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée un nouveau tenant
   * @param {Object} data Données du tenant
   * @returns {Promise} Promesse contenant les données du tenant créé
   */
  async create(tenantData) {
    try {
      const response = await this.api.post('/tenants', tenantData);
      toast.success('Tenant créé avec succès');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la création du tenant:', error);
      if (error.response && error.response.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
        throw new Error('Session expirée');
      }
      toast.error('Erreur lors de la création du tenant');
      throw error;
    }
  }

  /**
   * Crée un nouveau tenant avec des informations de diagnostic détaillées
   * @param {Object} data - Données du tenant à créer
   * @returns {Promise} Promesse contenant le résultat et les diagnostics
   */
  async createWithDebug(tenantData) {
    try {
      const response = await this.api.post('/tenants', tenantData);
      return {
        success: true,
        data: response.data,
        diagnostics: {
          requestData: tenantData,
          response: response.data,
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      console.error('Erreur en mode debug:', error);
      return {
        success: false,
        error: error.message,
        diagnostics: {
          requestData: tenantData,
          error: error.response?.data || error.message,
          timestamp: new Date().toISOString()
        }
      };
    }
  }

  /**
   * Met à jour un tenant existant
   * @param {string|number} id Identifiant du tenant
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données du tenant mis à jour
   */
  async update(id, tenantData) {
    try {
      const response = await this.api.put(`/tenants/${id}`, tenantData);
      toast.success('Tenant mis à jour avec succès');
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la mise à jour du tenant:', error);
      if (error.response && error.response.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
        throw new Error('Session expirée');
      }
      toast.error('Erreur lors de la mise à jour du tenant');
      throw error;
    }
  }

  /**
   * Supprime un tenant
   * @param {string|number} id Identifiant du tenant
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      await this.api.delete(`/tenants/${id}`);
      return {
        success: true
      };
    } catch (error) {
      console.error('Erreur lors de la suppression du tenant:', error);
      if (error.response && error.response.status === 401) {
        toast.error('Session expirée. Veuillez vous reconnecter.');
        throw new Error('Session expirée');
      }
      throw error;
    }
  }

  /**
   * Met à jour les paramètres d'un tenant
   * @param {string|number} id Identifiant du tenant
   * @param {Object} settings Paramètres à mettre à jour
   * @returns {Promise} Promesse contenant les données du tenant mis à jour
   */
  async updateSettings(id, settings) {
    try {
      const response = await apiService.tenants.updateSettings(id, settings);
      
      // Afficher une notification de succès
      toast.success('Paramètres du tenant mis à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour des paramètres du tenant ${id}:`, error);
      this.handleError(error, 'Erreur lors de la mise à jour des paramètres du tenant');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère les analytics d'un tenant
   * @param {string|number} id Identifiant du tenant
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les analytics du tenant
   */
  async getAnalytics(id, params = {}) {
    try {
      const response = await apiService.tenants.getAnalytics(id, params);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération des analytics du tenant ${id}:`, error);
      this.handleError(error, 'Erreur lors de la récupération des analytics du tenant');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Méthode de diagnostic pour tester la connexion au backend Laravel
   * @returns {Promise} Résultat du diagnostic
   */
  async testBackendConnection() {
    try {
      // Test simple de disponibilité
      console.log('Test de disponibilité du backend...');
      const healthResponse = await axios.get('http://localhost:8000/api/health-check', {
        timeout: 5000,
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }).catch(e => ({ status: e.response?.status || 0, data: e.message }));
      
      console.log('Résultat du health check:', healthResponse.status, healthResponse.data);
      
      // Test des routes disponibles
      console.log('Test des routes API disponibles...');
      const routesResponse = await axios.options('http://localhost:8000/api/v1/tenants', {
        timeout: 5000,
        headers: {
          'Accept': 'application/json',
          'X-Requested-With': 'XMLHttpRequest'
        }
      }).catch(e => ({ status: e.response?.status || 0, data: e.message }));
      
      console.log('Routes disponibles:', routesResponse.status, routesResponse.headers);
      
      return {
        success: true,
        healthCheck: healthResponse,
        routesCheck: routesResponse
      };
    } catch (error) {
      console.error('Erreur lors du diagnostic de connexion:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Gère les erreurs courantes et affiche des notifications appropriées
   * @param {Error} error L'erreur à traiter
   * @param {string} defaultMessage Message d'erreur par défaut
   */
  handleError(error, defaultMessage = 'Une erreur est survenue') {
    if (error.response) {
      const { status, data } = error.response;
      
      // Erreurs de validation (422)
      if (status === 422 && data.errors) {
        const errorMessages = [];
        for (const field in data.errors) {
          errorMessages.push(...data.errors[field]);
        }
        
        if (errorMessages.length > 0) {
          // Afficher le premier message d'erreur de validation
          toast.error(`Validation échouée: ${errorMessages[0]}`);
        } else {
          toast.error('Validation échouée. Veuillez vérifier vos données.');
        }
        return;
      }
      
      // Autres erreurs HTTP avec message
      if (data && data.message) {
        toast.error(`Erreur (${status}): ${data.message}`);
        return;
      }
    }
    
    // Message d'erreur par défaut
    toast.error(defaultMessage);
  }

  // Méthode pour ajouter un tenant localement (pour le développement)
  async addTenantLocally(tenantData) {
    return {
      success: true,
      data: {
        ...tenantData,
        id: Date.now(), // ID temporaire
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }
    };
  }
}

// Exécuter le diagnostic au chargement du service
const tenantService = new TenantService();
// tenantService.testBackendConnection().then(result => {
//   console.log('Résultat du diagnostic de connexion:', result);
// });

export default tenantService; 