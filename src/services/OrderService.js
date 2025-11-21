import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000/api'

export class OrderService {
  constructor() {
    this.axios = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    })
  }

  /**
   * Récupère toutes les commandes
   * @returns {Promise} Promesse avec les données des commandes
   */
  getAllOrders() {
    return this.axios.get('/orders')
  }

  /**
   * Récupère une commande par son ID
   * @param {number} id - ID de la commande
   * @returns {Promise} Promesse avec les données de la commande
   */
  getOrderById(id) {
    return this.axios.get(`/orders/${id}`)
  }

  /**
   * Récupère les commandes d'un client spécifique
   * @param {number} clientId - ID du client
   * @returns {Promise} Promesse avec les données des commandes du client
   */
  getOrdersByClient(clientId) {
    return this.axios.get(`/orders/client/${clientId}`)
  }

  /**
   * Crée une nouvelle commande
   * @param {Object} order - Données de la commande à créer
   * @returns {Promise} Promesse avec la commande créée
   */
  createOrder(order) {
    return this.axios.post('/orders', order)
  }

  /**
   * Met à jour une commande existante
   * @param {number} id - ID de la commande
   * @param {Object} order - Données mises à jour de la commande
   * @returns {Promise} Promesse avec la commande mise à jour
   */
  updateOrder(id, order) {
    return this.axios.put(`/orders/${id}`, order)
  }

  /**
   * Met à jour le statut d'une commande
   * @param {number} id - ID de la commande
   * @param {string} status - Nouveau statut de la commande
   * @returns {Promise} Promesse avec la commande mise à jour
   */
  updateOrderStatus(id, status) {
    return this.axios.patch(`/orders/${id}/status`, { status })
  }

  /**
   * Supprime une commande
   * @param {number} id - ID de la commande à supprimer
   * @returns {Promise} Promesse avec le résultat de la suppression
   */
  deleteOrder(id) {
    return this.axios.delete(`/orders/${id}`)
  }
  
  /**
   * Récupère les commandes par statut
   * @param {string} status - Statut des commandes à récupérer
   * @returns {Promise} Promesse avec les données des commandes
   */
  getOrdersByStatus(status) {
    return this.axios.get(`/orders/status/${status}`)
  }
} 