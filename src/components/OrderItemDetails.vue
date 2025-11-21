<template>
  <div class="order-item-details">
    <div class="item-header">
      <h3>{{ item.name }}</h3>
      <div class="status" :class="item.preparation_status || 'pending'">
        {{ getStatusLabel(item.preparation_status) }}
      </div>
    </div>

    <div class="item-content">
      <div class="item-info">
        <p class="item-price">{{ formatPrice(item.price) }}</p>
        <div class="quantity-control">
          <button @click="updateItemQuantity(item.quantity - 1)" :disabled="item.quantity <= 1 || isLoading">-</button>
          <span>{{ item.quantity }}</span>
          <button @click="updateItemQuantity(item.quantity + 1)" :disabled="isLoading">+</button>
        </div>
      </div>

      <div class="item-modifiers" v-if="item.modifiers && item.modifiers.length > 0">
        <h4>Modificateurs</h4>
        <ul>
          <li v-for="modifier in item.modifiers" :key="modifier.id">
            {{ modifier.name }} <span v-if="modifier.price">(+{{ formatPrice(modifier.price) }})</span>
          </li>
        </ul>
      </div>

      <div class="item-instructions">
        <h4>Instructions spéciales</h4>
        <div v-if="editingInstructions">
          <textarea 
            v-model="newInstructions" 
            placeholder="Ajouter des instructions spéciales..."
          ></textarea>
          <div class="actions">
            <button @click="saveInstructions" class="primary" :disabled="isLoading">Enregistrer</button>
            <button @click="cancelEditInstructions">Annuler</button>
          </div>
        </div>
        <div v-else class="instructions-display">
          <p v-if="item.instructions">{{ item.instructions }}</p>
          <p v-else class="empty-instructions">Aucune instruction</p>
          <button @click="startEditInstructions" class="text-button">
            <font-awesome-icon icon="edit" />
            <span>Modifier</span>
          </button>
        </div>
      </div>

      <div class="item-preparation" v-if="isKitchenStaff">
        <h4>Préparation</h4>
        <div class="preparation-status">
          <div class="progress-bar">
            <div 
              class="progress" 
              :style="{ width: getPreparationProgress() + '%' }"
              :class="item.preparation_status"
            ></div>
          </div>
        </div>
        <button 
          @click="markItemAsPrepared" 
          class="primary full-width" 
          :disabled="item.preparation_status === 'prepared' || isLoading"
        >
          <font-awesome-icon icon="check" />
          <span>Marquer comme préparé</span>
        </button>
      </div>

      <div class="add-modifiers" v-if="availableModifiers.length > 0">
        <h4>Ajouter des modificateurs</h4>
        <div class="modifier-selection">
          <select v-model="selectedModifier">
            <option value="">Sélectionner un modificateur</option>
            <option 
              v-for="modifier in availableModifiers" 
              :key="modifier.id" 
              :value="modifier.id"
            >
              {{ modifier.name }} {{ modifier.price ? '(+' + formatPrice(modifier.price) + ')' : '' }}
            </option>
          </select>
          <button @click="addModifier" :disabled="!selectedModifier || isLoading" class="secondary">
            <font-awesome-icon icon="plus" />
            <span>Ajouter</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import apiService from '@/services/api';

