import axios from '@/plugins/axios';

const apiService = {
  auth: {
    login(credentials) {
      return axios.post('/auth/login', credentials);
    },
    register(userData) {
      return axios.post('/auth/register', userData);
    },
    logout() {
      return axios.post('/auth/logout');
    },
    me() {
      return axios.get('/auth/me');
    }
  },

  restaurants: {
    getAll() {
      return axios.get('/restaurants');
    },
    getById(id) {
      return axios.get(`/restaurants/${id}`);
    },
    getCurrent() {
      return axios.get('/restaurants/current');
    },
    create(data) {
      return axios.post('/restaurants', data);
    },
    update(id, data) {
      return axios.put(`/restaurants/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/restaurants/${id}`);
    }
  },

  kitchenStations: {
    getAll() {
      return axios.get('/kitchen-stations');
    },
    getById(id) {
      return axios.get(`/kitchen-stations/${id}`);
    },
    create(data) {
      return axios.post('/kitchen-stations', data);
    },
    update(id, data) {
      return axios.put(`/kitchen-stations/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/kitchen-stations/${id}`);
    },
    assignStaff(stationId, staffData) {
      return axios.post(`/kitchen-stations/${stationId}/assign-staff`, staffData);
    },
    updateStatus(stationId, statusData) {
      return axios.put(`/kitchen-stations/${stationId}/status`, statusData);
    },
    getMetrics(stationId) {
      return axios.get(`/kitchen-stations/${stationId}/metrics`);
    }
  },

  categories: {
    getAll() {
      return axios.get('/categories');
    },
    getById(id) {
      return axios.get(`/categories/${id}`);
    },
    create(data) {
      return axios.post('/categories', data);
    },
    update(id, data) {
      return axios.put(`/categories/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/categories/${id}`);
    },
    reorder(orderData) {
      return axios.post('/categories/reorder', orderData);
    }
  },

  orders: {
    getAll() {
      return axios.get('/orders');
    },
    getById(id) {
      return axios.get(`/orders/${id}`);
    },
    create(data) {
      return axios.post('/orders', data);
    },
    update(id, data) {
      return axios.put(`/orders/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/orders/${id}`);
    },
    updateStatus(id, statusData) {
      return axios.put(`/orders/${id}/status`, statusData);
    },
    processPayment(id, paymentData) {
      return axios.post(`/orders/${id}/payment`, paymentData);
    },
    processRefund(id, refundData) {
      return axios.post(`/orders/${id}/refund`, refundData);
    },
    generateKitchenTicket(id) {
      return axios.get(`/orders/${id}/kitchen-ticket`, { responseType: 'blob' });
    },
    generateInvoice(id) {
      return axios.get(`/orders/${id}/invoice`, { responseType: 'blob' });
    }
  },

  inventory: {
    getAll() {
      return axios.get('/inventory');
    },
    getById(id) {
      return axios.get(`/inventory/${id}`);
    },
    create(data) {
      return axios.post('/inventory', data);
    },
    update(id, data) {
      return axios.put(`/inventory/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/inventory/${id}`);
    },
    adjustQuantity(id, adjustData) {
      return axios.post(`/inventory/${id}/adjust`, adjustData);
    },
    recordWaste(id, wasteData) {
      return axios.post(`/inventory/${id}/waste`, wasteData);
    },
    transfer(id, transferData) {
      return axios.post(`/inventory/${id}/transfer`, transferData);
    },
    getTransactions(id) {
      return axios.get(`/inventory/${id}/transactions`);
    },
    updateCosts(id, costsData) {
      return axios.put(`/inventory/${id}/costs`, costsData);
    },
    getReports() {
      return axios.get('/inventory-reports');
    },
    getLowStockAlerts() {
      return axios.get('/low-stock-alerts');
    },
    getPurchaseSuggestions() {
      return axios.get('/purchase-suggestions');
    }
  },

  menuItems: {
    getAll() {
      return axios.get('/menu-items');
    },
    create(data) {
      return axios.post('/menu-items', data);
    },
    update(id, data) {
      return axios.put(`/menu-items/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/menu-items/${id}`);
    }
  },

  menuSections: {
    getAll() {
      return axios.get('/menu-sections');
    },
    getById(id) {
      return axios.get(`/menu-sections/${id}`);
    },
    create(data) {
      return axios.post('/menu-sections', data);
    },
    update(id, data) {
      return axios.put(`/menu-sections/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/menu-sections/${id}`);
    },
    reorder(orderData) {
      return axios.post('/menu-sections/reorder', orderData);
    }
  },

  products: {
    getAll() {
      return axios.get('/products');
    },
    getById(id) {
      return axios.get(`/products/${id}`);
    },
    create(data) {
      return axios.post('/products', data);
    },
    update(id, data) {
      return axios.put(`/products/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/products/${id}`);
    },
    addVariant(productId, variantData) {
      return axios.post(`/products/${productId}/variants`, variantData);
    },
    updateAvailability(productId, availabilityData) {
      return axios.put(`/products/${productId}/availability`, availabilityData);
    },
    uploadImages(productId, imageFormData) {
      return axios.post(`/products/${productId}/images`, imageFormData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
    }
  },

  predictions: {
    getSalesForecasts() {
      return axios.get('/predictions/sales');
    },
    getStockPredictions() {
      return axios.get('/predictions/stock');
    },
    getCustomerRecommendations(customerId) {
      return axios.get(`/predictions/recommendations/${customerId}`);
    }
  },

  analytics: {
    getDashboardStats() {
      return axios.get('/analytics/dashboard');
    },
    getSalesStats(params) {
      return axios.get('/analytics/sales', { params });
    },
    getInventoryStats(params) {
      return axios.get('/analytics/inventory', { params });
    }
  },

  promotions: {
    getAll() {
      return axios.get('/promotions');
    },
    getById(id) {
      return axios.get(`/promotions/${id}`);
    },
    create(data) {
      return axios.post('/promotions', data);
    },
    update(id, data) {
      return axios.put(`/promotions/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/promotions/${id}`);
    },
    validateCode(code) {
      return axios.post('/promotions/validate-code', { code });
    },
    getUsage(id) {
      return axios.get(`/promotions/${id}/usage`);
    }
  },

  employees: {
    getAll() {
      return axios.get('/employees');
    },
    getById(id) {
      return axios.get(`/employees/${id}`);
    },
    create(data) {
      return axios.post('/employees', data);
    },
    update(id, data) {
      return axios.put(`/employees/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/employees/${id}`);
    },
    setSchedule(id, scheduleData) {
      return axios.post(`/employees/${id}/schedule`, scheduleData);
    },
    markAttendance(id, attendanceData) {
      return axios.post(`/employees/${id}/attendance`, attendanceData);
    },
    getPerformance(id) {
      return axios.get(`/employees/${id}/performance`);
    }
  },

  orderItems: {
    getAll() {
      return axios.get('/order-items');
    },
    getById(id) {
      return axios.get(`/order-items/${id}`);
    },
    create(data) {
      return axios.post('/order-items', data);
    },
    update(id, data) {
      return axios.put(`/order-items/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/order-items/${id}`);
    },
    updateQuantity(id, quantityData) {
      return axios.put(`/order-items/${id}/quantity`, quantityData);
    },
    addModifiers(id, modifiersData) {
      return axios.post(`/order-items/${id}/modifiers`, modifiersData);
    },
    addInstructions(id, instructionsData) {
      return axios.post(`/order-items/${id}/instructions`, instructionsData);
    },
    getPreparationStatus(id) {
      return axios.get(`/order-items/${id}/preparation-status`);
    },
    markAsPrepared(id) {
      return axios.post(`/order-items/${id}/mark-prepared`);
    }
  },

  // Service pour les tables du restaurant
  tables: {
    getAll() {
      return axios.get('/tables');
    },
    getById(id) {
      return axios.get(`/tables/${id}`);
    },
    create(data) {
      return axios.post('/tables', data);
    },
    update(id, data) {
      return axios.put(`/tables/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/tables/${id}`);
    },
    updateStatus(id, statusData) {
      return axios.put(`/tables/${id}/status`, statusData);
    },
    reserve(id, reservationData) {
      return axios.post(`/tables/${id}/reserve`, reservationData);
    }
  },

  suppliers: {
    getAll() {
      return axios.get('/suppliers');
    },
    getById(id) {
      return axios.get(`/suppliers/${id}`);
    },
    create(data) {
      return axios.post('/suppliers', data);
    },
    update(id, data) {
      return axios.put(`/suppliers/${id}`, data);
    },
    delete(id) {
      return axios.delete(`/suppliers/${id}`);
    },
    getOrders(id) {
      return axios.get(`/suppliers/${id}/orders`);
    },
    getInventory(id) {
      return axios.get(`/suppliers/${id}/inventory`);
    },
    createOrder(id, orderData) {
      return axios.post(`/suppliers/${id}/orders`, orderData);
    }
  }
};

export default apiService;