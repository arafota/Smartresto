import axios from '@/plugins/axios';

/**
 * Service pour la gestion des promotions
 * Correspond aux routes définies dans le backend:
 * Route::apiResource('promotions', PromotionController::class);
 * Route::prefix('promotions')->group(function () {
 *    Route::post('validate-code', [PromotionController::class, 'validateCode']);
 *    Route::get('{promotion}/usage', [PromotionController::class, 'getUsage']);
 * });
 */
export default {
  /**
   * Récupérer la liste des promotions
   * GET /promotions
   * @param {Object} params - Paramètres de filtrage
   * @returns {Promise} Liste des promotions
   */
  async getPromotions(params = {}) {
    try {
      const response = await axios.get('/promotions', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des promotions:', error);
      throw error;
    }
  },

  /**
   * Récupérer une promotion par son ID
   * GET /promotions/{id}
   * @param {Number|String} id - ID de la promotion
   * @returns {Promise} Détails de la promotion
   */
  async getPromotionById(id) {
    try {
      const response = await axios.get(`/promotions/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la promotion ${id}:`, error);
      throw error;
    }
  },

  /**
   * Créer une nouvelle promotion
   * POST /promotions
   * @param {Object} promotionData - Données de la promotion
   * @returns {Promise} Promotion créée
   * 
   * Champs requis:
   * - name: Nom de la promotion
   * - promotional_code: Code de la promotion
   * - type: Type de la promotion (standard, seasonal, welcome, loyalty, flash, etc.)
   * - discount_type: Type de remise (percentage, fixed, free_shipping, buy_x_get_y)
   * - discount_value: Valeur de la remise
   * - start_date: Date de début
   * - end_date: Date de fin
   * - tenant_id: ID du tenant
   * - terms_conditions: Termes et conditions
   * - coordinates: Coordonnées de la promotion
   */
  async createPromotion(promotionData) {
    try {
      const response = await axios.post('/promotions', promotionData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la promotion:', error);
      throw error;
    }
  },

  /**
   * Mettre à jour une promotion
   * PUT /promotions/{id}
   * @param {Number|String} id - ID de la promotion
   * @param {Object} promotionData - Données mises à jour
   * @returns {Promise} Promotion mise à jour
   */
  async updatePromotion(id, promotionData) {
    try {
      const response = await axios.put(`/promotions/${id}`, promotionData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la promotion ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprimer une promotion
   * DELETE /promotions/{id}
   * @param {Number|String} id - ID de la promotion
   * @returns {Promise} Résultat de la suppression
   */
  async deletePromotion(id) {
    try {
      const response = await axios.delete(`/promotions/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la promotion ${id}:`, error);
      throw error;
    }
  },

  /**
   * Valider un code de promotion
   * POST /promotions/validate-code
   * @param {String} code - Code de promotion à valider
   * @returns {Promise} Résultat de la validation avec informations sur la promotion
   */
  async validatePromotionCode(code) {
    try {
      const response = await axios.post('/promotions/validate-code', { code });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la validation du code de promotion:`, error);
      throw error;
    }
  },

  /**
   * Obtenir les statistiques d'utilisation d'une promotion
   * GET /promotions/{id}/usage
   * @param {Number|String} id - ID de la promotion
   * @returns {Promise} Statistiques d'utilisation
   */
  async getPromotionUsage(id) {
    try {
      const response = await axios.get(`/promotions/${id}/usage`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des statistiques d'utilisation de la promotion ${id}:`, error);
      throw error;
    }
  },

  /**
   * Récupère la liste des tenants valides
   * GET /tenants
   * @returns {Promise} Liste des tenants
   */
  async getValidTenants() {
    try {
      const response = await axios.get('/tenants');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des tenants:', error);
      throw error;
    }
  }
}; 