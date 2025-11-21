import axios from '@/plugins/axios';

/**
 * Service pour la gestion des fournisseurs
 * Respecte l'API définie:
 * Route::apiResource('suppliers', SupplierController::class);
 * Route::prefix('suppliers/{supplier}')->group(function () {
 *     Route::get('orders', [SupplierController::class, 'getOrders']);
 *     Route::get('inventory', [SupplierController::class, 'getInventory']);
 *     Route::post('orders', [SupplierController::class, 'createOrder']);
 * });
 */
export default {
  /**
   * Récupérer la liste des fournisseurs
   * GET /suppliers
   * @param {Object} params - Paramètres de filtrage
   * @returns {Promise} Liste des fournisseurs
   */
  async getSuppliers(params = {}) {
    try {
      const response = await axios.get('/suppliers', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des fournisseurs:', error);
      throw error;
    }
  },

  /**
   * Récupérer un fournisseur par son ID
   * GET /suppliers/{id}
   * @param {Number|String} id - ID du fournisseur
   * @returns {Promise} Détails du fournisseur
   */
  async getSupplierById(id) {
    try {
      const response = await axios.get(`/suppliers/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du fournisseur ${id}:`, error);
      throw error;
    }
  },

  /**
   * Créer un nouveau fournisseur
   * POST /suppliers
   * @param {Object} supplierData - Données du fournisseur
   * @returns {Promise} Fournisseur créé
   */
  async createSupplier(supplierData) {
    try {
      // Validation des données minimales requises
      if (!supplierData.company_name) {
        throw new Error('Le nom de l\'entreprise est obligatoire');
      }
      
      if (!supplierData.name) {
        throw new Error('Le nom du contact est obligatoire');
      }
      
      const response = await axios.post('/suppliers', supplierData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du fournisseur:', error);
      throw error;
    }
  },

  /**
   * Mettre à jour un fournisseur
   * PUT /suppliers/{id}
   * @param {Number|String} id - ID du fournisseur
   * @param {Object} supplierData - Données mises à jour
   * @returns {Promise} Fournisseur mis à jour
   */
  async updateSupplier(id, supplierData) {
    try {
      // Validation des données minimales requises
      if (!supplierData.company_name) {
        throw new Error('Le nom de l\'entreprise est obligatoire');
      }
      
      if (!supplierData.name) {
        throw new Error('Le nom du contact est obligatoire');
      }
      
      const response = await axios.put(`/suppliers/${id}`, supplierData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du fournisseur ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprimer un fournisseur
   * DELETE /suppliers/{id}
   * @param {Number|String} id - ID du fournisseur
   * @returns {Promise} Résultat de la suppression
   */
  async deleteSupplier(id) {
    try {
      const response = await axios.delete(`/suppliers/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression du fournisseur ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupérer les commandes d'un fournisseur
   * GET /suppliers/{id}/orders
   * @param {Number|String} id - ID du fournisseur
   * @returns {Promise} Liste des commandes du fournisseur
   */
  async getSupplierOrders(id) {
    try {
      const response = await axios.get(`/suppliers/${id}/orders`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des commandes du fournisseur ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupérer l'inventaire d'un fournisseur
   * GET /suppliers/{id}/inventory
   * @param {Number|String} id - ID du fournisseur
   * @returns {Promise} Inventaire du fournisseur
   */
  async getSupplierInventory(id) {
    try {
      const response = await axios.get(`/suppliers/${id}/inventory`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'inventaire du fournisseur ${id}:`, error);
      throw error;
    }
  },

  /**
   * Créer une commande pour un fournisseur
   * POST /suppliers/{id}/orders
   * @param {Number|String} id - ID du fournisseur
   * @param {Object} orderData - Données de la commande
   * @returns {Promise} Commande créée
   */
  async createSupplierOrder(id, orderData) {
    try {
      // Validation des données minimales requises
      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Une commande doit contenir au moins un article');
      }
      
      const response = await axios.post(`/suppliers/${id}/orders`, orderData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la création d'une commande pour le fournisseur ${id}:`, error);
      throw error;
    }
  }
}; 