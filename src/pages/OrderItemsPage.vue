<template>
  <div class="order-items-page">
    <header class="page-header">
      <div class="header-content">
        <h1>Gestion des Articles de Commande</h1>
        <div class="actions">
          <button class="action-button" @click="refreshData" :class="{ 'loading': isLoading }">
            <font-awesome-icon icon="sync" />
            <span>Actualiser</span>
          </button>
        </div>
      </div>
    </header>

    <div class="filters-container">
      <div class="search-box">
        <font-awesome-icon icon="search" />
        <input 
          type="text" 
          v-model="searchQuery" 
          placeholder="Rechercher un article..." 
        />
      </div>
      <div class="filters">
        <div class="filter">
          <label>Statut</label>
          <select v-model="statusFilter">
            <option value="all">Tous</option>
            <option value="pending">En attente</option>
            <option value="in_progress">En préparation</option>
            <option value="prepared">Préparé</option>
            <option value="cancelled">Annulé</option>
          </select>
        </div>
        <div class="filter">
          <label>Commande</label>
          <select v-model="orderFilter">
            <option value="all">Toutes</option>
            <option v-for="order in uniqueOrders" :key="order.id" :value="order.id">
              #{{ order.number }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Liste des articles -->
    <div v-if="!isLoading && filteredOrderItems.length > 0" class="item-list">
      <div v-for="item in filteredOrderItems" :key="item.id" class="order-item" :class="{ 'prepared': item.preparation_status === 'prepared' }">
        <div class="item-info">
          <div class="item-header">
            <h3>{{ item.menu_item_name || item.name }}</h3>
            <span class="quantity">Quantité: {{ item.quantity }}</span>
          </div>
          <div class="item-details">
            <p>Commande: #{{ item.order ? item.order.number : item.order_id }}</p>
            <p>Prix: {{ formatPrice(item.price) }}</p>
            <p>Instructions: {{ item.special_instructions || item.instructions || 'Aucune' }}</p>
            <p class="status" :class="item.preparation_status">
              Statut: {{ formatStatus(item.preparation_status) }}
            </p>
          </div>
        </div>
        <div class="item-actions">
          <button @click="showUpdateQuantityModal(item)" class="btn update-btn">Modifier quantité</button>
          <button @click="openInstructionsModal(item)" class="btn instruction-btn">{{ item.special_instructions || item.instructions ? 'Modifier' : 'Ajouter' }} instructions</button>
          <button 
            @click="markAsPrepared(item)" 
            class="btn prepare-btn"
            :disabled="item.preparation_status === 'prepared' || isActionLoading"
            v-if="item.preparation_status !== 'prepared'"
          >
            <span v-if="isActionLoading">Chargement...</span>
            <span v-else>Marquer comme préparé</span>
          </button>
          <span v-else class="prepared-badge">Préparé ✓</span>
          <button @click="viewOrderDetails(item.order_id)" class="btn detail-btn">Voir commande</button>
        </div>
      </div>
    </div>

    <!-- État vide -->
    <div v-else-if="!isLoading && filteredOrderItems.length === 0" class="empty-state">
      <font-awesome-icon icon="box-open" size="3x" />
      <h3>Aucun article trouvé</h3>
      <p>Il n'y a aucun article correspondant à vos critères.</p>
    </div>

    <!-- État de chargement -->
    <div v-else class="loading-state">
      <font-awesome-icon icon="circle-notch" spin size="3x" />
      <p>Chargement des articles...</p>
    </div>

    <!-- Modal de mise à jour de la quantité -->
    <div v-if="showQuantityModal" class="modal-overlay">
      <div class="modal">
        <h2>Modifier la quantité</h2>
        <p>Article: {{ currentItem ? currentItem.name : '' }}</p>
        <form @submit.prevent="submitQuantityUpdate">
          <div class="form-group">
            <label>Quantité</label>
            <input 
              v-model.number="newQuantity" 
              type="number" 
              min="1" 
              required 
            />
          </div>
          <div class="modal-actions">
            <button type="submit" class="primary" :disabled="isActionLoading">Enregistrer</button>
            <button type="button" @click="closeModal" :disabled="isActionLoading">Annuler</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal d'ajout d'instructions -->
    <div v-if="showInstructionsModal" class="modal-overlay">
      <div class="modal">
        <h2>Ajouter des instructions</h2>
        <p>Article: {{ currentItem ? currentItem.name : '' }}</p>
        <form @submit.prevent="submitInstructions">
          <div class="form-group">
            <label>Instructions spéciales</label>
            <textarea 
              v-model="newInstructions" 
              placeholder="Ajouter des instructions spéciales..."
              rows="4"
              required
            ></textarea>
          </div>
          <div class="modal-actions">
            <button type="submit" class="primary" :disabled="isActionLoading">Enregistrer</button>
            <button type="button" @click="closeModal" :disabled="isActionLoading">Annuler</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Notification -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      <span>{{ notification.message }}</span>
      <button @click="closeNotification" class="close-button">
        <font-awesome-icon icon="times" />
      </button>
    </div>
  </div>
</template>

