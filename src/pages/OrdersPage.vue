<template>
  <div>
  <div class="orders-page">
    <header class="page-header">
      <div class="header-content">
        <h1>Gestion des Commandes</h1>
        <div class="actions">
          <button class="action-button" @click="refreshData" :class="{ 'loading': isLoading }">
            <font-awesome-icon icon="sync" />
            <span>Actualiser</span>
          </button>
          <button class="action-button primary" @click="showNewOrderModal">
            <font-awesome-icon icon="plus" />
            <span>Nouvelle commande</span>
          </button>
        </div>
      </div>
    </header>

    <div class="orders-container">
      <div class="filter-bar">
        <div class="search-box">
          <font-awesome-icon icon="search" />
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Rechercher une commande..." 
          />
        </div>
        <div class="filters">
          <div class="filter">
            <label>Statut</label>
            <select v-model="statusFilter">
              <option value="all">Tous</option>
              <option value="pending">En attente</option>
              <option value="in_progress">En préparation</option>
              <option value="ready">Prêt</option>
              <option value="delivered">Livré</option>
              <option value="cancelled">Annulé</option>
            </select>
          </div>
        </div>
      </div>

      <div class="orders-list" v-if="!isLoading && orders.length > 0">
        <div 
          v-for="order in orders" 
          :key="order.id" 
          class="order-card"
          :class="{ 'urgent': order.isUrgent }"
        >
          <div class="order-header">
            <div class="order-number">#{{ order.number }}</div>
            <div class="order-status" :class="order.status">
              {{ getStatusLabel(order.status) }}
            </div>
          </div>
          <div class="order-body">
            <p class="order-table">
              <font-awesome-icon icon="chair" />
              Table {{ order.tableNumber }}
            </p>
            <p class="order-time">
              <font-awesome-icon icon="clock" />
              {{ formatTime(order.createdAt) }}
            </p>
            <p class="order-items">
              <font-awesome-icon icon="utensils" />
              {{ order.items.length }} article(s)
            </p>
          </div>
          <div class="order-footer">
            <button class="order-action" @click="viewOrder(order)">
              <font-awesome-icon icon="eye" />
              <span>Détails</span>
            </button>
            <button class="order-action" @click="updateStatus(order)">
              <font-awesome-icon icon="edit" />
              <span>Statut</span>
            </button>
          </div>
          <div class="order-additional-actions">
            <button class="order-action kitchen-ticket" @click="generateKitchenTicket(order)">
              <font-awesome-icon icon="receipt" />
              <span>Ticket cuisine</span>
            </button>
            <button class="order-action invoice" @click="generateInvoice(order)">
              <font-awesome-icon icon="file-invoice" />
              <span>Facture</span>
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" v-else-if="!isLoading && orders.length === 0">
        <font-awesome-icon icon="clipboard-list" size="3x" />
        <h3>Aucune commande trouvée</h3>
        <p>Il n'y a aucune commande correspondant à vos critères.</p>
      </div>

      <div class="loading-state" v-if="isLoading">
        <font-awesome-icon icon="circle-notch" spin size="3x" />
        <p>Chargement des commandes...</p>
      </div>
    </div>

    <div v-if="showOrderModal" class="modal-overlay">
      <div class="modal">
        <h2>Nouvelle Commande</h2>
        <form @submit.prevent="submitNewOrder">
          <div class="form-group">
            <label>Table</label>
            <input v-model="newOrder.tableNumber" type="number" min="1" required />
          </div>
          
          <div class="form-group">
            <label>Utilisateur</label>
            <input v-model.number="newOrder.user_id" type="number" min="1" required />
          </div>
          
          <div class="order-items-section">
            <h3>Articles</h3>
            <div v-for="(item, idx) in newOrder.items" :key="idx" class="order-item-form">
              <input v-model="item.name" placeholder="Nom de l'article" required />
              <input v-model.number="item.quantity" type="number" min="1" placeholder="Qté" required @change="updateTotalAmount" />
              <input v-model.number="item.price" type="number" min="0" step="0.01" placeholder="Prix" required @change="updateTotalAmount" />
              <button type="button" @click="removeOrderItem(idx)" v-if="newOrder.items.length > 1">-</button>
            </div>
            <button type="button" class="add-item-btn" @click="addOrderItem">Ajouter un article</button>
          </div>
          
          <div class="order-total">
            <p>Total: {{ formatPrice(calculateTotalAmount()) }}</p>
          </div>
          
          <div class="modal-actions">
            <button type="submit" class="primary">Enregistrer</button>
            <button type="button" @click="closeOrderModal">Annuler</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
