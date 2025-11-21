import axios from '@/plugins/axios';

/**
 * Service pour la gestion du stock
 */
const stockService = {
  /**
   * Récupère tous les articles du stock
   * @returns {Promise} Promesse contenant les données du stock
   */
  async getAll() {
    try {
      const response = await axios.get('/stock');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du stock:', error);
      throw error;
    }
  },

  /**
   * Récupère un article par son ID
   * @param {string|number} id Identifiant de l'article
   * @returns {Promise} Promesse contenant les données de l'article
   */
  async getById(id) {
    try {
      const response = await axios.get(`/stock/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'article ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée un nouvel article
   * @param {Object} data Données de l'article
   * @returns {Promise} Promesse contenant l'article créé
   */
  async create(data) {
    try {
      const response = await axios.post('/stock', data);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'article:', error);
      throw error;
    }
  },

  /**
   * Met à jour un article existant
   * @param {string|number} id Identifiant de l'article
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant l'article mis à jour
   */
  async update(id, data) {
    try {
      const response = await axios.put(`/stock/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de l'article ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime un article
   * @param {string|number} id Identifiant de l'article
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await axios.delete(`/stock/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'article ${id}:`, error);
      throw error;
    }
  },

  /**
   * Met à jour la quantité d'un article
   * @param {string|number} id Identifiant de l'article
   * @param {number} quantity Nouvelle quantité
   * @returns {Promise} Promesse contenant l'article mis à jour
   */
  async updateQuantity(id, quantity) {
    try {
      const response = await axios.put(`/stock/${id}/quantity`, { quantity });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la quantité:`, error);
      throw error;
    }
  }
};

export default stockService; 