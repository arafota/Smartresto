import axios from 'axios'
import { useToast } from 'vue-toastification';

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';
const toast = useToast();

export class ReservationService {
  constructor() {
    this.axios = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    });

    // Ajouter l'intercepteur pour le token d'authentification
    this.axios.interceptors.request.use(config => {
      const token = localStorage.getItem('token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  /**
   * Récupère toutes les réservations
   * @param {Object} params Paramètres de filtrage optionnels (date, statut, etc.)
   * @returns {Promise} Promesse contenant les données des réservations
   */
  async getAllReservations(params = {}) {
    try {
      const response = await this.axios.get('/reservations', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      this.handleError(error, 'Erreur lors de la récupération des réservations');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Récupère une réservation par son ID
   * @param {string|number} id Identifiant de la réservation
   * @returns {Promise} Promesse contenant les données de la réservation
   */
  async getReservationById(id) {
    try {
      const response = await this.axios.get(`/reservations/${id}`);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la récupération de la réservation ${id}:`, error);
      this.handleError(error, `Erreur lors de la récupération de la réservation ${id}`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Vérifie la disponibilité pour une nouvelle réservation
   * @param {Object} params Paramètres pour vérifier la disponibilité (date, heure, nombre de personnes)
   * @returns {Promise} Promesse contenant les données de disponibilité
   */
  async checkAvailability(params) {
    try {
      const response = await this.axios.get('/reservations/availability', { params });
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('Erreur lors de la vérification de disponibilité:', error);
      this.handleError(error, 'Erreur lors de la vérification de disponibilité');
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Crée une nouvelle réservation
   * @param {Object} data Données de la réservation à créer
   * @returns {Promise} Promesse contenant la réservation créée
   */
  async createReservation(data) {
    try {
      console.log('🔄 Tentative de création d\'une réservation avec les données:', data);
      
      const response = await this.axios.post('/reservations', data);
      console.log('✅ Réservation créée avec succès:', response.data);
      
      // Afficher une notification de succès
      toast.success('Réservation ajoutée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Erreur lors de la création de la réservation:', error);
      this.handleError(error, 'Erreur lors de la création de la réservation');
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Met à jour une réservation existante
   * @param {string|number} id Identifiant de la réservation
   * @param {Object} data Données à mettre à jour
   * @returns {Promise} Promesse contenant les données de la réservation mise à jour
   */
  async updateReservation(id, data) {
    try {
      const response = await this.axios.put(`/reservations/${id}`, data);
      
      // Afficher une notification de succès
      toast.success('Réservation mise à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la réservation ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour de la réservation`);
      return {
        success: false,
        error: error.message,
        validationErrors: error.formattedValidationErrors || []
      };
    }
  }

  /**
   * Met à jour le statut d'une réservation
   * @param {string|number} id Identifiant de la réservation
   * @param {string} status Nouveau statut (confirmé, annulé, terminé, etc.)
   * @returns {Promise} Promesse contenant les données de la réservation mise à jour
   */
  async updateReservationStatus(id, status) {
    try {
      const response = await this.axios.put(`/reservations/${id}/status`, { status });
      
      // Afficher une notification de succès
      toast.success('Statut de la réservation mis à jour avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du statut de la réservation ${id}:`, error);
      this.handleError(error, `Erreur lors de la mise à jour du statut de la réservation`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Confirme une réservation
   * @param {string|number} id Identifiant de la réservation
   * @returns {Promise} Promesse contenant les données de la réservation confirmée
   */
  async confirmReservation(id) {
    try {
      const response = await this.axios.post(`/reservations/${id}/confirm`);
      
      // Afficher une notification de succès
      toast.success('Réservation confirmée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de la confirmation de la réservation ${id}:`, error);
      this.handleError(error, `Erreur lors de la confirmation de la réservation`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Annule une réservation
   * @param {string|number} id Identifiant de la réservation
   * @param {Object} reason Raison de l'annulation (optionnel)
   * @returns {Promise} Promesse contenant les données de la réservation annulée
   */
  async cancelReservation(id, reason = {}) {
    try {
      const response = await this.axios.delete(`/reservations/${id}`, { data: reason });
      
      // Afficher une notification de succès
      toast.success('Réservation annulée avec succès');
      
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error(`Erreur lors de l'annulation de la réservation ${id}:`, error);
      this.handleError(error, `Erreur lors de l'annulation de la réservation`);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Gère les erreurs courantes et affiche des notifications appropriées
   * @param {Error} error L'erreur à traiter
   * @param {string} defaultMessage Message d'erreur par défaut
   */
  handleError(error, defaultMessage = 'Une erreur est survenue') {
    if (error.response) {
      const { status, data } = error.response;
      
      // Erreurs de validation (422)
      if (status === 422 && data.errors) {
        const errorMessages = [];
        for (const field in data.errors) {
          errorMessages.push(...data.errors[field]);
        }
        
        if (errorMessages.length > 0) {
          // Afficher le premier message d'erreur de validation
          toast.error(`Validation échouée: ${errorMessages[0]}`);
        } else {
          toast.error('Validation échouée. Veuillez vérifier vos données.');
        }
        return;
      }
      
      // Autres erreurs HTTP avec message
      if (data && data.message) {
        toast.error(`Erreur (${status}): ${data.message}`);
        return;
      }
    }
    
    // Message d'erreur par défaut
    toast.error(defaultMessage);
  }
}

export default new ReservationService(); 