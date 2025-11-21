<template>
  <div class="menu-sections-page">
    <h1 class="page-title">Gestion des Sections de Menu</h1>

    <!-- Section d'actions -->
    <div class="action-bar">
      <button @click="showCreateForm = true" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter une section
      </button>
    </div>

    <!-- Notification de succès -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des sections de menu...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="!loading && menuSections.length === 0" class="empty-state">
      <i class="fas fa-list empty-icon"></i>
      <h2>Aucune section de menu disponible</h2>
      <p>Commencez par ajouter des sections pour organiser votre menu.</p>
      <button @click="showCreateForm = true" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter une section
      </button>
    </div>

    <!-- Menu sections list with drag and drop -->
    <div v-else class="menu-sections-list" ref="sectionsList">
      <div 
        v-for="(section, index) in menuSections" 
        :key="section.id" 
        class="menu-section-card"
        :data-id="section.id"
        draggable="true"
        @dragstart="dragStart($event, index)"
        @dragover.prevent="dragOver($event, index)"
        @dragenter.prevent
        @drop="drop($event, index)"
      >
        <div class="menu-section-header">
          <div class="drag-handle">
            <i class="fas fa-grip-lines"></i>
          </div>
          <h3>{{ section.name }}</h3>
          <div class="menu-section-actions">
            <button @click="editSection(section)" class="action-btn edit-btn">
              <i class="fas fa-edit"></i>
            </button>
            <button @click="confirmDelete(section)" class="action-btn delete-btn">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
        <div class="menu-section-content">
          <p class="menu-section-description">{{ section.description }}</p>
          <div class="menu-section-details">
            <span class="menu-section-order">Ordre: {{ section.order || index + 1 }}</span>
            <span class="menu-section-item-count" v-if="section.item_count">
              {{ section.item_count }} éléments
            </span>
          </div>
        </div>
      </div>
      
      <div v-if="menuSections.length > 1" class="section-reorder">
        <button @click="saveNewOrder" class="save-order-btn" :disabled="!orderChanged">
          <i class="fas fa-save"></i> Enregistrer le nouvel ordre
        </button>
        <p class="help-text">
          <i class="fas fa-info-circle"></i>
          Faites glisser les sections pour les réorganiser
        </p>
      </div>
    </div>

    <!-- Modal de création/édition -->
    <div v-if="showCreateForm || showEditForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditForm ? 'Modifier la section' : 'Ajouter une section au menu' }}</h2>
          <button @click="closeForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveSection" class="menu-section-form">
            <div class="form-group">
              <label for="name">Nom</label>
              <input type="text" id="name" v-model.trim="formData.name" required>
            </div>
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" v-model.trim="formData.description" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label for="order">Ordre d'affichage</label>
              <input type="number" id="order" v-model.number="formData.order" min="1" step="1">
              <span class="help-text">Laissez vide pour ajouter à la fin</span>
            </div>
            <div class="form-actions">
              <button type="button" @click="closeForm" class="cancel-btn">Annuler</button>
              <button type="submit" class="save-btn" :disabled="isFormSubmitting">
                {{ isFormSubmitting ? 'Enregistrement...' : 'Enregistrer' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteConfirm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button @click="showDeleteConfirm = false" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <p>Êtes-vous sûr de vouloir supprimer la section <strong>{{ selectedSection?.name }}</strong> ?</p>
          <p class="warning-text">Attention: Cette action pourrait affecter les éléments de menu associés à cette section.</p>
          <div class="confirm-actions">
            <button @click="showDeleteConfirm = false" class="cancel-btn">Annuler</button>
            <button @click="deleteSection" class="delete-btn">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'MenuSectionsPage',
  data() {
    return {
      menuSections: [],
      loading: false,
      isFormSubmitting: false,
      showCreateForm: false,
      showEditForm: false,
      showDeleteConfirm: false,
      selectedSection: null,
      formData: {
        name: '',
        description: '',
        order: null,
        restaurant_id: null
      },
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      },
      originalOrder: [],
      orderChanged: false,
      draggedItem: null,
      currentRestaurant: null
    };
  },
  created() {
    this.fetchMenuSections();
    this.getCurrentRestaurant();
  },
  methods: {
    async getCurrentRestaurant() {
      try {
        const response = await apiService.restaurants.getCurrent();
        if (response.data) {
          this.currentRestaurant = response.data;
          this.formData.restaurant_id = response.data.id;
          return true;
        } else {
          throw new Error('Aucun restaurant trouvé');
        }
      } catch (error) {
        console.error('Erreur lors de la récupération du restaurant:', error);
        this.showNotification('Erreur: Aucun restaurant trouvé. Veuillez d\'abord créer un restaurant.', 'error');
        return false;
      }
    },
    async fetchMenuSections() {
      this.loading = true;
      try {
        const response = await apiService.menuSections.getAll();
        // Trier les sections par ordre
        this.menuSections = response.data.sort((a, b) => (a.order || 0) - (b.order || 0));
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors du chargement des sections de menu:', error);
        this.showNotification('Erreur lors du chargement des sections de menu.', 'error');
        
        // Pour le développement, ajouter des données fictives si API non disponible
        if (process.env.NODE_ENV !== 'production') {
          this.addMockData();
        }
      } finally {
        this.loading = false;
      }
    },
    
    saveOriginalOrder() {
      this.originalOrder = this.menuSections.map(section => section.id);
      this.orderChanged = false;
    },
    
    addMockData() {
      // Données fictives pour le développement
      this.menuSections = [
        { id: 1, name: "Entrées", description: "Pour commencer votre repas", order: 1, item_count: 5 },
        { id: 2, name: "Plats principaux", description: "Nos spécialités", order: 2, item_count: 8 },
        { id: 3, name: "Desserts", description: "Pour terminer en douceur", order: 3, item_count: 4 },
        { id: 4, name: "Boissons", description: "Pour accompagner votre repas", order: 4, item_count: 6 }
      ];
      this.saveOriginalOrder();
    },
    
    editSection(section) {
      this.selectedSection = section;
      this.formData = { 
        name: section.name,
        description: section.description || '',
        order: section.order || null
      };
      this.showEditForm = true;
    },
    
    confirmDelete(section) {
      this.selectedSection = section;
      this.showDeleteConfirm = true;
    },
    
    closeForm() {
      this.showCreateForm = false;
      this.showEditForm = false;
      this.resetForm();
    },
    
    resetForm() {
      this.formData = {
        name: '',
        description: '',
        order: null
      };
      this.selectedSection = null;
    },
    
    async saveSection() {
      if (this.isFormSubmitting) return;
      
      // Vérifier si nous avons un restaurant valide
      if (!this.currentRestaurant || !this.formData.restaurant_id) {
        const hasRestaurant = await this.getCurrentRestaurant();
        if (!hasRestaurant) {
          this.showNotification('Erreur: Aucun restaurant valide trouvé. Veuillez d\'abord créer un restaurant.', 'error');
          return;
        }
      }
      
      this.isFormSubmitting = true;
      try {
        const formDataToSend = {
          ...this.formData,
          restaurant_id: this.currentRestaurant.id
        };
        
        if (formDataToSend.order === null && !this.showEditForm) {
          formDataToSend.order = this.menuSections.length + 1;
        }
        
        if (this.showEditForm) {
          await apiService.menuSections.update(this.selectedSection.id, formDataToSend);
          const index = this.menuSections.findIndex(section => section.id === this.selectedSection.id);
          if (index !== -1) {
            this.menuSections[index] = { 
              ...this.menuSections[index], 
              ...formDataToSend,
              id: this.selectedSection.id
            };
            if (formDataToSend.order !== this.selectedSection.order) {
              this.menuSections.sort((a, b) => (a.order || 0) - (b.order || 0));
            }
          }
          this.showNotification('Section mise à jour avec succès !', 'success');
        } else {
          const response = await apiService.menuSections.create(formDataToSend);
          const newSection = response.data || { 
            ...formDataToSend, 
            id: this.menuSections.length > 0 
               ? Math.max(...this.menuSections.map(s => s.id)) + 1 
               : 1
          };
          this.menuSections.push(newSection);
          this.menuSections.sort((a, b) => (a.order || 0) - (b.order || 0));
          this.showNotification('Section ajoutée avec succès !', 'success');
        }
        
        this.saveOriginalOrder();
        this.closeForm();
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Veuillez réessayer.';
        this.showNotification(`Erreur lors de l'enregistrement: ${errorMessage}`, 'error');
        
        if (process.env.NODE_ENV !== 'production') {
          const formDataToUse = { ...this.formData };
          if (this.showEditForm) {
            const index = this.menuSections.findIndex(section => section.id === this.selectedSection.id);
            if (index !== -1) {
              this.menuSections[index] = { 
                ...this.menuSections[index], 
                ...formDataToUse,
                id: this.selectedSection.id
              };
              this.showNotification('Section mise à jour (mode développement) !', 'success');
            }
          } else {
            const newSection = { 
              ...formDataToUse, 
              id: this.menuSections.length > 0 
                 ? Math.max(...this.menuSections.map(s => s.id)) + 1 
                 : 1,
              order: formDataToUse.order || this.menuSections.length + 1,
              restaurant_id: this.currentRestaurant.id
            };
            this.menuSections.push(newSection);
            this.showNotification('Section ajoutée (mode développement) !', 'success');
          }
          this.menuSections.sort((a, b) => (a.order || 0) - (b.order || 0));
          this.saveOriginalOrder();
          this.closeForm();
        }
      } finally {
        this.isFormSubmitting = false;
      }
    },
    
    async deleteSection() {
      try {
        await apiService.menuSections.delete(this.selectedSection.id);
        this.menuSections = this.menuSections.filter(section => section.id !== this.selectedSection.id);
        this.showDeleteConfirm = false;
        this.selectedSection = null;
        this.showNotification('Section supprimée avec succès !', 'success');
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        this.showNotification('Erreur lors de la suppression.', 'error');
        
        // En mode dev, supprimer quand même si l'API échoue
        if (process.env.NODE_ENV !== 'production') {
          this.menuSections = this.menuSections.filter(section => section.id !== this.selectedSection.id);
          this.showDeleteConfirm = false;
          this.selectedSection = null;
          this.showNotification('Section supprimée (mode développement) !', 'success');
          this.saveOriginalOrder();
        }
      }
    },
    
    // Gestion du drag and drop pour réorganiser les sections
    dragStart(event, index) {
      this.draggedItem = index;
      event.dataTransfer.effectAllowed = 'move';
      // Firefox nécessite dataTransfer.setData
      event.dataTransfer.setData('text/plain', index);
      
      // Ajouter une classe pour le style pendant le drag
      event.target.classList.add('dragging');
    },
    
    dragOver(event, index) {
      event.preventDefault();
      const draggableElements = [...this.$refs.sectionsList.querySelectorAll('.menu-section-card')];
      const overElement = draggableElements[index];
      
      // Ajouter des indicateurs visuels
      if (this.draggedItem !== index) {
        const overRect = overElement.getBoundingClientRect();
        const middleY = overRect.top + overRect.height / 2;
        
        if (event.clientY - middleY > 0) {
          overElement.classList.add('drag-below');
          overElement.classList.remove('drag-above');
        } else {
          overElement.classList.add('drag-above');
          overElement.classList.remove('drag-below');
        }
      }
    },
    
    drop(event, index) {
      event.preventDefault();
      // Supprimer les classes de style
      const draggableElements = [...this.$refs.sectionsList.querySelectorAll('.menu-section-card')];
      draggableElements.forEach(el => {
        el.classList.remove('dragging', 'drag-above', 'drag-below');
      });
      
      // Ne rien faire si on dépose sur le même élément
      if (this.draggedItem === index) return;
      
      // Réorganiser les sections
      const itemToMove = this.menuSections.splice(this.draggedItem, 1)[0];
      this.menuSections.splice(index, 0, itemToMove);
      
      // Mettre à jour l'ordre des sections
      this.menuSections.forEach((section, i) => {
        section.order = i + 1;
      });
      
      // Vérifier si l'ordre a changé
      const currentOrder = this.menuSections.map(section => section.id);
      this.orderChanged = JSON.stringify(currentOrder) !== JSON.stringify(this.originalOrder);
    },
    
    async saveNewOrder() {
      try {
        const order = this.menuSections.map(section => section.id);
        console.log('Nouvel ordre à enregistrer:', order);
        
        await apiService.menuSections.reorder(order);
        this.showNotification('Ordre des sections mis à jour avec succès !', 'success');
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'ordre:', error);
        this.showNotification('Erreur lors de la mise à jour de l\'ordre.', 'error');
        
        // En mode dev, considérer comme réussi
        if (process.env.NODE_ENV !== 'production') {
          this.showNotification('Ordre mis à jour (mode développement) !', 'success');
          this.saveOriginalOrder();
        }
      }
    },
    
    showNotification(message, type = 'success') {
      // Effacer le timeout existant si présent
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
      
      // Afficher la nouvelle notification
      this.notification = {
        show: true,
        message,
        type,
        timeout: setTimeout(() => {
          this.notification.show = false;
        }, 3000)
      };
    }
  }
};
</script>

