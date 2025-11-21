import axios from 'axios';

// Configuration de l'URL de l'API
const API_URL = 'http://127.0.0.1:8000/api/v1';

// Configuration d'axios
axios.defaults.baseURL = API_URL;
axios.defaults.headers.common['Content-Type'] = 'application/json';
axios.defaults.headers.common['Accept'] = 'application/json';

export const stockService = {
  async getAll() {
    try {
      const response = await axios.get('/stock');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des articles:', error);
      throw error;
    }
  },

  async create(itemData) {
    try {
      const response = await axios.post('/stock', itemData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'article:', error);
      throw error;
    }
  },

  async update(id, itemData) {
    try {
      const response = await axios.put(`/stock/${id}`, itemData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de l\'article:', error);
      throw error;
    }
  },

  async delete(id) {
    try {
      const response = await axios.delete(`/stock/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la suppression de l\'article:', error);
      throw error;
    }
  },

  async getStockHistory(id) {
    try {
      const response = await axios.get(`/stock/${id}/history`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération de l\'historique:', error);
      throw error;
    }
  },

  async updateStockQuantity(id, quantity) {
    try {
      const response = await axios.patch(`/stock/${id}/quantity`, { quantity });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
      throw error;
    }
  }
}; 