export default {
  name: 'OrderItemDetails',
  components: {
    FontAwesomeIcon
  },
  props: {
    item: {
      type: Object,
      required: true
    },
    isKitchenStaff: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      isLoading: false,
      editingInstructions: false,
      newInstructions: '',
      selectedModifier: '',
      availableModifiers: [
        // Exemple de modificateurs - à remplacer par des données du backend
        { id: 1, name: 'Sans oignon', price: 0 },
        { id: 2, name: 'Extra fromage', price: 1.5 },
        { id: 3, name: 'Sans gluten', price: 2 }
      ]
    };
  },
  methods: {
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
    },
    
    getStatusLabel(status) {
      const labels = {
        'pending': 'En attente',
        'in_progress': 'En préparation',
        'prepared': 'Préparé',
        'cancelled': 'Annulé'
      };
      return labels[status] || 'En attente';
    },
    
    getPreparationProgress() {
      const progressMap = {
        'pending': 0,
        'in_progress': 50,
        'prepared': 100,
        'cancelled': 0
      };
      return progressMap[this.item.preparation_status] || 0;
    },
    
    async updateItemQuantity(newQuantity) {
      if (newQuantity < 1) return;
      
      this.isLoading = true;
      try {
        await apiService.orderItems.updateQuantity(this.item.id, { quantity: newQuantity });
        this.$emit('item-updated', { ...this.item, quantity: newQuantity });
        this.$emit('notify', { message: 'Quantité mise à jour', type: 'success' });
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la quantité:', error);
        this.$emit('notify', { message: 'Erreur lors de la mise à jour de la quantité', type: 'error' });
      } finally {
        this.isLoading = false;
      }
    },
    
    startEditInstructions() {
      this.newInstructions = this.item.instructions || '';
      this.editingInstructions = true;
    },
    
    cancelEditInstructions() {
      this.editingInstructions = false;
    },
    
    async saveInstructions() {
      this.isLoading = true;
      try {
        await apiService.orderItems.addInstructions(this.item.id, { instructions: this.newInstructions });
        this.$emit('item-updated', { ...this.item, instructions: this.newInstructions });
        this.editingInstructions = false;
        this.$emit('notify', { message: 'Instructions mises à jour', type: 'success' });
      } catch (error) {
        console.error('Erreur lors de la mise à jour des instructions:', error);
        this.$emit('notify', { message: 'Erreur lors de la mise à jour des instructions', type: 'error' });
      } finally {
        this.isLoading = false;
      }
    },
    
    async addModifier() {
      if (!this.selectedModifier) return;
      
      this.isLoading = true;
      try {
        const modifierId = this.selectedModifier;
        await apiService.orderItems.addModifiers(this.item.id, { modifier_ids: [modifierId] });
        
        // Trouver le modificateur sélectionné dans la liste
        const selectedModifierObj = this.availableModifiers.find(m => m.id == modifierId);
        
        // Créer une copie des modificateurs actuels ou initialiser un tableau vide
        const updatedModifiers = [...(this.item.modifiers || []), selectedModifierObj];
        
        // Mettre à jour l'élément
        this.$emit('item-updated', { ...this.item, modifiers: updatedModifiers });
        this.selectedModifier = '';
        this.$emit('notify', { message: 'Modificateur ajouté', type: 'success' });
      } catch (error) {
        console.error('Erreur lors de l\'ajout du modificateur:', error);
        this.$emit('notify', { message: 'Erreur lors de l\'ajout du modificateur', type: 'error' });
      } finally {
        this.isLoading = false;
      }
    },
    
    async markItemAsPrepared() {
      this.isLoading = true;
      try {
        await apiService.orderItems.markAsPrepared(this.item.id);
        this.$emit('item-updated', { ...this.item, preparation_status: 'prepared' });
        this.$emit('notify', { message: 'Article marqué comme préparé', type: 'success' });
      } catch (error) {
        console.error('Erreur lors du marquage de l\'article comme préparé:', error);
        this.$emit('notify', { message: 'Erreur lors du marquage de l\'article comme préparé', type: 'error' });
      } finally {
        this.isLoading = false;
      }
    },
    
    async refreshPreparationStatus() {
      try {
        const response = await apiService.orderItems.getPreparationStatus(this.item.id);
        if (response && response.data) {
          this.$emit('item-updated', { ...this.item, preparation_status: response.data.status });
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du statut de préparation:', error);
      }
    }
  },
  mounted() {
    // Récupérer le statut de préparation au chargement
    if (this.isKitchenStaff) {
      this.refreshPreparationStatus();
    }
  }
};
</script>

<style scoped>
.order-item-details {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 1rem;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: #f5f5f5;
  border-bottom: 1px solid #eee;
}

.item-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
}

.status {
  padding: 0.35rem 0.75rem;
  border-radius: 50px;
  font-size: 0.8rem;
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

.status.prepared {
  background: #E8F5E9;
  color: #43A047;
}

.status.cancelled {
  background: #FFEBEE;
  color: #E53935;
}

.item-content {
  padding: 1rem;
}

.item-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.item-price {
  font-weight: 600;
  font-size: 1.1rem;
  margin: 0;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.quantity-control button {
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid #ddd;
  background: white;
  font-weight: bold;
  cursor: pointer;
}

.quantity-control button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.item-modifiers, .item-instructions, .item-preparation, .add-modifiers {
  margin-top: 1.5rem;
}

.item-modifiers h4, .item-instructions h4, .item-preparation h4, .add-modifiers h4 {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0;
  margin-bottom: 0.5rem;
}

.item-modifiers ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.item-modifiers li {
  padding: 0.5rem;
  background: #f9f9f9;
  border-radius: 4px;
  margin-bottom: 0.25rem;
  font-size: 0.9rem;
}

.instructions-display {
  background: #f9f9f9;
  padding: 0.75rem;
  border-radius: 4px;
  position: relative;
}

.instructions-display .text-button {
  position: absolute;
  top: 0.5rem;
  right: 0.5rem;
  background: none;
  border: none;
  color: #666;
  cursor: pointer;
  padding: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.8rem;
}

.empty-instructions {
  color: #999;
  font-style: italic;
}

textarea {
  width: 100%;
  min-height: 80px;
  padding: 0.75rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  margin-bottom: 0.5rem;
  resize: vertical;
}

.actions {
  display: flex;
  gap: 0.5rem;
  justify-content: flex-end;
}

button {
  padding: 0.5rem 1rem;
  border-radius: 4px;
  border: 1px solid #ddd;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
}

button.primary {
  background: #4CAF50;
  color: white;
  border-color: #43A047;
}

button.secondary {
  background: #2196F3;
  color: white;
  border-color: #1E88E5;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.full-width {
  width: 100%;
  justify-content: center;
}

.progress-bar {
  height: 8px;
  background: #eee;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 1rem;
}

.progress {
  height: 100%;
  background: #FBC02D;
  transition: width 0.3s ease;
}

.progress.in_progress {
  background: #2196F3;
}

.progress.prepared {
  background: #4CAF50;
}

.modifier-selection {
  display: flex;
  gap: 0.5rem;
}

.modifier-selection select {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #ddd;
  border-radius: 4px;
}
</style> 