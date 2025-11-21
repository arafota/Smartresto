import axios from '@/plugins/axios';

/**
 * Service pour la gestion des avis (reviews)
 * Correspond aux routes définies dans le backend:
 * Route::apiResource('reviews', ReviewController::class);
 * Route::prefix('reviews/{review}')->group(function () {
 *     Route::post('respond', [ReviewController::class, 'respond']);
 *     Route::post('toggle-featured', [ReviewController::class, 'toggleFeatured']);
 *     Route::get('analyze', [ReviewController::class, 'analyze']);
 * });
 */
const reviewService = {
  /**
   * Récupère tous les avis
   * GET /reviews
   * @param {Object} params Paramètres de filtrage optionnels
   * @returns {Promise} Promesse contenant les données des avis
   */
  async getAll(params = {}) {
    try {
      console.log('🔍 Tentative de récupération des avis...');
      console.log('🌐 URL de base:', axios.defaults.baseURL);
      console.log('📤 Paramètres envoyés:', params);
      
      // Test de connexion à l'API
      try {
        const testResponse = await axios.get('/health');
        console.log('✅ Test de connexion réussi:', testResponse.data);
      } catch (testError) {
        console.error('❌ Test de connexion échoué:', testError);
      }
      
      const response = await axios.get('/reviews', { params });
      console.log('✅ Avis récupérés avec succès:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la récupération des avis:', error);
      if (error.response) {
        console.error('📡 Détails de l\'erreur:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          url: error.config.url,
          method: error.config.method,
          headers: error.config.headers
        });
      }
      throw error;
    }
  },

  /**
   * Récupère un avis par son ID
   * GET /reviews/{id}
   * @param {string|number} id Identifiant de l'avis
   * @returns {Promise} Promesse contenant les données de l'avis
   */
  async getById(id) {
    try {
      const response = await axios.get(`/reviews/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la récupération de l'avis ${id}:`, error);
      throw error;
    }
  },

  /**
   * Crée un nouvel avis
   * POST /reviews
   * @param {Object} data Données de l'avis
   * @returns {Promise} Promesse contenant l'avis créé
   */
  async create(data) {
    try {
      const response = await axios.post('/reviews', data);
      return response.data;
    } catch (error) {
      console.error('❌ Erreur lors de la création de l\'avis:', error);
      throw error;
    }
  },

  /**
   * Met à jour un avis
   * PUT /reviews/{id}
   * @param {string|number} id Identifiant de l'avis
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant l'avis mis à jour
   */
  async update(id, data) {
    try {
      const response = await axios.put(`/reviews/${id}`, data);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la mise à jour de l'avis ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprime un avis
   * DELETE /reviews/{id}
   * @param {string|number} id Identifiant de l'avis
   * @returns {Promise} Promesse indiquant le succès de l'opération
   */
  async delete(id) {
    try {
      const response = await axios.delete(`/reviews/${id}`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la suppression de l'avis ${id}:`, error);
      throw error;
    }
  },

  /**
   * Répond à un avis
   * POST /reviews/{review}/respond
   * @param {string|number} reviewId Identifiant de l'avis
   * @param {Object} data Données de la réponse
   * @param {string} data.response Texte de la réponse
   * @param {string} data.responder_name Nom du répondant
   * @returns {Promise} Promesse contenant l'avis mis à jour
   */
  async respond(reviewId, data) {
    try {
      const response = await axios.post(`/reviews/${reviewId}/respond`, data);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la réponse à l'avis ${reviewId}:`, error);
      throw error;
    }
  },

  /**
   * Active/désactive la mise en avant d'un avis
   * POST /reviews/{review}/toggle-featured
   * @param {string|number} reviewId Identifiant de l'avis
   * @returns {Promise} Promesse contenant l'avis mis à jour
   */
  async toggleFeatured(reviewId) {
    try {
      const response = await axios.post(`/reviews/${reviewId}/toggle-featured`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de la modification du statut "featured" de l'avis ${reviewId}:`, error);
      throw error;
    }
  },

  /**
   * Analyse un avis
   * GET /reviews/{review}/analyze
   * @param {string|number} reviewId Identifiant de l'avis
   * @returns {Promise} Promesse contenant l'analyse de l'avis
   */
  async analyze(reviewId) {
    try {
      const response = await axios.get(`/reviews/${reviewId}/analyze`);
      return response.data;
    } catch (error) {
      console.error(`❌ Erreur lors de l'analyse de l'avis ${reviewId}:`, error);
      throw error;
    }
  },
  
  /**
   * Récupère les statistiques des avis pour un restaurant
   * GET /reviews/stats?restaurant_id={restaurantId}
   * @param {string|number} restaurantId Identifiant du restaurant
   * @returns {Promise} Promesse contenant les statistiques des avis
   */
  async getStats(restaurantId) {
    try {
      console.log(`🔍 Récupération des statistiques d'avis pour le restaurant ${restaurantId}`);
      const response = await axios.get('/reviews/stats', { 
        params: { restaurant_id: restaurantId } 
      });
      
      // Ajout de l'horodatage des statistiques
      const stats = {
        ...response.data,
        updated_at: new Date().toISOString()
      };
      
      console.log('✅ Statistiques récupérées avec succès:', stats);
      return stats;
    } catch (error) {
      console.error(`❌ Erreur lors de la récupération des statistiques d'avis:`, error);
      throw error;
    }
  }
};

export default reviewService; 