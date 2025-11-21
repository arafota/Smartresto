<template>
  <div class="order-detail-page">
    <header class="page-header">
      <div class="header-content">
        <div class="back-button" @click="$router.push('/orders')">
          <font-awesome-icon icon="arrow-left" />
          <span>Retour aux commandes</span>
        </div>
        <h1>Commande #{{ order?.number || order?.id }}</h1>
        <div class="status" :class="order?.status || 'pending'">
          {{ getStatusLabel(order?.status) }}
        </div>
      </div>
    </header>

    <div class="order-container" v-if="!isLoading && order">
      <div class="order-info">
        <div class="info-card">
          <h3>Informations</h3>
          <div class="info-grid">
            <div class="info-item">
              <span class="label">Table</span>
              <span class="value">{{ order.tableNumber }}</span>
            </div>
            <div class="info-item">
              <span class="label">Date</span>
              <span class="value">{{ formatDate(order.createdAt) }}</span>
            </div>
            <div class="info-item">
              <span class="label">Articles</span>
              <span class="value">{{ order.items ? order.items.length : 0 }}</span>
            </div>
            <div class="info-item">
              <span class="label">Total</span>
              <span class="value bold">{{ formatPrice(calculateTotal()) }}</span>
            </div>
          </div>
        </div>

        <div class="actions-card">
          <h3>Actions</h3>
          <div class="action-buttons">
            <button @click="updateOrderStatus" :disabled="isActionLoading">
              <font-awesome-icon icon="sync-alt" />
              <span>Changer statut</span>
            </button>
            <button @click="generateKitchenTicket" :disabled="isActionLoading">
              <font-awesome-icon icon="receipt" />
              <span>Ticket cuisine</span>
            </button>
            <button @click="generateInvoice" :disabled="isActionLoading">
              <font-awesome-icon icon="file-invoice" />
              <span>Facture</span>
            </button>
            <button @click="showPaymentModal" :disabled="isActionLoading || order.status === 'cancelled'" class="primary">
              <font-awesome-icon icon="credit-card" />
              <span>Paiement</span>
            </button>
          </div>
        </div>
      </div>

      <div class="order-items">
        <h3>Articles de la commande</h3>
        <div v-if="order.items && order.items.length > 0">
          <OrderItemDetails 
            v-for="item in order.items" 
            :key="item.id" 
            :item="item"
            :isKitchenStaff="isKitchenStaff"
            @item-updated="handleItemUpdated"
            @notify="showNotification"
          />
        </div>
        <div v-else class="empty-items">
          <p>Aucun article dans cette commande</p>
        </div>
      </div>
    </div>

    <div class="loading-state" v-if="isLoading">
      <font-awesome-icon icon="circle-notch" spin size="3x" />
      <p>Chargement de la commande...</p>
    </div>

    <!-- Modal de paiement -->
    <div v-if="showingPaymentModal" class="modal-overlay">
      <div class="modal">
        <h2>Paiement de la commande</h2>
        <form @submit.prevent="processPayment">
          <div class="form-group">
            <label>Montant total</label>
            <input type="text" :value="formatPrice(calculateTotal())" disabled />
          </div>
          <div class="form-group">
            <label>Méthode de paiement</label>
            <select v-model="paymentData.method" required>
              <option value="cash">Espèces</option>
              <option value="card">Carte bancaire</option>
              <option value="mobile">Paiement mobile</option>
            </select>
          </div>
          <div class="form-group" v-if="paymentData.method === 'card'">
            <label>Numéro de carte (4 derniers chiffres)</label>
            <input 
              v-model="paymentData.cardLast4" 
              type="text" 
              maxlength="4" 
              pattern="[0-9]{4}" 
              placeholder="XXXX"
              required
            />
          </div>
          <div class="modal-actions">
            <button type="submit" class="primary" :disabled="isActionLoading">Confirmer</button>
            <button type="button" @click="closePaymentModal" :disabled="isActionLoading">Annuler</button>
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
import OrderItemDetails from '@/components/OrderItemDetails.vue';
import apiService from '@/services/api';