</template>

<script>
import { ref, reactive, onMounted, watch } from 'vue'; 
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import apiService from '@/services/api';

export default {
  name: 'OrdersPage',
  components: {
    FontAwesomeIcon
  },
  setup() {
    // Déclaration des refs et variables réactives
    const orders = ref([]);
    const allOrders = ref([]); 
    const isLoading = ref(false);
    const searchQuery = ref('');
    const statusFilter = ref('all');
    const showOrderModal = ref(false);
    
    // Nouveaux items pour résoudre l'erreur
    const mockOrders = [
      {
        id: 1,
        number: 'CMD001',
        tableNumber: 5,
        status: 'pending',
        createdAt: new Date(),
        items: [
          { id: 1, name: 'Pizza Margherita', quantity: 2, price: 12.99 },
          { id: 2, name: 'Coca-Cola', quantity: 2, price: 2.50 }
        ],
        isUrgent: true
      },
      // Autres commandes mock...
    ];
    
    const newOrder = reactive({
      tableNumber: '',
      items: [
        { name: '', quantity: 1, price: 0 }
      ],
      user_id: 1,
      total_amount: 0
    });

    // Déclaration des méthodes
    const applyFilters = () => {
      // Filtrer les commandes selon les critères
      let filtered = allOrders.value;
      if (statusFilter.value !== 'all') {
        filtered = filtered.filter(order => order.status === statusFilter.value);
      }
      if (searchQuery.value) {
        const searchLower = searchQuery.value.toLowerCase();
        filtered = filtered.filter(order =>
          order.number.toLowerCase().includes(searchLower) ||
          ('Table ' + order.tableNumber).toLowerCase().includes(searchLower)
        );
      }
      orders.value = filtered;
    };
    
    // Observe les changements des filtres
    watch(searchQuery, () => {
      applyFilters();
    });
    
    watch(statusFilter, () => {
      applyFilters();
    });
    
    const fetchOrders = async () => {
      isLoading.value = true;
      try {
        // Appel à l'API pour récupérer les commandes
        const response = await apiService.orders.getAll();
        if (response && response.data) {
          // On suppose que response.data est un tableau d'objets commandes
          allOrders.value = response.data;
        } else {
          await new Promise(resolve => setTimeout(resolve, 500));
          allOrders.value = mockOrders;
        }
        applyFilters();
      } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
        if (process.env.NODE_ENV !== 'production') {
          await new Promise(resolve => setTimeout(resolve, 500));
          allOrders.value = mockOrders;
          applyFilters();
        }
      } finally {
        isLoading.value = false;
      }
    };
    
    // Exécuter fetchOrders au montage du composant
    onMounted(() => {
      fetchOrders();
    });
    
    const viewOrder = (order) => {
      // Rediriger vers la page de détails de la commande
      console.log('Affichage des détails de la commande:', order.id);
      // this.$router.push(`/orders/${order.id}`);
    };
    
    const updateStatus = async (order) => {
      try {
        const statusFlow = {
          'pending': 'in_progress',
          'in_progress': 'ready',
          'ready': 'delivered'
        };
        const newStatus = statusFlow[order.status] || 'pending';
        await apiService.orders.updateStatus(order.id, { status: newStatus });
        order.status = newStatus;
        showNotification(`Statut de la commande #${order.number} mis à jour: ${getStatusLabel(newStatus)}`);
        refreshData();
      } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        showNotification('Erreur lors de la mise à jour du statut', 'error');
      }
    };
    
    const showNotification = (message, type = 'success') => {
      // À remplacer par un vrai système de notification si besoin
      alert(`[${type.toUpperCase()}] ${message}`);
    };
    
    const showNewOrderModal = () => {
      showOrderModal.value = true;
      newOrder.tableNumber = '';
      newOrder.items = [
        { name: '', quantity: 1, price: 0 }
      ];
      newOrder.total_amount = 0;
    };
    
    const closeOrderModal = () => {
      showOrderModal.value = false;
    };
    
    const calculateTotalAmount = () => {
      return newOrder.items.reduce((total, item) => {
        return total + (parseFloat(item.price) * parseInt(item.quantity));
      }, 0);
    };
    
    const submitNewOrder = async () => {
      try {
        isLoading.value = true;
        
        // Calculer le montant total
        const total_amount = calculateTotalAmount();
        
        // Préparation des données pour la création de la commande
        const orderPayload = {
          table_number: parseInt(newOrder.tableNumber),
          status: 'pending',
          items: newOrder.items.map(item => ({
            name: item.name,
            quantity: parseInt(item.quantity),
            price: parseFloat(item.price),
            instructions: ''
          })),
          user_id: newOrder.user_id,
          total_amount: total_amount
        };
        
        console.log('Envoi des données de commande:', orderPayload);
        
        // Création de la commande avec tous les items en une seule requête
        const response = await apiService.orders.create(orderPayload);
        
        console.log('Réponse de création de commande:', response.data);
        
        showNotification('Commande ajoutée avec succès');
        closeOrderModal();
        refreshData();
      } catch (error) {
        console.error('Erreur lors de la création de la commande:', error);
        if (error.response && error.response.data) {
          console.error('Détails de l\'erreur:', error.response.data);
        }
        showNotification('Erreur lors de la création de la commande: ' + (error.response?.data?.message || error.message), 'error');
      } finally {
        isLoading.value = false;
      }
    };
    
    const addOrderItem = () => {
      newOrder.items.push({ name: '', quantity: 1, price: 0 });
      updateTotalAmount();
    };
    
    const removeOrderItem = (index) => {
      if (newOrder.items.length > 1) {
        newOrder.items.splice(index, 1);
        updateTotalAmount();
      }
    };
    
    const getStatusLabel = (status) => {
      const labels = {
        pending: 'En attente',
        in_progress: 'En préparation',
        ready: 'Prêt',
        delivered: 'Livré',
        cancelled: 'Annulé'
      };
      return labels[status] || status;
    };
    
    const formatTime = (date) => {
      if (!date) {
        return 'Heure non disponible'; // Message par défaut si la date est indéfinie
      }
      const d = typeof date === 'string' ? new Date(date) : date;
      return d.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    };
    
    const generateKitchenTicket = async (order) => {
      try {
        const response = await apiService.orders.generateKitchenTicket(order.id);
        // Si le backend retourne un PDF ou un fichier, il faut gérer le type Blob
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (error) {
        console.error('Erreur lors de la génération du ticket cuisine:', error);
        showNotification('Erreur lors de la génération du ticket cuisine', 'error');
      }
    };
    
    const generateInvoice = async (order) => {
      try {
        const response = await apiService.orders.generateInvoice(order.id);
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
      } catch (error) {
        console.error('Erreur lors de la génération de la facture:', error);
        showNotification('Erreur lors de la génération de la facture', 'error');
      }
    };
    
    const processPayment = async (order, paymentData) => {
      try {
        await apiService.orders.processPayment(order.id, paymentData);
        showNotification(`Paiement traité pour la commande #${order.number}`);
        refreshData();
      } catch (error) {
        console.error('Erreur lors du traitement du paiement:', error);
        showNotification('Erreur lors du traitement du paiement', 'error');
      }
    };
    
    const processRefund = async (order, refundData) => {
      try {
        await apiService.orders.processRefund(order.id, refundData);
        showNotification(`Remboursement traité pour la commande #${order.number}`);
        refreshData();
      } catch (error) {
        console.error('Erreur lors du traitement du remboursement:', error);
        showNotification('Erreur lors du traitement du remboursement', 'error');
      }
    };
    
    const updateTotalAmount = () => {
      newOrder.total_amount = calculateTotalAmount();
    };
    
    const formatPrice = (price) => {
      return '€' + price.toFixed(2);
    };

    const refreshData = () => {
      fetchOrders();
    };

    // Retourner les objets et méthodes
    return {
      orders,
      allOrders,
      isLoading,
      searchQuery,
      statusFilter,
      showOrderModal,
      newOrder,
      mockOrders,
      fetchOrders,
      applyFilters,
      refreshData,
      viewOrder,
      updateStatus,
      showNotification,
      showNewOrderModal,
      closeOrderModal,
      calculateTotalAmount,
      submitNewOrder,
      addOrderItem,
      removeOrderItem,
      getStatusLabel,
      formatTime,
      generateKitchenTicket,
      generateInvoice,
      processPayment,
      processRefund,
      updateTotalAmount,
      formatPrice
    };
  }
};
</script>

