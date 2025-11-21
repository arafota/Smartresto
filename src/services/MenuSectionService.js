import axios from 'axios'
import { useToast } from 'vue-toastification';
import apiService from '@/services/api.service';

const toast = useToast();

/**
 * Service pour la gestion des sections de menu
 */
class MenuSectionService {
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
   * Récupère toutes les sections de menu
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des sections de menu
   */
  async getAll(params = {}) {
    try {
      const response = await apiService.menuSections.getAll(params);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des sections de menu:', error);
      this.handleError(error, 'Erreur lors de la récupération des sections de menu');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère une section de menu par son ID
   * @param {string|number} id Identifiant de la section
   * @returns {Promise} Promesse contenant les données de la section
   */
  async getById(id) {
    try {
      const response = await apiService.menuSections.getById(id);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération de la section de menu ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération de la section de menu ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée une nouvelle section de menu
   * @param {Object} data Données de la section à créer
   * @returns {Promise} Promesse contenant la section créée
   */
  async create(data) {
    try {
      const response = await apiService.menuSections.create(data);
      
      // Afficher une notification de succès
      toast.success('Section de menu ajoutée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la création de la section de menu:', error);
      this.handleError(error, 'Erreur lors de la création de la section de menu');
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Met à jour une section de menu existante
   * @param {string|number} id Identifiant de la section
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données de la section mise à jour
   */
  async update(id, data) {
    try {
      const response = await apiService.menuSections.update(id, data);
      
      // Afficher une notification de succès
      toast.success('Section de menu mise à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la section de menu ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour de la section de menu`);
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  }

  /**
   * Supprime une section de menu
   * @param {string|number} id Identifiant de la section à supprimer
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await apiService.menuSections.delete(id);
      
      // Afficher une notification de succès
      toast.success('Section de menu supprimée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la suppression de la section de menu ${id}:`, error);
      this.handleError(error, `Erreur lors de la suppression de la section de menu`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Réordonne les sections de menu
   * @param {Array} orderedSections Tableau d'IDs de sections dans l'ordre souhaité
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async reorder(orderedSections) {
    try {
      const response = await apiService.menuSections.reorder({ sections: orderedSections });
      
      // Afficher une notification de succès
      toast.success('L\'ordre des sections a été mis à jour');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la réorganisation des sections de menu:', error);
      this.handleError(error, 'Erreur lors de la réorganisation des sections de menu');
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

export default new MenuSectionService(); 