<script>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import apiService from '@/services/api';

export default {
  name: 'OrderItemsPage',
  components: {
    FontAwesomeIcon
  },
  data() {
    return {
      orderItems: [],
      isLoading: false,
      isActionLoading: false,
      searchQuery: '',
      statusFilter: 'all',
      orderFilter: 'all',
      isKitchenStaff: false,
      
      // Modals
      showQuantityModal: false,
      showInstructionsModal: false,
      currentItem: null,
      newQuantity: 1,
      newInstructions: '',
      
      // Notification
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      },
      
      // Données fictives pour la démonstration
      mockOrderItems: [
        {
          id: 1,
          name: 'Pizza Margherita',
          order_id: 1,
          order: { id: 1, number: 'CMD001' },
          price: 12.99,
          quantity: 2,
          preparation_status: 'pending',
          instructions: 'Bien cuite'
        },
        {
          id: 2,
          name: 'Coca-Cola',
          order_id: 1,
          order: { id: 1, number: 'CMD001' },
          price: 2.50,
          quantity: 2,
          preparation_status: 'prepared',
          instructions: 'Avec glaçons'
        },
        {
          id: 3,
          name: 'Salade César',
          order_id: 2,
          order: { id: 2, number: 'CMD002' },
          price: 8.99,
          quantity: 1,
          preparation_status: 'in_progress',
          instructions: 'Sans sauce'
        }
      ]
    };
  },
  computed: {
    filteredOrderItems() {
      let items = this.orderItems;
      
      // Filtre par recherche
      if (this.searchQuery) {
        const searchLower = this.searchQuery.toLowerCase();
        items = items.filter(item => 
          item.name.toLowerCase().includes(searchLower) ||
          (item.instructions && item.instructions.toLowerCase().includes(searchLower))
        );
      }
      
      // Filtre par statut
      if (this.statusFilter !== 'all') {
        items = items.filter(item => item.preparation_status === this.statusFilter);
      }
      
      // Filtre par commande
      if (this.orderFilter !== 'all') {
        const orderId = parseInt(this.orderFilter);
        items = items.filter(item => item.order_id === orderId || (item.order && item.order.id === orderId));
      }
      
      return items;
    },
    
    uniqueOrders() {
      const orders = new Map();
      
      this.orderItems.forEach(item => {
        if (item.order) {
          orders.set(item.order.id, item.order);
        } else if (item.order_id) {
          orders.set(item.order_id, { id: item.order_id, number: `Commande #${item.order_id}` });
        }
      });
      
      return Array.from(orders.values());
    }
  },
  created() {
    this.fetchOrderItems();
    
    // Simulation: vérifier si l'utilisateur est du personnel de cuisine
    const userRole = localStorage.getItem('userRole');
    this.isKitchenStaff = userRole === 'kitchen' || userRole === 'admin';
  },
  methods: {
    async fetchOrderItems() {
      this.isLoading = true;
      try {
        const response = await apiService.orderItems.getAll();
        if (response && response.data) {
          this.orderItems = response.data;
        } else {
          // En mode développement, utiliser les données fictives
          await new Promise(resolve => setTimeout(resolve, 500));
          this.orderItems = this.mockOrderItems;
        }
      } catch (error) {
        console.error('Erreur lors du chargement des articles:', error);
        if (process.env.NODE_ENV !== 'production') {
          await new Promise(resolve => setTimeout(resolve, 500));
          this.orderItems = this.mockOrderItems;
        }
        this.showNotification('Erreur lors du chargement des articles', 'error');
      } finally {
        this.isLoading = false;
      }
    },
    
    refreshData() {
      this.fetchOrderItems();
    },
    
    viewOrderDetails(orderId) {
      // Rediriger vers la page de détail de la commande
      this.$router.push(`/orders/${orderId}`);
    },
    
    showUpdateQuantityModal(item) {
      this.currentItem = item;
      this.newQuantity = item.quantity;
      this.showQuantityModal = true;
    },
    
    async submitQuantityUpdate() {
      if (!this.currentItem) return;
      
      this.isActionLoading = true;
      try {
        await apiService.orderItems.updateQuantity(this.currentItem.id, { quantity: this.newQuantity });
        
        // Mettre à jour l'item dans le tableau
        const index = this.orderItems.findIndex(item => item.id === this.currentItem.id);
        if (index !== -1) {
          this.orderItems[index].quantity = this.newQuantity;
        }
        
        this.showNotification('Quantité mise à jour avec succès');
        this.closeModal();
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la quantité:', error);
        this.showNotification('Erreur lors de la mise à jour de la quantité', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    openInstructionsModal(item) {
      this.currentItem = item;
      this.newInstructions = item.instructions || '';
      this.showInstructionsModal = true;
    },
    
    async submitInstructions() {
      if (!this.currentItem) return;
      
      this.isActionLoading = true;
      try {
        await apiService.orderItems.addInstructions(this.currentItem.id, { instructions: this.newInstructions });
        
        // Mettre à jour l'item dans le tableau
        const index = this.orderItems.findIndex(item => item.id === this.currentItem.id);
        if (index !== -1) {
          this.orderItems[index].instructions = this.newInstructions;
        }
        
        this.showNotification('Instructions mises à jour avec succès');
        this.closeModal();
      } catch (error) {
        console.error('Erreur lors de la mise à jour des instructions:', error);
        this.showNotification('Erreur lors de la mise à jour des instructions', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    async markAsPrepared(item) {
      this.isActionLoading = true;
      try {
        await apiService.orderItems.markAsPrepared(item.id);
        
        // Mettre à jour l'item dans le tableau
        const index = this.orderItems.findIndex(i => i.id === item.id);
        if (index !== -1) {
          this.orderItems[index].preparation_status = 'prepared';
        }
        
        this.showNotification('Article marqué comme préparé avec succès');
      } catch (error) {
        console.error('Erreur lors du marquage de l\'article comme préparé:', error);
        this.showNotification('Erreur lors du marquage de l\'article comme préparé', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    closeModal() {
      this.showQuantityModal = false;
      this.showInstructionsModal = false;
      this.currentItem = null;
    },
    
    formatStatus(status) {
      const statusMap = {
        'pending': 'En attente',
        'in_progress': 'En préparation',
        'prepared': 'Préparé',
        'cancelled': 'Annulé'
      };
      return statusMap[status] || 'Inconnu';
    },
    
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
    },
    
    showNotification(message, type = 'success') {
      // Effacer tout timeout existant
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
      
      this.notification = {
        show: true,
        message: message,
        type: type,
        timeout: setTimeout(() => {
          this.closeNotification();
        }, 5000)
      };
    },
    
    closeNotification() {
      this.notification.show = false;
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
    }
  }
};
</script>

<style scoped>
.order-items-page {
  padding: 1rem;
  position: relative;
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

.filters-container {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 250px;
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
  flex-wrap: wrap;
}

.filter {
  min-width: 150px;
}

.filter label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.85rem;
  color: #666;
}

.filter select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: white;
}

.item-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.order-item {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f5f5f5;
  border-bottom: 1px solid #eee;
}

.item-name {
  font-weight: 600;
  font-size: 1.1rem;
}

.quantity {
  font-size: 0.85rem;
  color: #777;
}

.item-details {
  padding: 1rem;
}

.item-details p {
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.item-details svg {
  color: #777;
}

.status {
  font-weight: bold;
}

.status.pending {
  color: #ffa500; /* Orange pour en attente */
}

.status.in_progress {
  color: #3498db; /* Bleu pour en cours */
}

.status.prepared {
  color: #2ecc71; /* Vert pour préparé */
}

.item-actions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 0.5rem;
  padding: 1rem;
  border-top: 1px solid #eee;
}

.btn {
  padding: 0.5rem;
  border: none;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.btn.update-btn {
  background: #E3F2FD;
  color: #1976D2;
}

.btn.update-btn:hover {
  background: #BBDEFB;
}

.btn.instruction-btn {
  background: #FFF9C4;
  color: #FBC02D;
}

.btn.instruction-btn:hover {
  background: #FFF59D;
}

.btn.prepare-btn {
  background: #E8F5E9;
  color: #43A047;
}

.btn.prepare-btn:hover {
  background: #C8E6C9;
}

.btn.detail-btn {
  background: #f5f5f5;
  color: #555;
}

.btn.detail-btn:hover {
  background: #e9e9e9;
}

.prepared-badge {
  background-color: #2ecc71;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-weight: bold;
}

.order-item.prepared {
  background-color: rgba(46, 204, 113, 0.1);
  border-left: 4px solid #2ecc71;
}

.empty-state, .loading-state {
  text-align: center;
  padding: 3rem;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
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
  max-width: 500px;
  width: 90%;
  box-shadow: 0 4px 24px rgba(0,0,0,0.15);
}

.modal h2 {
  margin-top: 0;
  margin-bottom: 0.5rem;
  font-size: 1.4rem;
  color: #333;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: #555;
}

.form-group input, .form-group select, .form-group textarea {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
}

.modal-actions button {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
}

.modal-actions button.primary {
  background: #4CAF50;
  color: white;
}

.modal-actions button:not(.primary) {
  background: #f5f5f5;
  color: #555;
}

.notification {
  position: fixed;
  bottom: 1.5rem;
  right: 1.5rem;
  padding: 1rem 1.5rem;
  border-radius: 8px;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  min-width: 300px;
  max-width: 500px;
}

.notification.success {
  background: #4CAF50;
}

.notification.error {
  background: #F44336;
}

.notification.warning {
  background: #FFC107;
  color: #333;
}

.close-button {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 0;
  font-size: 0.9rem;
}

.notification.warning .close-button {
  color: #333;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-content h1 {
    font-size: 1.4rem;
  }
  
  .filters-container {
    flex-direction: column;
  }
  
  .search-box {
    width: 100%;
  }
  
  .filters {
    width: 100%;
  }
  
  .filter {
    flex: 1;
    min-width: 100%;
  }
  
  .item-list {
    grid-template-columns: 1fr;
  }
}
</style> 