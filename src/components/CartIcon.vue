<template>
  <div class="cart-icon" @click="toggleCart">
    <i class="fas fa-shopping-cart"></i>
    <span v-if="itemCount > 0" class="cart-count">{{ itemCount }}</span>
  </div>
</template>

<script>
import cartService from '@/services/cart.service';

export default {
  name: 'CartIcon',
  data() {
    return {
      itemCount: 0
    };
  },
  created() {
    this.updateCount();
    // Écouter les changements du panier
    window.addEventListener('storage', this.handleStorageChange);
  },
  beforeUnmount() {
    window.removeEventListener('storage', this.handleStorageChange);
  },
  methods: {
    updateCount() {
      this.itemCount = cartService.getItemCount();
    },
    handleStorageChange(event) {
      if (event.key === 'cart') {
        this.updateCount();
      }
    },
    toggleCart() {
      this.$emit('toggle-cart');
    }
  }
};
</script>

<style scoped>
.cart-icon {
  position: fixed;
  top: 80px;
  right: 20px;
  background-color: #4CAF50;
  color: white;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0,0,0,0.2);
  z-index: 1000;
  transition: transform 0.2s;
}

.cart-icon:hover {
  transform: scale(1.1);
}

.cart-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: #ff4444;
  color: white;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
}
</style> 