export default {
  name: 'OrderDetailPage',
  components: {
    FontAwesomeIcon,
    OrderItemDetails
  },
  data() {
    return {
      orderId: null,
      order: null,
      isLoading: true,
      isActionLoading: false,
      isKitchenStaff: false, // À remplacer par la logique d'authentification réelle
      showingPaymentModal: false,
      paymentData: {
        method: 'cash',
        cardLast4: ''
      },
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      }
    };
  },
  created() {
    this.orderId = this.$route.params.id;
    this.fetchOrder();
    
    // Simulation: vérifier si l'utilisateur est du personnel de cuisine
    // À remplacer par la logique d'authentification réelle
    const userRole = localStorage.getItem('userRole');
    this.isKitchenStaff = userRole === 'kitchen' || userRole === 'admin';
  },
  methods: {
    async fetchOrder() {
      this.isLoading = true;
      try {
        const response = await apiService.orders.getById(this.orderId);
        if (response && response.data) {
          this.order = response.data;
        } else {
          this.showNotification('Impossible de charger les détails de la commande', 'error');
        }
      } catch (error) {
        console.error('Erreur lors du chargement de la commande:', error);
        this.showNotification('Erreur lors du chargement de la commande', 'error');
      } finally {
        this.isLoading = false;
      }
    },
    
    getStatusLabel(status) {
      const labels = {
        'pending': 'En attente',
        'in_progress': 'En préparation',
        'ready': 'Prêt',
        'delivered': 'Livré',
        'cancelled': 'Annulé'
      };
      return labels[status] || 'Inconnu';
    },
    
    formatDate(date) {
      if (!date) return '';
      const d = typeof date === 'string' ? new Date(date) : date;
      return d.toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
    },
    
    calculateTotal() {
      if (!this.order || !this.order.items || !this.order.items.length) return 0;
      
      return this.order.items.reduce((total, item) => {
        const itemPrice = item.price * item.quantity;
        
        // Ajouter le prix des modificateurs si présents
        const modifiersPrice = item.modifiers ? 
          item.modifiers.reduce((modTotal, mod) => modTotal + (mod.price || 0), 0) : 0;
          
        return total + itemPrice + (modifiersPrice * item.quantity);
      }, 0);
    },
    
    async updateOrderStatus() {
      if (!this.order) return;
      
      this.isActionLoading = true;
      try {
        const statusFlow = {
          'pending': 'in_progress',
          'in_progress': 'ready',
          'ready': 'delivered',
          'delivered': 'completed'
        };
        
        const newStatus = statusFlow[this.order.status] || 'pending';
        await apiService.orders.updateStatus(this.orderId, { status: newStatus });
        
        this.order.status = newStatus;
        this.showNotification(`Statut de la commande mis à jour: ${this.getStatusLabel(newStatus)}`);
      } catch (error) {
        console.error('Erreur lors de la mise à jour du statut:', error);
        this.showNotification('Erreur lors de la mise à jour du statut', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    async generateKitchenTicket() {
      this.isActionLoading = true;
      try {
        const response = await apiService.orders.generateKitchenTicket(this.orderId);
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        this.showNotification('Ticket cuisine généré');
      } catch (error) {
        console.error('Erreur lors de la génération du ticket cuisine:', error);
        this.showNotification('Erreur lors de la génération du ticket cuisine', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    async generateInvoice() {
      this.isActionLoading = true;
      try {
        const response = await apiService.orders.generateInvoice(this.orderId);
        const blob = new Blob([response.data], { type: response.headers['content-type'] });
        const url = window.URL.createObjectURL(blob);
        window.open(url, '_blank');
        this.showNotification('Facture générée');
      } catch (error) {
        console.error('Erreur lors de la génération de la facture:', error);
        this.showNotification('Erreur lors de la génération de la facture', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    showPaymentModal() {
      this.showingPaymentModal = true;
      this.paymentData = {
        method: 'cash',
        cardLast4: ''
      };
    },
    
    closePaymentModal() {
      this.showingPaymentModal = false;
    },
    
    async processPayment() {
      this.isActionLoading = true;
      try {
        const paymentPayload = {
          method: this.paymentData.method,
          amount: this.calculateTotal(),
          card_last4: this.paymentData.method === 'card' ? this.paymentData.cardLast4 : null
        };
        
        await apiService.orders.processPayment(this.orderId, paymentPayload);
        this.showNotification('Paiement traité avec succès');
        this.closePaymentModal();
        this.fetchOrder(); // Rafraîchir les données de la commande
      } catch (error) {
        console.error('Erreur lors du traitement du paiement:', error);
        this.showNotification('Erreur lors du traitement du paiement', 'error');
      } finally {
        this.isActionLoading = false;
      }
    },
    
    handleItemUpdated(updatedItem) {
      if (!this.order || !this.order.items) return;
      
      // Mettre à jour l'élément dans la liste
      const index = this.order.items.findIndex(item => item.id === updatedItem.id);
      if (index !== -1) {
        this.order.items.splice(index, 1, updatedItem);
      }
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
.order-detail-page {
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

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  cursor: pointer;
  font-weight: 500;
  color: #555;
}

.back-button:hover {
  color: #333;
}

.header-content h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #333;
}

.status {
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-size: 0.9rem;
  font-weight: 500;
}

.status.pending {
  background: #FFF9C4;
  color: #FBC02D;
}

.status.in_progress {
  background: #E3F2FD;
  color: #1976D2;
}

.status.ready {
  background: #E8F5E9;
  color: #43A047;
}

.status.delivered {
  background: #E0F2F1;
  color: #00897B;
}

.status.cancelled {
  background: #FFEBEE;
  color: #E53935;
}

.order-container {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
}

.order-info {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.info-card, .actions-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 1.5rem;
}

h3 {
  margin-top: 0;
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 1rem;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.label {
  font-size: 0.85rem;
  color: #777;
}

.value {
  font-size: 1.1rem;
  color: #333;
}

.value.bold {
  font-weight: 600;
}

.action-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
}

button {
  padding: 0.75rem;
  border-radius: 8px;
  border: 1px solid #ddd;
  background: white;
  color: #555;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.2s;
  font-size: 0.9rem;
}

button:hover {
  background: #f5f5f5;
}

button.primary {
  background: #4CAF50;
  color: white;
  border-color: #43A047;
}

button.primary:hover {
  background: #43A047;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.order-items {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 1.5rem;
}

.empty-items {
  padding: 2rem;
  text-align: center;
  color: #777;
}

.loading-state {
  text-align: center;
  padding: 3rem;
  color: #777;
}

.loading-state svg {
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
  margin-bottom: 1.5rem;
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

.form-group input, .form-group select {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 1rem;
}

.modal-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1.5rem;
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
  .order-container {
    grid-template-columns: 1fr;
  }
  
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .header-content h1 {
    font-size: 1.4rem;
  }
}
</style> 