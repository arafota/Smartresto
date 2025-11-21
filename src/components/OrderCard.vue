<template>
  <div class="order-card" :class="order.status">
    <div class="order-header">
      <div class="order-info">
        <h3>Commande #{{ order.id }}</h3>
        <span class="customer-name">
          <font-awesome-icon icon="user" />
          {{ order.customerName }}
        </span>
      </div>
      <div class="status-badge" :class="order.status">
        {{ translateStatus(order.status) }}
      </div>
    </div>

    <div class="order-items">
      <div v-for="item in order.items" :key="item.id" class="order-item">
        <div class="item-details">
          <span class="item-name">{{ item.product_name }}</span>
          <span class="item-instructions" v-if="item.instructions">
            <font-awesome-icon icon="info-circle" />
            {{ item.instructions }}
          </span>
        </div>
        <div class="item-quantity">
          <span class="quantity">x{{ item.quantity }}</span>
          <span class="price">{{ formatPrice(item.unit_price * item.quantity) }}</span>
        </div>
      </div>
    </div>

    <div class="order-footer">
      <div class="order-total">
        <span class="total-label">Total</span>
        <span class="total-amount">{{ formatPrice(order.total_amount) }}</span>
      </div>
      <div class="order-actions">
        <button @click="$emit('view', order)" class="btn-action view" title="Voir les détails">
          <font-awesome-icon icon="eye" />
        </button>
        <button @click="$emit('edit', order)" class="btn-action edit" title="Modifier">
          <font-awesome-icon icon="edit" />
        </button>
        <button @click="$emit('delete', order)" class="btn-action delete" title="Supprimer">
          <font-awesome-icon icon="trash" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';

defineProps({
  order: {
    type: Object,
    required: true
  }
});

defineEmits(['view', 'edit', 'delete']);

const translateStatus = (status) => {
  const translations = {
    pending: 'En attente',
    processing: 'En préparation',
    completed: 'Terminée',
    cancelled: 'Annulée'
  };
  return translations[status] || status;
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
};
</script>

<style scoped>
.order-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.order-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.order-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}

.order-info h3 {
  margin: 0;
  color: #2c3e50;
  font-size: 1.2rem;
}

.customer-name {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}

.status-badge {
  padding: 0.5rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge.pending {
  background-color: #fff3cd;
  color: #856404;
}

.status-badge.processing {
  background-color: #d1ecf1;
  color: #0c5460;
}

.status-badge.completed {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.cancelled {
  background-color: #f8d7da;
  color: #721c24;
}

.order-items {
  margin: 1rem 0;
  padding: 1rem 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.8rem;
}

.item-details {
  flex: 1;
}

.item-name {
  font-weight: 500;
  color: #2c3e50;
}

.item-instructions {
  display: block;
  font-size: 0.85rem;
  color: #666;
  margin-top: 0.3rem;
}

.item-quantity {
  text-align: right;
}

.quantity {
  color: #666;
  margin-right: 1rem;
}

.price {
  font-weight: 500;
  color: #2c3e50;
}

.order-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 1rem;
}

.order-total {
  display: flex;
  flex-direction: column;
}

.total-label {
  font-size: 0.9rem;
  color: #666;
}

.total-amount {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2c3e50;
}

.order-actions {
  display: flex;
  gap: 0.5rem;
}

.btn-action {
  padding: 0.5rem;
  border: none;
  border-radius: 8px;
  background: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-action:hover {
  transform: scale(1.1);
}

.btn-action.view {
  color: #3498db;
}

.btn-action.edit {
  color: #f39c12;
}

.btn-action.delete {
  color: #e74c3c;
}

@media (max-width: 768px) {
  .order-card {
    padding: 1rem;
  }

  .order-header {
    flex-direction: column;
  }

  .status-badge {
    margin-top: 0.5rem;
  }
}
</style> 