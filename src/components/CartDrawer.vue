<template>
  <div class="cart-drawer" :class="{ 'open': isOpen }">
    <div class="cart-header">
      <h2>Votre Panier</h2>
      <button class="close-btn" @click="closeCart">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <div v-if="cart.length === 0" class="empty-cart">
      <i class="fas fa-shopping-cart"></i>
      <p>Votre panier est vide</p>
    </div>

    <div v-else class="cart-content">
      <div class="cart-items">
        <div v-for="item in cart" :key="item.id" class="cart-item">
          <img :src="item.image_url" :alt="item.name" class="item-image">
          <div class="item-details">
            <h3>{{ item.name }}</h3>
            <p class="item-category">{{ item.category }}</p>
            <p class="item-section" v-if="item.section_name">
              Section: {{ item.section_name }}
            </p>
            <p class="item-price">{{ formatPrice(item.price) }}</p>
            <div class="quantity-controls">
              <button @click="updateQuantity(item.id, -1)" :disabled="item.quantity <= 1">-</button>
              <span>{{ item.quantity }}</span>
              <button @click="updateQuantity(item.id, 1)">+</button>
            </div>
          </div>
          <button class="remove-btn" @click="removeItem(item.id)">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>

      <div class="cart-summary">
        <div class="total">
          <span>Total:</span>
          <span class="total-price">{{ formatPrice(total) }}</span>
        </div>
        <button class="checkout-btn" @click="validateOrder">
          Valider la commande
        </button>
      </div>
    </div>

    <!-- Modal de validation -->
    <div v-if="showValidationModal" class="modal">
      <div class="modal-content">
        <h3>Confirmation de commande</h3>
        <p>Voulez-vous confirmer votre commande ?</p>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>

        <div class="modal-actions">
          <button 
            @click="confirmOrder" 
            class="confirm-btn"
            :disabled="isProcessing"
          >
            {{ isProcessing ? 'Traitement en cours...' : 'Confirmer' }}
          </button>
          <button 
            @click="cancelOrder" 
            class="cancel-btn"
            :disabled="isProcessing"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import cartService from '@/services/cart.service';
import orderService from '@/services/order.service';

export default {
  name: 'CartDrawer',
  props: {
    isOpen: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      cart: [],
      showValidationModal: false,
      isProcessing: false,
      error: null,
      menuSections: []
    };
  },
  async created() {
    await this.loadMenuSections();
  },
  computed: {
    total() {
      return cartService.getTotal();
    }
  },
  watch: {
    isOpen(newValue) {
      if (newValue) {
        this.loadCart();
      }
    }
  },
  methods: {
    async loadMenuSections() {
      try {
        const response = await orderService.getMenuSections();
        if (response.success) {
          this.menuSections = response.data;
        }
      } catch (error) {
        console.error('Erreur lors du chargement des sections:', error);
      }
    },
    loadCart() {
      this.cart = cartService.getCart();
    },
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    },
    updateQuantity(productId, change) {
      const item = this.cart.find(item => item.id === productId);
      if (item) {
        const newQuantity = Math.max(1, item.quantity + change);
        this.cart = cartService.updateQuantity(productId, newQuantity);
      }
    },
    removeItem(productId) {
      this.cart = cartService.removeFromCart(productId);
    },
    closeCart() {
      this.$emit('close');
    },
    validateOrder() {
      this.showValidationModal = true;
    },
    async confirmOrder() {
      this.isProcessing = true;
      this.error = null;

      try {
        // Préparer les données de la commande
        let orderData = {
          items: this.cart.map(item => ({
            product_id: item.id,
            quantity: item.quantity,
            price: item.price,
            section_id: item.section_id,
            menu_id: item.menu_id,
            name: item.name,
            description: item.description,
            category: item.category
          })),
          total_amount: this.total,
          status: 'pending',
          user_id: JSON.parse(localStorage.getItem('user'))?.id
        };

        // Envoyer la commande au serveur
        const response = await orderService.createOrder(orderData);

        if (response.success) {
          // Vider le panier après confirmation
          this.cart = cartService.clearCart();
          this.showValidationModal = false;
          this.closeCart();
          // Émettre un événement de succès
          this.$emit('order-confirmed', response.data);
        } else {
          throw new Error(response.error);
        }
      } catch (error) {
        console.error('Erreur lors de la confirmation de la commande:', error);
        this.error = error.message || 'Une erreur est survenue lors de la confirmation de la commande';
      } finally {
        this.isProcessing = false;
      }
    },
    cancelOrder() {
      this.showValidationModal = false;
    }
  }
};
</script>

<style scoped>
.cart-drawer {
  position: fixed;
  top: 0;
  right: -400px;
  width: 400px;
  height: 100vh;
  background-color: white;
  box-shadow: -2px 0 5px rgba(0,0,0,0.1);
  transition: right 0.3s ease;
  z-index: 1000;
  display: flex;
  flex-direction: column;
}

.cart-drawer.open {
  right: 0;
}

.cart-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.empty-cart {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #666;
}

.empty-cart i {
  font-size: 48px;
  margin-bottom: 20px;
}

.cart-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
}

.cart-items {
  flex: 1;
  padding: 20px;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}

.item-image {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  margin-right: 15px;
}

.item-details {
  flex: 1;
}

.item-details h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
}

.item-category {
  font-size: 12px;
  color: #666;
  margin: 2px 0;
}

.item-section {
  font-size: 12px;
  color: #3498db;
  margin: 2px 0;
}

.item-price {
  color: #4CAF50;
  font-weight: bold;
  margin: 5px 0;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.quantity-controls button {
  width: 25px;
  height: 25px;
  border: 1px solid #ddd;
  background: white;
  border-radius: 4px;
  cursor: pointer;
}

.quantity-controls button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.remove-btn {
  background: none;
  border: none;
  color: #ff4444;
  cursor: pointer;
  padding: 5px;
}

.cart-summary {
  padding: 20px;
  border-top: 1px solid #eee;
  background-color: #f9f9f9;
}

.total {
  display: flex;
  justify-content: space-between;
  font-size: 18px;
  margin-bottom: 20px;
}

.total-price {
  font-weight: bold;
  color: #4CAF50;
}

.checkout-btn {
  width: 100%;
  padding: 15px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.checkout-btn:hover {
  background-color: #45a049;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
}

.modal-content {
  background-color: white;
  padding: 30px;
  border-radius: 8px;
  text-align: center;
  max-width: 400px;
  width: 90%;
}

.modal-actions {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.confirm-btn, .cancel-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
}

.confirm-btn {
  background-color: #4CAF50;
  color: white;
}

.cancel-btn {
  background-color: #f44336;
  color: white;
}

.error-message {
  color: #f44336;
  margin: 10px 0;
  padding: 10px;
  background-color: #ffebee;
  border-radius: 4px;
  text-align: center;
}

.confirm-btn:disabled,
.cancel-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .cart-drawer {
    width: 100%;
    right: -100%;
  }
}
</style> 