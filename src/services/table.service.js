import axios from 'axios';

/**
 * Service pour la gestion des tables de restaurant
 */
const tableService = {
  /**
   * Récupère toutes les tables
   * @param {Object} filters Filtres à appliquer (restaurant_id, capacity, etc.)
   * @returns {Promise} Promesse contenant les tables
   */
  async getAll(filters = {}) {
    try {
      const response = await axios.get('/tables', { params: filters });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des tables:', error);
      throw error;
    }
  },

  /**
   * Récupère une table par son identifiant
   * @param {string|number} id Identifiant de la table
   * @returns {Promise} Promesse contenant les données de la table
   */
  async getById(id) {
    try {
      const response = await axios.get(`/tables/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la table ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère les tables d'un restaurant spécifique
   * @param {string|number} restaurantId Identifiant du restaurant
   * @returns {Promise} Promesse contenant les tables du restaurant
   */
  async getByRestaurant(restaurantId) {
    try {
      const response = await axios.get(`/tables`, { params: { restaurant_id: restaurantId } });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des tables du restaurant ${restaurantId}:`, error);
      throw error;
    }
  },

  /**
   * Crée une nouvelle table
   * @param {Object} data Données de la table à créer
   * @returns {Promise} Promesse contenant les données de la table créée
   */
  async create(data) {
    try {
      const response = await axios.post('/tables', data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la table:', error);
      throw error;
    }
  },

  /**
   * Met à jour une table existante
   * @param {string|number} id Identifiant de la table
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données de la table mise à jour
   */
  async update(id, data) {
    try {
      const response = await axios.put(`/tables/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la table ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime une table
   * @param {string|number} id Identifiant de la table
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await axios.delete(`/tables/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la table ${id}:`, error);
      throw error;
    }
  },

  /**
   * Vérifie la disponibilité des tables
   * @param {Object} params Paramètres de recherche (date, heure, nombre de personnes)
   * @returns {Promise} Promesse contenant les tables disponibles
   */
  async checkAvailability(params) {
    try {
      const response = await axios.get('/tables/available', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la vérification de disponibilité des tables:', error);
      throw error;
    }
  }
};

export default tableService; 