<style scoped>
.orders-page {
  padding: 1rem;
}

.page-header {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #333;
}

.actions {
  display: flex;
  gap: 1rem;
}

.action-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  border: none;
  border-radius: 8px;
  background: #f5f5f5;
  color: #555;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.action-button:hover {
  background: #e9e9e9;
}

.action-button.primary {
  background: #4CAF50;
  color: white;
}

.action-button.primary:hover {
  background: #43A047;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  background: white;
  padding: 1rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-box {
  position: relative;
  flex: 1;
  margin-right: 1rem;
}

.search-box input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.95rem;
}

.search-box svg {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #999;
}

.filters {
  display: flex;
  gap: 1rem;
}

.filter label {
  display: block;
  margin-bottom: 0.25rem;
  font-size: 0.85rem;
  color: #666;
}

.filter select {
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
}

.orders-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.order-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
}

.order-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.order-card.urgent {
  border-left: 4px solid #f44336;
}

.order-header {
  padding: 1rem;
  background: #f9f9f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #eee;
}

.order-number {
  font-weight: 600;
  font-size: 1.1rem;
}

.order-status {
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-size: 0.8rem;
  font-weight: 500;
}

.order-status.pending {
  background: #FFF9C4;
  color: #FBC02D;
}

.order-status.in_progress {
  background: #E3F2FD;
  color: #1976D2;
}

