import axios from '@/plugins/axios';
import { useToast } from 'vue-toastification';

const toast = useToast();

/**
 * Service pour la gestion des réservations
 * Correspond aux routes définies dans le backend:
 * Route::apiResource('reservations', ReservationController::class);
 * Route::prefix('reservations')->group(function () {
 *    Route::get('availability', [ReservationController::class, 'checkAvailability']);
 *    Route::put('{reservation}/status', [ReservationController::class, 'updateStatus']);
 *    Route::post('{reservation}/confirm', [ReservationController::class, 'confirm']);
 * });
 */
const reservationService = {
  /**
   * Récupère un tenant valide
   * @returns {number} ID d'un tenant valide
   */
  getValidTenantId() {
    // Augmenter les valeurs pour tester d'autres possibilités
    return 5; // Utiliser la même valeur que customer.service.js
  },

  /**
   * Récupère l'ID du tenant actif à partir du localStorage ou utilise une valeur par défaut
   * @returns {Promise<string>} ID du tenant actif
   */
  async getActiveTenantIdWithFallback() {
    try {
      console.log('🔍 Recherche du tenant ID actif dans localStorage...');
      // Essayer d'abord de récupérer du localStorage si disponible
      const storedTenant = localStorage.getItem('active_tenant');
      if (storedTenant) {
        const tenantData = JSON.parse(storedTenant);
        if (tenantData && tenantData.id) {
          console.log('✅ Tenant ID trouvé dans localStorage:', tenantData.id);
          return tenantData.id.toString();
        }
      }
      
      // Essayer ensuite de récupérer depuis le profil utilisateur
      const userProfile = localStorage.getItem('user');
      if (userProfile) {
        const userData = JSON.parse(userProfile);
        if (userData && userData.tenant_id) {
          console.log('✅ Tenant ID trouvé dans le profil utilisateur:', userData.tenant_id);
          return userData.tenant_id.toString();
        }
      }
      
      // Fallback sur la valeur par défaut
      console.warn('⚠️ Aucun tenant ID trouvé, utilisation de la valeur par défaut');
      return '1';
    } catch (error) {
      console.error('❌ Erreur lors de la récupération du tenant ID:', error);
      return '1';
    }
  },

  /**
   * Récupère toutes les réservations
   * @returns {Promise} Promesse contenant la liste des réservations
   */
  async getAll() {
    try {
      const response = await axios.get('/reservations');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des réservations:', error);
      toast.error('Erreur lors de la récupération des réservations');
      throw error;
    }
  },

  /**
   * Récupère une réservation par son ID
   * @param {string|number} id Identifiant de la réservation
   * @returns {Promise} Promesse contenant la réservation
   */
  async getById(id) {
    try {
      const response = await axios.get(`/reservations/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la réservation ${id}:`, error);
      toast.error('Erreur lors de la récupération de la réservation');
      throw error;
    }
  },

  /**
   * Crée une nouvelle réservation
   * @param {Object} reservationData Données de la réservation
   * @param {Object} customerData Données du client
   * @returns {Promise} Promesse contenant la réservation créée
   */
  async create(reservationData, customerData) {
    try {
      // Préparer les données complètes
      const data = {
        restaurant_id: parseInt(reservationData.restaurant_id),
        table_id: parseInt(reservationData.table_id),
        date: reservationData.date,
        time: reservationData.time,
        party_size: parseInt(reservationData.party_size),
        status: reservationData.status || 'pending',
        notes: reservationData.notes || '',
        duration: reservationData.duration || 2,
        customer: {
          name: customerData.name,
          email: customerData.email,
          phone: customerData.phone || ''
        }
      };

      console.log('Envoi des données de réservation:', data);
      
      const response = await axios.post('/reservations', data);
      console.log('Réponse du serveur:', response.data);
      
      toast.success('Réservation créée avec succès');
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la réservation:', error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        Object.keys(validationErrors).forEach(field => {
          toast.error(`${field}: ${validationErrors[field].join(', ')}`);
        });
      } else {
        toast.error(error.response?.data?.message || 'Erreur lors de la création de la réservation');
      }
      
      throw error;
    }
  },

  /**
   * Met à jour une réservation existante
   * @param {string|number} id Identifiant de la réservation
   * @param {Object} reservationData Données de la réservation
   * @param {Object} customerData Données du client
   * @returns {Promise} Promesse contenant la réservation mise à jour
   */
  async update(id, reservationData, customerData) {
    try {
      const data = {
        ...reservationData,
        customer: customerData
      };

      const response = await axios.put(`/reservations/${id}`, data);
      toast.success('Réservation mise à jour avec succès');
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de la réservation ${id}:`, error);
      
      if (error.response?.status === 422) {
        const validationErrors = error.response.data.errors;
        Object.keys(validationErrors).forEach(field => {
          toast.error(`${field}: ${validationErrors[field].join(', ')}`);
        });
      } else {
        toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour de la réservation');
      }
      
      throw error;
    }
  },

  /**
   * Supprime une réservation
   * @param {string|number} id Identifiant de la réservation
   * @returns {Promise} Promesse contenant le résultat de la suppression
   */
  async delete(id) {
    try {
      await axios.delete(`/reservations/${id}`);
      toast.success('Réservation supprimée avec succès');
      return true;
    } catch (error) {
      console.error(`Erreur lors de la suppression de la réservation ${id}:`, error);
      toast.error(error.response?.data?.message || 'Erreur lors de la suppression de la réservation');
      throw error;
    }
  },

  /**
   * Récupère les statistiques des réservations
   * @param {Object} params Paramètres pour les statistiques (dates, restaurant, etc.)
   * @returns {Promise} Promesse contenant les statistiques de réservation
   */
  async getStats(params = {}) {
    try {
      // Cette route n'existe pas explicitement dans l'API v1
      // Nous pouvons utiliser la route getAll avec des paramètres spécifiques
      params.stats = true;
      const response = await this.getAll(params);
      return response;
    } catch (error) {
      console.error('Erreur lors de la récupération des statistiques de réservation:', error);
      throw error;
    }
  },

  /**
   * Vérifie la disponibilité pour une réservation
   * @param {Object} params Paramètres de vérification (date, time, party_size)
   * @returns {Promise} Promesse contenant le résultat de la vérification
   */
  async checkAvailability(params) {
    try {
      const response = await axios.get('/reservations/availability', { params });
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la vérification de disponibilité:', error);
      toast.error(error.response?.data?.message || 'Erreur lors de la vérification de disponibilité');
      throw error;
    }
  },

  /**
   * Met à jour le statut d'une réservation
   * @param {string|number} id Identifiant de la réservation
   * @param {string} status Nouveau statut
   * @returns {Promise} Promesse contenant la réservation mise à jour
   */
  async updateStatus(id, status) {
    try {
      const response = await axios.put(`/reservations/${id}/status`, { status });
      toast.success('Statut de la réservation mis à jour avec succès');
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du statut de la réservation ${id}:`, error);
      toast.error(error.response?.data?.message || 'Erreur lors de la mise à jour du statut');
      throw error;
    }
  },

  /**
   * Confirme une réservation
   * @param {string|number} id Identifiant de la réservation
   * @returns {Promise} Promesse contenant la réservation confirmée
   */
  async confirmReservation(id) {
    try {
      const response = await axios.post(`/reservations/${id}/confirm`);
      toast.success('Réservation confirmée avec succès');
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la confirmation de la réservation ${id}:`, error);
      toast.error(error.response?.data?.message || 'Erreur lors de la confirmation de la réservation');
      throw error;
    }
  },

  // Méthodes utilitaires pour formater les dates

  /**
   * Convertit une date et une heure en format SQL DateTime
   * @param {string} date Date au format YYYY-MM-DD
   * @param {string} time Heure au format HH:MM
   * @returns {string} DateTime au format SQL
   */
  formatToSqlDateTime(date, time) {
    return `${date} ${time}:00`;
  },

  /**
   * Calcule l'heure de fin en fonction de la date, de l'heure et de la durée
   * @param {string} date Date au format YYYY-MM-DD
   * @param {string} time Heure au format HH:MM
   * @param {number} durationHours Durée en heures
   * @returns {string} Heure de fin au format SQL DateTime
   */
  calculateEndDateTime(date, time, durationHours = 2) {
    const [hours, minutes] = time.split(':').map(Number);
    const endDate = new Date(`${date}T${hours}:${minutes}:00`);
    endDate.setHours(endDate.getHours() + durationHours);
    
    const endDateStr = endDate.toISOString().split('T')[0];
    const endTimeStr = endDate.toTimeString().substring(0, 5);
    
    return `${endDateStr} ${endTimeStr}:00`;
  }
};

export default reservationService; 