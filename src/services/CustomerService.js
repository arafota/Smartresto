import axios from 'axios'
import { useToast } from 'vue-toastification';

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';
const toast = useToast();

export class CustomerService {
  constructor() {
    this.axios = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    // Ajouter l'intercepteur pour le token d'authentification
    this.axios.interceptors.request.use(config => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  /**
   * Récupère tous les clients
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des clients
   */
  async getAllCustomers(params = {}) {
    try {
      const response = await this.axios.get('/customers', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des clients:', error);
      this.handleError(error, 'Erreur lors de la récupération des clients');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère un client par son ID
   * @param {string|number} id Identifiant du client
   * @returns {Promise} Promesse contenant les données du client
   */
  async getCustomerById(id) {
    try {
      const response = await this.axios.get(`/customers/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération du client ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération du client ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée un nouveau client
   * @param {Object} data Données du client à créer
   * @returns {Promise} Promesse contenant le client créé
   */
  async createCustomer(data) {
    try {
      console.log('🔄 Tentative de création d\'un client avec les données:', data);
      
      const response = await this.axios.post('/customers', data);
      console.log('✅ Client créé avec succès:', response.data);
      
      // Afficher une notification de succès
      toast.success('Client ajouté avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erreur lors de la création du client:', error);
      this.handleError(error, 'Erreur lors de la création du client');
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Met à jour un client existant
   * @param {string|number} id Identifiant du client
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données du client mis à jour
   */
  async updateCustomer(id, data) {
    try {
      const response = await this.axios.put(`/customers/${id}`, data);
      
      // Afficher une notification de succès
      toast.success('Client mis à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du client ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour du client`);
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Supprime un client
   * @param {string|number} id Identifiant du client
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async deleteCustomer(id) {
    try {
      const response = await this.axios.delete(`/customers/${id}`);
      
      // Afficher une notification de succès
      toast.success('Client supprimé avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la suppression du client ${id}:`, error);
      this.handleError(error, `Erreur lors de la suppression du client`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère les commandes d'un client
   * @param {string|number} customerId Identifiant du client
   * @returns {Promise} Promesse contenant les commandes du client
   */
  async getCustomerOrders(customerId) {
    try {
      const response = await this.axios.get(`/customers/${customerId}/orders`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération des commandes du client ${customerId}:`, error);
      this.handleError(error, `Erreur lors de la récupération des commandes du client`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère les points de fidélité d'un client
   * @param {string|number} customerId Identifiant du client
   * @returns {Promise} Promesse contenant les points de fidélité du client
   */
  async getCustomerLoyaltyPoints(customerId) {
    try {
      const response = await this.axios.get(`/customers/${customerId}/loyalty-points`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération des points de fidélité du client ${customerId}:`, error);
      this.handleError(error, `Erreur lors de la récupération des points de fidélité`);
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
}

export default new CustomerService(); 