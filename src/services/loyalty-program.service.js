import axios from '@/plugins/axios';

/**
 * Service pour la gestion des programmes de fidélité
 * Correspond au contrôleur LoyaltyProgram.php dans le backend
 */
export default {
  /**
   * Récupérer la liste des programmes de fidélité
   * GET /api/v1/loyalty-programs
   * @param {Object} params - Paramètres de filtrage
   * @returns {Promise} Liste des programmes de fidélité
   */
  async getLoyaltyPrograms(params = {}) {
    try {
      console.log('Requête des programmes de fidélité avec params:', params);
      const response = await axios.get('loyalty-programs', { params });
      console.log('Réponse brute du serveur:', response);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des programmes de fidélité:', error);
      throw error;
    }
  },

  /**
   * Récupérer un programme de fidélité par son ID
   * GET /loyalty-programs/{id}
   * @param {Number|String} id - ID du programme
   * @returns {Promise} Détails du programme de fidélité
   */
  async getLoyaltyProgramById(id) {
    try {
      const response = await axios.get(`/loyalty-programs/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du programme de fidélité ${id}:`, error);
      throw error;
    }
  },

  /**
   * Créer un nouveau programme de fidélité
   * POST /api/v1/loyalty-programs
   * @param {Object} programData - Données du programme
   * @returns {Promise} Programme créé
   * 
   * Champs requis:
   * - tenant_id: ID du tenant
   * - points_ratio: Ratio de points par unité monétaire
   * - minimum_points_redemption: Nombre minimum de points pour un échange
   * - expiry_rules: Règles d'expiration des points
   * - tiers: Liste des paliers au format JSON
   * - benefits: Avantages du programme
   * - terms_conditions: Termes et conditions du programme
   */
  async createLoyaltyProgram(programData) {
    try {
      // Vérification et formatage des données
      const formattedData = {
        ...programData,
        // S'assurer que tiers est toujours un tableau valide
        tiers: programData.tiers ? (Array.isArray(programData.tiers) ? programData.tiers : []) : [],
        points_ratio: Number(programData.points_ratio) || 10,
        minimum_points_redemption: Number(programData.minimum_points_redemption) || 100,
        expiry_rules: Array.isArray(programData.expiry_rules) ? programData.expiry_rules : ["365"],
        benefits: Array.isArray(programData.benefits) ? programData.benefits : ["Réductions"],
        terms_conditions: programData.terms_conditions || "Conditions standard",
        coordinates: programData.coordinates || {"latitude": 0, "longitude": 0}
      };

      // Vérification du tenant_id
      if (programData.tenant_id) {
        formattedData.tenant_id = Number(programData.tenant_id);
      } else {
        // Si aucun tenant_id n'est fourni, on utilise le tenant par défaut (1)
        formattedData.tenant_id = 1;
      }

      // S'assurer que tiers est bien un tableau
      if (!Array.isArray(formattedData.tiers)) {
        formattedData.tiers = [];
      }

      console.log('Données formatées envoyées au serveur:', formattedData);
      
      const response = await axios.post('loyalty-programs', formattedData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du programme de fidélité:', error);
      throw error;
    }
  },

  /**
   * Mettre à jour un programme de fidélité
   * PUT /api/v1/loyalty-programs/{id}
   * @param {Number|String} id - ID du programme
   * @param {Object} programData - Données mises à jour
   * @returns {Promise} Programme mis à jour
   */
  async updateLoyaltyProgram(id, programData) {
    try {
      const response = await axios.put(`loyalty-programs/${id}`, programData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du programme de fidélité ${id}:`, error);
      throw error;
    }
  },

  /**
   * Supprimer un programme de fidélité
   * DELETE /api/v1/loyalty-programs/{id}
   * @param {Number|String} id - ID du programme
   * @returns {Promise} Résultat de la suppression
   */
  async deleteLoyaltyProgram(id) {
    try {
      const response = await axios.delete(`loyalty-programs/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la suppression du programme de fidélité ${id}:`, error);
      throw error;
    }
  },

  /**
   * Ajouter un palier à un programme
   * POST /api/v1/loyalty-programs/{id}/tiers
   * @param {Number|String} programId - ID du programme
   * @param {Object} tierData - Données du palier
   * @returns {Promise} Palier créé
   */
  async addTier(programId, tierData) {
    try {
      const response = await axios.post(`loyalty-programs/${programId}/tiers`, tierData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de l'ajout d'un palier au programme ${programId}:`, error);
      throw error;
    }
  },

  /**
   * Récupérer les analytics d'un programme
   * GET /api/v1/loyalty-programs/{id}/analytics
   * @param {Number|String} programId - ID du programme
   * @returns {Promise} Données d'analytics
   */
  async getProgramAnalytics(programId) {
    try {
      const response = await axios.get(`loyalty-programs/${programId}/analytics`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des analytics du programme ${programId}:`, error);
      throw error;
    }
  }
}; 