<style scoped>
.menu-sections-page {
  padding: 20px;
  max-width: 1000px;
  margin: 0 auto;
}

.page-title {
  font-size: 28px;
  margin-bottom: 20px;
  color: #333;
}

.action-bar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 20px;
}

.primary-btn {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 5px;
}

.primary-btn:hover {
  background-color: #45a049;
}

.notification {
  padding: 15px;
  margin-bottom: 20px;
  border-radius: 4px;
  text-align: center;
}

.notification.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.notification.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #666;
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 2s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 50px 0;
  color: #666;
}

.empty-icon {
  font-size: 60px;
  margin-bottom: 20px;
  color: #ddd;
}

.menu-sections-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.menu-section-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: move;
}

.menu-section-card:hover {
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.menu-section-card.dragging {
  opacity: 0.5;
  transform: scale(0.98);
  background-color: #f8f9fa;
}

.menu-section-card.drag-above {
  border-top: 3px solid #4CAF50;
}

.menu-section-card.drag-below {
  border-bottom: 3px solid #4CAF50;
}

.menu-section-header {
  display: flex;
  align-items: center;
  padding: 15px;
  border-bottom: 1px solid #eee;
}

.drag-handle {
  margin-right: 15px;
  color: #aaa;
  cursor: move;
}

.menu-section-header h3 {
  margin: 0;
  flex-grow: 1;
  font-size: 18px;
  color: #333;
}

.menu-section-actions {
  display: flex;
  gap: 10px;
}

.action-btn {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 16px;
  padding: 5px;
  border-radius: 4px;
}

.edit-btn {
  color: #2196F3;
}

.delete-btn {
  color: #F44336;
}

.menu-section-content {
  padding: 15px;
}

.menu-section-description {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.menu-section-details {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #888;
}

.section-reorder {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.save-order-btn {
  background-color: #2196F3;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 5px;
}

.save-order-btn:hover {
  background-color: #0b7dda;
}

.save-order-btn:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.help-text {
  color: #666;
  font-size: 14px;
  font-style: italic;
  display: flex;
  align-items: center;
  gap: 5px;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #eee;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.menu-section-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group label {
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.form-group input,
.form-group textarea {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.cancel-btn {
  background-color: #f8f9fa;
  color: #333;
  border: 1px solid #ddd;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.save-btn {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
}

.save-btn:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.warning-text {
  color: #856404;
  background-color: #fff3cd;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  margin: 10px 0;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style> 