.order-status.ready {
  background: #E8F5E9;
  color: #43A047;
}

.order-status.delivered {
  background: #E0F2F1;
  color: #00897B;
}

.order-status.cancelled {
  background: #FFEBEE;
  color: #E53935;
}

.order-body {
  padding: 1rem;
}

.order-body p {
  margin: 0.5rem 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.order-body svg {
  color: #777;
}

.order-footer {
  padding: 1rem;
  display: flex;
  gap: 0.5rem;
  border-top: 1px solid #eee;
}

.order-action {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  background: #f5f5f5;
  color: #555;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.order-action:hover {
  background: #e9e9e9;
}

.empty-state, .loading-state {
  text-align: center;
  padding: 3rem;
  color: #777;
}

.empty-state h3, .loading-state h3 {
  margin: 1rem 0;
  color: #555;
}

.empty-state svg, .loading-state svg {
  color: #ddd;
  margin-bottom: 1rem;
}

.order-additional-actions {
  padding: 1rem;
  display: flex;
  gap: 0.5rem;
}

.order-action.kitchen-ticket, .order-action.invoice {
  flex: 1;
  padding: 0.75rem;
  border: none;
  border-radius: 8px;
  background: #f5f5f5;
  color: #555;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.order-action.kitchen-ticket:hover, .order-action.invoice:hover {
  background: #e9e9e9;
}

.modal-overlay {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: #fff;
  padding: 2rem;
  border-radius: 10px;
  min-width: 320px;
  max-width: 95vw;
  box-shadow: 0 4px 24px rgba(0,0,0,0.15);
}

.order-item-form {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.order-items-section {
  margin: 1.5rem 0;
}

.order-items-section h3 {
  margin-bottom: 1rem;
  font-size: 1.1rem;
  color: #555;
}

.add-item-btn {
  padding: 0.5rem 1rem;
  background: #f0f0f0;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  margin-top: 0.5rem;
}

.add-item-btn:hover {
  background: #e0e0e0;
}

.order-total {
  margin: 1rem 0;
  font-weight: 600;
  font-size: 1.1rem;
  color: #333;
  text-align: right;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .filter-bar {
    flex-direction: column;
    gap: 1rem;
  }
  
  .search-box {
    margin-right: 0;
  }
}
</style>