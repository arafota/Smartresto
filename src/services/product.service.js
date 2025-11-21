import apiService from '@/services/api';
import { useToast } from 'vue-toastification';

// Initialisation du toast pour les notifications
const toast = useToast();

/**
 * Service pour la gestion des produits
 */
const productService = {
  /**
   * Récupère tous les produits
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des produits
   */
  async getAll(params = {}) {
    try {
      const response = await apiService.products.getAll(params);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      this.handleError(error, 'Erreur lors de la récupération des produits');
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Récupère un produit par son ID
   * @param {string|number} id Identifiant du produit
   * @returns {Promise} Promesse contenant les données du produit
   */
  async getById(id) {
    try {
      const response = await apiService.products.getById(id);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération du produit ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération du produit ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Crée un nouveau produit
   * @param {Object} data Données du produit à créer
   * @returns {Promise} Promesse contenant le produit créé
   */
  async create(data) {
    try {
      console.log('🔄 Tentative de création d\'un produit avec les données:', data);
      
      const response = await apiService.products.create(data);
      console.log('✅ Produit créé avec succès:', response.data);
      
      // Afficher une notification de succès
      toast.success('Produit ajouté avec succès');
      
      // Émettre un événement pour informer les composants du changement
      window.dispatchEvent(new CustomEvent('product-created', { 
        detail: response.data 
      }));
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erreur lors de la création du produit:', error);
      this.handleError(error, 'Erreur lors de la création du produit');
      
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  },

  /**
   * Met à jour un produit existant
   * @param {string|number} id Identifiant du produit
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données du produit mis à jour
   */
  async update(id, data) {
    try {
      const response = await apiService.products.update(id, data);
      
      // Afficher une notification de succès
      toast.success('Produit mis à jour avec succès');
      
      // Émettre un événement pour informer les composants du changement
      window.dispatchEvent(new CustomEvent('product-updated', { 
        detail: response.data 
      }));
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du produit ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour du produit`);
      
      return {
        success: false,
        error: error,
        message: error.response?.data?.message || error.message
      };
    }
  },

  /**
   * Supprime un produit
   * @param {string|number} id Identifiant du produit
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await apiService.products.delete(id);
      
      // Afficher une notification de succès
      toast.success('Produit supprimé avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la suppression du produit ${id}:`, error);
      this.handleError(error, `Erreur lors de la suppression du produit`);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Ajoute une variante à un produit
   * @param {string|number} productId Identifiant du produit
   * @param {Object} variantData Données de la variante
   * @returns {Promise} Promesse contenant les données de la variante créée
   */
  async addVariant(productId, variantData) {
    try {
      const response = await apiService.products.addVariant(productId, variantData);
      
      // Afficher une notification de succès
      toast.success('Variante ajoutée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de l'ajout de la variante au produit ${productId}:`, error);
      this.handleError(error, `Erreur lors de l'ajout de la variante`);
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  },

  /**
   * Met à jour la disponibilité d'un produit
   * @param {string|number} productId Identifiant du produit
   * @param {Object} availabilityData Données de disponibilité
   * @returns {Promise} Promesse contenant les données mises à jour
   */
  async updateAvailability(productId, availabilityData) {
    try {
      const response = await apiService.products.updateAvailability(productId, availabilityData);
      
      // Afficher une notification de succès
      toast.success('Disponibilité mise à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la disponibilité du produit ${productId}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour de la disponibilité`);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Télécharge des images pour un produit
   * @param {string|number} productId Identifiant du produit
   * @param {FormData} imageFormData Données du formulaire contenant les images
   * @returns {Promise} Promesse contenant les données des images téléchargées
   */
  async uploadImages(productId, imageFormData) {
    try {
      const response = await apiService.products.uploadImages(productId, imageFormData);
      
      // Afficher une notification de succès
      toast.success('Images téléchargées avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors du téléchargement des images pour le produit ${productId}:`, error);
      this.handleError(error, `Erreur lors du téléchargement des images`);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Gère les erreurs du service
   * @param {Error} error L'erreur à gérer
   * @param {string} defaultMessage Message par défaut si l'erreur n'en a pas
   */
  handleError(error, defaultMessage) {
    const message = error.response?.data?.message || error.message || defaultMessage;
    toast.error(message);
  }
};

export default productService; 