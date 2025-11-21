import axios from 'axios'

const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:3000/api'

export class ProductService {
  constructor() {
    this.axios = axios.create({
      baseURL: API_URL,
      headers: {
        'Content-Type': 'application/json'
      }
    })
  }

  /**
   * Récupère tous les produits
   * @returns {Promise} Promesse avec les données des produits
   */
  getAllProducts() {
    return this.axios.get('/products')
  }

  /**
   * Récupère un produit par son ID
   * @param {number} id - ID du produit
   * @returns {Promise} Promesse avec les données du produit
   */
  getProductById(id) {
    return this.axios.get(`/products/${id}`)
  }

  /**
   * Crée un nouveau produit
   * @param {Object} product - Données du produit à créer
   * @returns {Promise} Promesse avec le produit créé
   */
  createProduct(product) {
    return this.axios.post('/products', product)
  }

  /**
   * Met à jour un produit existant
   * @param {number} id - ID du produit
   * @param {Object} product - Données mises à jour du produit
   * @returns {Promise} Promesse avec le produit mis à jour
   */
  updateProduct(id, product) {
    return this.axios.put(`/products/${id}`, product)
  }

  /**
   * Supprime un produit
   * @param {number} id - ID du produit à supprimer
   * @returns {Promise} Promesse avec le résultat de la suppression
   */
  deleteProduct(id) {
    return this.axios.delete(`/products/${id}`)
  }

  /**
   * Met à jour le stock d'un produit
   * @param {number} id - ID du produit
   * @param {number} quantity - Nouvelle quantité en stock
   * @returns {Promise} Promesse avec le produit mis à jour
   */
  updateProductStock(id, quantity) {
    return this.axios.patch(`/products/${id}/stock`, { quantity })
  }

  /**
   * Met à jour la disponibilité d'un produit
   * @param {number} id - ID du produit
   * @param {boolean} availability - Nouvel état de disponibilité
   * @returns {Promise} Promesse avec le produit mis à jour
   */
  updateProductAvailability(id, availability) {
    return this.axios.patch(`/products/${id}/availability`, { availability })
  }

  /**
   * Recherche des produits par nom, description ou catégorie
   * @param {string} query - Terme de recherche
   * @returns {Promise} Promesse avec les produits correspondants
   */
  searchProducts(query) {
    return this.axios.get(`/products/search?q=${encodeURIComponent(query)}`)
  }

  /**
   * Récupère les produits par catégorie
   * @param {number} categoryId - ID de la catégorie
   * @returns {Promise} Promesse avec les produits de la catégorie
   */
  getProductsByCategory(categoryId) {
    return this.axios.get(`/products/category/${categoryId}`)
  }
} 