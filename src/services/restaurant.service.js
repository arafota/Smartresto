import axios from '@/plugins/axios';

/**
 * Service pour la gestion des restaurants
 */
const restaurantService = {
  /**
   * Récupère tous les restaurants
   * @returns {Promise} Promesse contenant les données des restaurants
   */
  async getAll() {
    try {
      const response = await axios.get('/restaurants');
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération des restaurants:', error);
      throw error;
    }
  },

  /**
   * Récupère un restaurant par son ID
   * @param {string|number} id Identifiant du restaurant
   * @returns {Promise} Promesse contenant les données du restaurant
   */
  async getById(id) {
    try {
      const response = await axios.get(`/restaurants/${id}`);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la récupération du restaurant ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée un nouveau restaurant
   * @param {Object} data Données du restaurant
   * @returns {Promise} Promesse contenant le restaurant créé
   */
  async create(data) {
    try {
      console.log('Données envoyées pour la création:', data);
      const response = await axios.post('/restaurants', data);
      console.log('Réponse de création:', response);
      return response.data;
    } catch (error) {
      console.error('Erreur détaillée lors de la création:', error.response?.data || error);
      throw error;
    }
  },

  /**
   * Met à jour un restaurant existant
   * @param {string|number} id Identifiant du restaurant
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données du restaurant mis à jour
   */
  async update(id, data) {
    try {
      const response = await axios.put(`/restaurants/${id}`, data);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du restaurant ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère le tableau de bord d'un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @returns {Promise} Promesse contenant les données du tableau de bord
   */
  async getDashboard(id) {
    try {
      const response = await axios.get(`/restaurants/${id}/dashboard`);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la récupération du tableau de bord:`, error);
      throw error;
    }
  },

  /**
   * Récupère les analyses d'un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @returns {Promise} Promesse contenant les données d'analyse
   */
  async getAnalytics(id) {
    try {
      const response = await axios.get(`/restaurants/${id}/analytics`);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la récupération des analyses:`, error);
      throw error;
    }
  },

  /**
   * Met à jour les paramètres d'un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @param {Object} settings Paramètres à mettre à jour
   * @returns {Promise} Promesse contenant les paramètres mis à jour
   */
  async updateSettings(id, settings) {
    try {
      const response = await axios.put(`/restaurants/${id}/settings`, settings);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour des paramètres:`, error);
      throw error;
    }
  },

  /**
   * Met à jour les heures d'ouverture d'un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @param {Object} hours Heures d'ouverture
   * @returns {Promise} Promesse contenant les heures d'ouverture mises à jour
   */
  async updateOperatingHours(id, hours) {
    try {
      const response = await axios.put(`/restaurants/${id}/operating-hours`, hours);
      return response;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour des heures d'ouverture:`, error);
      throw error;
    }
  },

  /**
   * Supprime un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      console.log(`🔄 Suppression du restaurant ${id}`);
      const response = await axios.delete(`/restaurants/${id}`);
      console.log(`✅ Restaurant ${id} supprimé avec succès`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la suppression du restaurant ${id}:`, error);
      throw error;
    }
  },
  
  /**
   * Récupère les avis d'un restaurant
   * @param {string|number} id Identifiant du restaurant
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les avis du restaurant
   */
  async getReviews(id, params = {}) {
    try {
      console.log(`🔍 Récupération des avis pour le restaurant ${id}`);
      const response = await axios.get(`/restaurants/${id}/reviews`, { params });
      console.log(`✅ Avis récupérés avec succès pour le restaurant ${id}:`, response.data);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la récupération des avis du restaurant ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère le restaurant actuel de l'utilisateur
   * @returns {Promise} Promesse contenant les données du restaurant actuel
   */
  async getCurrent() {
    try {
      const response = await axios.get('/restaurants/current');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du restaurant actuel:', error);
      throw error;
    }
  }
};

export default restaurantService; 