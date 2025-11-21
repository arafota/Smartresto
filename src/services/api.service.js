import axios from 'axios';

// Configuration de base d'Axios
const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';
console.log('URL API configurée:', API_URL);

// Création de l'instance Axios avec configuration complète pour Laravel
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'X-Requested-With': 'XMLHttpRequest' // Important pour Laravel sanctum/fortify
  },
  withCredentials: true, // Nécessaire pour les cookies CSRF et authentification Laravel
  timeout: 30000 // 30 secondes pour les requêtes plus longues
});

// Intercepteur pour ajouter le token d'authentification à chaque requête
apiClient.interceptors.request.use(config => {
  // Récupérer le token depuis le localStorage plutôt que du store
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour gérer les réponses et les erreurs
apiClient.interceptors.response.use(
  response => response,
  error => {
    // Gestion des erreurs 401 (non autorisé)
    if (error.response && error.response.status === 401) {
      // Effacer le token sans utiliser le store
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirection vers la page de connexion
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Services API
const apiService = {
  // Service d'authentification
  auth: {
    login: (credentials) => apiClient.post('/auth/login', credentials),
    register: (userData) => apiClient.post('/auth/register', userData),
    logout: () => apiClient.post('/auth/logout'),
    getProfile: () => apiClient.get('/auth/me'),
    updateProfile: (profileData) => apiClient.put('/auth/profile', profileData),
    changePassword: (passwordData) => apiClient.post('/auth/change-password', passwordData),
    forgotPassword: (email) => apiClient.post('/auth/forgot-password', { email }),
    resetPassword: (resetData) => apiClient.post('/auth/reset-password', resetData)
  },
  
  // Service des tenants
  tenants: {
    getAll: () => apiClient.get('/tenants'),
    getById: (id) => apiClient.get(`/tenants/${id}`),
    create: (tenant) => apiClient.post('/tenants', tenant),
    update: (id, tenant) => apiClient.put(`/tenants/${id}`, tenant),
    delete: (id) => apiClient.delete(`/tenants/${id}`),
    updateSettings: (id, settings) => apiClient.put(`/tenants/${id}/settings`, settings),
    getAnalytics: (id, params = {}) => apiClient.get(`/tenants/${id}/analytics`, { params }),
    // Méthodes supplémentaires pour les fonctionnalités avancées
    getBySlug: (slug) => apiClient.get(`/tenants/slug/${slug}`),
    validateDomain: (domain) => apiClient.post('/tenants/validate-domain', { domain }),
    checkAvailability: (name) => apiClient.get('/tenants/check-availability', { params: { name } }),
    activateTenant: (id) => apiClient.post(`/tenants/${id}/activate`),
    deactivateTenant: (id) => apiClient.post(`/tenants/${id}/deactivate`),
    getStats: (id) => apiClient.get(`/tenants/${id}/stats`)
  },
  
  // Service des produits
  products: {
    getAll: (params = {}) => apiClient.get('/products', { params }),
    getById: (id) => apiClient.get(`/products/${id}`),
    create: (product) => apiClient.post('/products', product),
    update: (id, product) => apiClient.put(`/products/${id}`, product),
    delete: (id) => apiClient.delete(`/products/${id}`),
    addVariant: (productId, variantData) => apiClient.post(`/products/${productId}/variants`, variantData),
    updateAvailability: (productId, availabilityData) => apiClient.put(`/products/${productId}/availability`, availabilityData),
    uploadImages: (productId, imageFormData) => apiClient.post(`/products/${productId}/images`, imageFormData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  
  // Service des sections de menu
  menuSections: {
    getAll: (params = {}) => apiClient.get('/menu-sections', { params }),
    getById: (id) => apiClient.get(`/menu-sections/${id}`),
    create: (section) => apiClient.post('/menu-sections', section),
    update: (id, section) => apiClient.put(`/menu-sections/${id}`, section),
    delete: (id) => apiClient.delete(`/menu-sections/${id}`),
    reorder: (orderData) => apiClient.post('/menu-sections/reorder', orderData)
  },
  
  // Service des catégories
  categories: {
    getAll: () => apiClient.get('/categories'),
    getById: (id) => apiClient.get(`/categories/${id}`),
    create: (category) => apiClient.post('/categories', category),
    update: (id, category) => apiClient.put(`/categories/${id}`, category),
    delete: (id) => apiClient.delete(`/categories/${id}`),
    reorder: (orderData) => apiClient.post('/categories/reorder', orderData)
  },
  
  // Service des commandes
  orders: {
    getAll: () => apiClient.get('/orders'),
    getById: (id) => apiClient.get(`/orders/${id}`),
    create: (order) => apiClient.post('/orders', order),
    update: (id, order) => apiClient.put(`/orders/${id}`, order),
    delete: (id) => apiClient.delete(`/orders/${id}`),
    updateStatus: (id, status) => apiClient.put(`/orders/${id}/status`, { status }),
    processPayment: (id, paymentData) => apiClient.post(`/orders/${id}/payment`, paymentData),
    processRefund: (id, refundData) => apiClient.post(`/orders/${id}/refund`, refundData),
    generateKitchenTicket: (id) => apiClient.get(`/orders/${id}/kitchen-ticket`),
    generateInvoice: (id) => apiClient.get(`/orders/${id}/invoice`)
  },
  
  // Service des clients
  customers: {
    getAll: () => apiClient.get('/customers'),
    getById: (id) => apiClient.get(`/customers/${id}`),
    create: (customer) => apiClient.post('/customers', customer),
    update: (id, customer) => apiClient.put(`/customers/${id}`, customer),
    delete: (id) => apiClient.delete(`/customers/${id}`),
    getOrders: (id) => apiClient.get(`/customers/${id}/orders`),
    getLoyaltyPoints: (id) => apiClient.get(`/customers/${id}/loyalty-points`),
    addLoyaltyPoints: (id, pointsData) => apiClient.post(`/customers/${id}/loyalty-points`, pointsData)
  },
  
  // Service des tables
  tables: {
    getAll: () => apiClient.get('/tables'),
    getById: (id) => apiClient.get(`/tables/${id}`),
    create: (table) => apiClient.post('/tables', table),
    update: (id, table) => apiClient.put(`/tables/${id}`, table),
    delete: (id) => apiClient.delete(`/tables/${id}`)
  },
  
  // Service des réservations
  reservations: {
    getAll: () => apiClient.get('/reservations'),
    getById: (id) => apiClient.get(`/reservations/${id}`),
    create: (reservation) => apiClient.post('/reservations', reservation),
    update: (id, reservation) => apiClient.put(`/reservations/${id}`, reservation),
    delete: (id) => apiClient.delete(`/reservations/${id}`),
    checkAvailability: (params) => apiClient.get('/reservations/availability', { params }),
    updateStatus: (id, status) => apiClient.put(`/reservations/${id}/status`, { status }),
    confirm: (id) => apiClient.post(`/reservations/${id}/confirm`)
  }
};

export default apiService; 