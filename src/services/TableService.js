import axios from 'axios'
import { useToast } from 'vue-toastification';

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';
const toast = useToast();

export class TableService {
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
   * Récupère toutes les tables
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des tables
   */
  async getAllTables(params = {}) {
    try {
      const response = await this.axios.get('/tables', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des tables:', error);
      this.handleError(error, 'Erreur lors de la récupération des tables');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère une table par son ID
   * @param {string|number} id Identifiant de la table
   * @returns {Promise} Promesse contenant les données de la table
   */
  async getTableById(id) {
    try {
      const response = await this.axios.get(`/tables/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération de la table ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération de la table ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée une nouvelle table
   * @param {Object} data Données de la table à créer
   * @returns {Promise} Promesse contenant la table créée
   */
  async createTable(data) {
    try {
      console.log('🔄 Tentative de création d\'une table avec les données:', data);
      
      const response = await this.axios.post('/tables', data);
      console.log('✅ Table créée avec succès:', response.data);
      
      // Afficher une notification de succès
      toast.success('Table ajoutée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erreur lors de la création de la table:', error);
      this.handleError(error, 'Erreur lors de la création de la table');
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Met à jour une table existante
   * @param {string|number} id Identifiant de la table
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données de la table mise à jour
   */
  async updateTable(id, data) {
    try {
      const response = await this.axios.put(`/tables/${id}`, data);
      
      // Afficher une notification de succès
      toast.success('Table mise à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la table ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour de la table`);
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Supprime une table
   * @param {string|number} id Identifiant de la table
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async deleteTable(id) {
    try {
      const response = await this.axios.delete(`/tables/${id}`);
      
      // Afficher une notification de succès
      toast.success('Table supprimée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la suppression de la table ${id}:`, error);
      this.handleError(error, `Erreur lors de la suppression de la table`);
      return {
        success: false,
        error: error.message
      };
    }
  }
  
  /**
   * Change le statut d'une table (occupée, libre, réservée, etc.)
   * @param {string|number} id Identifiant de la table
   * @param {string} status Nouveau statut de la table
   * @returns {Promise} Promesse contenant les données de la table mise à jour
   */
  async changeTableStatus(id, status) {
    try {
      const response = await this.axios.patch(`/tables/${id}/status`, { status });
      
      // Afficher une notification de succès
      toast.success('Statut de la table mis à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors du changement de statut de la table ${id}:`, error);
      this.handleError(error, `Erreur lors du changement de statut de la table`);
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

export default new TableService(); 