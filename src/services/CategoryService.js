import { useToast } from 'vue-toastification';
import apiService from '@/services/api.service';

const toast = useToast();

/**
 * Service pour la gestion des catégories
 */
class CategoryService {
  constructor() {
    this.apiUrl = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';
  }

  getHeaders() {
    // Récupérer le token directement depuis localStorage
    const token = localStorage.getItem('token');
    return {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    };
  }

  /**
   * Récupère toutes les catégories
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des catégories
   */
  async getAll(params = {}) {
    try {
      const response = await apiService.categories.getAll(params);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des catégories:', error);
      this.handleError(error, 'Erreur lors de la récupération des catégories');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère une catégorie par son ID
   * @param {string|number} id Identifiant de la catégorie
   * @returns {Promise} Promesse contenant les données de la catégorie
   */
  async getById(id) {
    try {
      const response = await apiService.categories.getById(id);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération de la catégorie ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération de la catégorie ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée une nouvelle catégorie
   * @param {Object} data Données de la catégorie à créer
   * @returns {Promise} Promesse contenant la catégorie créée
   */
  async create(data) {
    try {
      const response = await apiService.categories.create(data);
      
      // Afficher une notification de succès
      toast.success('Catégorie ajoutée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la création de la catégorie:', error);
      this.handleError(error, 'Erreur lors de la création de la catégorie');
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Met à jour une catégorie existante
   * @param {string|number} id Identifiant de la catégorie
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données de la catégorie mise à jour
   */
  async update(id, data) {
    try {
      const response = await apiService.categories.update(id, data);
      
      // Afficher une notification de succès
      toast.success('Catégorie mise à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la catégorie ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour de la catégorie`);
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Supprime une catégorie
   * @param {string|number} id Identifiant de la catégorie à supprimer
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await apiService.categories.delete(id);
      
      // Afficher une notification de succès
      toast.success('Catégorie supprimée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la suppression de la catégorie ${id}:`, error);
      this.handleError(error, `Erreur lors de la suppression de la catégorie`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Réordonne les catégories
   * @param {Array} orderedCategories Tableau d'IDs de catégories dans l'ordre souhaité
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async reorder(orderedCategories) {
    try {
      const response = await apiService.categories.reorder({ categories: orderedCategories });
      
      // Afficher une notification de succès
      toast.success('L\'ordre des catégories a été mis à jour');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la réorganisation des catégories:', error);
      this.handleError(error, 'Erreur lors de la réorganisation des catégories');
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

export default new CategoryService(); 