import apiService from './api';

const orderService = {
  async createOrder(orderData) {
    try {
      // Préparer les données de la commande avec les sections
      const formattedOrderData = {
        ...orderData,
        items: orderData.items.map(item => ({
          ...item,
          section_id: item.section_id || null,
          menu_id: item.menu_id || null
        }))
      };

      const response = await apiService.orders.create(formattedOrderData);
      if (response.success) {
        return {
          success: true,
          data: response.data,
          message: 'Commande créée avec succès'
        };
      }
      throw new Error(response.error || 'Erreur lors de la création de la commande');
    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      return {
        success: false,
        error: error.message || 'Erreur lors de la création de la commande'
      };
    }
  },

  async getOrders() {
    try {
      const response = await apiService.orders.getAll();
      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      }
      throw new Error(response.error || 'Erreur lors de la récupération des commandes');
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
      return {
        success: false,
        error: error.message || 'Erreur lors de la récupération des commandes'
      };
    }
  },

  async getOrderById(orderId) {
    try {
      const response = await apiService.orders.getById(orderId);
      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      }
      throw new Error(response.error || 'Erreur lors de la récupération de la commande');
    } catch (error) {
      console.error('Erreur lors de la récupération de la commande:', error);
      return {
        success: false,
        error: error.message || 'Erreur lors de la récupération de la commande'
      };
    }
  },

  async getMenuSections() {
    try {
      const response = await apiService.menuSections.getAll();
      if (response.success) {
        return {
          success: true,
          data: response.data
        };
      }
      throw new Error(response.error || 'Erreur lors de la récupération des sections');
    } catch (error) {
      console.error('Erreur lors de la récupération des sections:', error);
      return {
        success: false,
        error: error.message || 'Erreur lors de la récupération des sections'
      };
    }
  }
};

export default orderService; 