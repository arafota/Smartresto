<template>
  <div class="categories-page">
    <h1 class="page-title">Gestion des Catégories</h1>

    <!-- Section d'actions -->
    <div class="action-bar">
      <div class="search-filter">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Rechercher une catégorie..." 
            class="search-input"
          />
          <i class="fas fa-search search-icon"></i>
        </div>
      </div>
      <button @click="showCreateForm = true" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter une catégorie
      </button>
    </div>

    <!-- Notification de succès -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des catégories...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="!loading && filteredCategories.length === 0" class="empty-state">
      <i class="fas fa-tags empty-icon"></i>
      <h2>Aucune catégorie disponible</h2>
      <p>Commencez par ajouter des catégories pour organiser vos produits.</p>
      <button @click="showCreateForm = true" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter une catégorie
      </button>
    </div>

    <!-- Categories list with drag and drop -->
    <div v-else>
      <p class="help-text drag-help" v-if="filteredCategories.length > 1">
        <i class="fas fa-info-circle"></i>
        Faites glisser les catégories pour les réorganiser
      </p>
      
      <div class="categories-list" ref="categoriesList">
        <div 
          v-for="(category, index) in filteredCategories" 
          :key="category.id" 
          class="category-card"
          :data-id="category.id"
          draggable="true"
          @dragstart="dragStart($event, index)"
          @dragover.prevent="dragOver($event, index)"
          @dragenter.prevent
          @drop="drop($event, index)"
        >
          <div class="category-header">
            <div class="drag-handle">
              <i class="fas fa-grip-lines"></i>
            </div>
            <h3>{{ category.name }}</h3>
            <div class="category-actions">
              <button @click="editCategory(category)" class="action-btn edit-btn">
                <i class="fas fa-edit"></i>
              </button>
              <button @click="confirmDelete(category)" class="action-btn delete-btn">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="category-content">
            <p class="category-description">{{ category.description }}</p>
            <div class="category-details">
              <span class="category-order">Ordre: {{ category.order || index + 1 }}</span>
              <span class="category-product-count" v-if="category.product_count">
                {{ category.product_count }} produits
              </span>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="orderChanged && filteredCategories.length > 1" class="order-actions">
        <button @click="saveNewOrder" class="save-order-btn" :disabled="isSubmitting">
          <i class="fas fa-save"></i> {{ isSubmitting ? 'Enregistrement...' : 'Enregistrer le nouvel ordre' }}
        </button>
      </div>
    </div>

    <!-- Modal de création/édition -->
    <div v-if="showCreateForm || showEditForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditForm ? 'Modifier la catégorie' : 'Ajouter une catégorie' }}</h2>
          <button @click="closeForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveCategory" class="category-form">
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
              <div class="help-text">Laissez vide pour ajouter à la fin</div>
            </div>
            <div class="form-actions">
              <button type="button" @click="closeForm" class="cancel-btn">Annuler</button>
              <button type="submit" class="save-btn" :disabled="isSubmitting">
                {{ isSubmitting ? 'Enregistrement...' : 'Enregistrer' }}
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
          <p>Êtes-vous sûr de vouloir supprimer la catégorie <strong>{{ selectedCategory?.name }}</strong> ?</p>
          <p class="warning-text">Attention: Les produits associés à cette catégorie ne seront plus catégorisés.</p>
          <div class="confirm-actions">
            <button @click="showDeleteConfirm = false" class="cancel-btn">Annuler</button>
            <button @click="deleteCategory" class="delete-btn" :disabled="isSubmitting">
              {{ isSubmitting ? 'Suppression...' : 'Supprimer' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'CategoriesPage',
  data() {
    return {
      categories: [],
      loading: false,
      isSubmitting: false,
      searchQuery: '',
      showCreateForm: false,
      showEditForm: false,
      showDeleteConfirm: false,
      selectedCategory: null,
      formData: {
        name: '',
        description: '',
        order: null
      },
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      },
      originalOrder: [],
      orderChanged: false,
      draggedItem: null
    };
  },
  computed: {
    filteredCategories() {
      return this.categories.filter(category => {
        if (!this.searchQuery) return true;
        return category.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          (category.description && category.description.toLowerCase().includes(this.searchQuery.toLowerCase()));
      });
    }
  },
  created() {
    this.fetchCategories();
  },
  methods: {
    async fetchCategories() {
      this.loading = true;
      try {
        const response = await apiService.categories.getAll();
        // Trier les catégories par ordre
        this.categories = response.data.sort((a, b) => (a.order || 0) - (b.order || 0));
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors du chargement des catégories:', error);
        this.showNotification('Erreur lors du chargement des catégories.', 'error');
        
        // Pour le développement, ajouter des données fictives si API non disponible
        if (process.env.NODE_ENV !== 'production') {
          this.addMockData();
        }
      } finally {
        this.loading = false;
      }
    },
    
    saveOriginalOrder() {
      this.originalOrder = this.categories.map(category => category.id);
      this.orderChanged = false;
    },
    
    addMockData() {
      // Données fictives pour le développement
      this.categories = [
        { id: 1, name: "Entrées", description: "Petits plats pour commencer", order: 1, product_count: 8 },
        { id: 2, name: "Plats principaux", description: "Plats consistants", order: 2, product_count: 12 },
        { id: 3, name: "Desserts", description: "Douceurs pour terminer", order: 3, product_count: 6 },
        { id: 4, name: "Boissons", description: "Boissons fraîches et chaudes", order: 4, product_count: 10 },
        { id: 5, name: "Spécialités", description: "Nos plats signature", order: 5, product_count: 5 }
      ];
      this.saveOriginalOrder();
    },
    
    editCategory(category) {
      this.selectedCategory = category;
      this.formData = { 
        name: category.name,
        description: category.description || '',
        order: category.order || null
      };
      this.showEditForm = true;
    },
    
    confirmDelete(category) {
      this.selectedCategory = category;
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
      this.selectedCategory = null;
    },
    
    async saveCategory() {
      if (this.isSubmitting) return;
      
      this.isSubmitting = true;
      try {
        // Préparer les données à envoyer
        const formDataToSend = {
          ...this.formData
        };
        
        // Si l'ordre n'est pas spécifié et c'est une création, mettre à la fin
        if (formDataToSend.order === null && !this.showEditForm) {
          formDataToSend.order = this.categories.length + 1;
        }
        
        if (this.showEditForm) {
          // Mise à jour d'une catégorie existante
          await apiService.categories.update(this.selectedCategory.id, formDataToSend);
          
          const index = this.categories.findIndex(category => category.id === this.selectedCategory.id);
          if (index !== -1) {
            this.categories[index] = { 
              ...this.categories[index], 
              ...formDataToSend,
              id: this.selectedCategory.id
            };
            
            // Réordonner si nécessaire
            if (formDataToSend.order !== this.selectedCategory.order) {
              this.categories.sort((a, b) => (a.order || 0) - (b.order || 0));
            }
          }
          
          this.showNotification('Catégorie mise à jour avec succès !', 'success');
        } else {
          // Création d'une nouvelle catégorie
          const result = await apiService.categories.create(formDataToSend);
          
          const newCategory = result.data || { 
            ...formDataToSend, 
            id: this.categories.length > 0 
               ? Math.max(...this.categories.map(c => c.id)) + 1 
               : 1
          };
          
          this.categories.push(newCategory);
          this.categories.sort((a, b) => (a.order || 0) - (b.order || 0));
          this.showNotification('Catégorie ajoutée avec succès !', 'success');
        }
        
        this.saveOriginalOrder();
        this.closeForm();
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement:', error);
        this.showNotification(`Erreur lors de l'enregistrement: ${error.message || 'Veuillez réessayer.'}`, 'error');
        
        // En mode dev, ajouter quand même si l'API échoue
        if (process.env.NODE_ENV !== 'production') {
          console.log('Mode développement - ajout/modification simulée');
          
          const formDataToUse = { ...this.formData };
          
          if (this.showEditForm) {
            const index = this.categories.findIndex(category => category.id === this.selectedCategory.id);
            if (index !== -1) {
              this.categories[index] = { 
                ...this.categories[index], 
                ...formDataToUse,
                id: this.selectedCategory.id
              };
              this.showNotification('Catégorie mise à jour (mode développement) !', 'success');
            }
          } else {
            const newCategory = { 
              ...formDataToUse, 
              id: this.categories.length > 0 
                 ? Math.max(...this.categories.map(c => c.id)) + 1 
                 : 1,
              order: formDataToUse.order || this.categories.length + 1
            };
            this.categories.push(newCategory);
            this.showNotification('Catégorie ajoutée (mode développement) !', 'success');
          }
          
          this.categories.sort((a, b) => (a.order || 0) - (b.order || 0));
          this.saveOriginalOrder();
          this.closeForm();
        }
      } finally {
        this.isSubmitting = false;
      }
    },
    
    async deleteCategory() {
      if (this.isSubmitting) return;
      
      this.isSubmitting = true;
      try {
        await apiService.categories.delete(this.selectedCategory.id);
        this.categories = this.categories.filter(category => category.id !== this.selectedCategory.id);
        this.showDeleteConfirm = false;
        this.selectedCategory = null;
        this.showNotification('Catégorie supprimée avec succès !', 'success');
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        this.showNotification('Erreur lors de la suppression.', 'error');
        
        // En mode dev, supprimer quand même si l'API échoue
        if (process.env.NODE_ENV !== 'production') {
          this.categories = this.categories.filter(category => category.id !== this.selectedCategory.id);
          this.showDeleteConfirm = false;
          this.selectedCategory = null;
          this.showNotification('Catégorie supprimée (mode développement) !', 'success');
          this.saveOriginalOrder();
        }
      } finally {
        this.isSubmitting = false;
      }
    },
    
    // Gestion du drag and drop pour réorganiser les catégories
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
      const draggableElements = [...this.$refs.categoriesList.querySelectorAll('.category-card')];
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
      const draggableElements = [...this.$refs.categoriesList.querySelectorAll('.category-card')];
      draggableElements.forEach(el => {
        el.classList.remove('dragging', 'drag-above', 'drag-below');
      });
      
      // Ne rien faire si on dépose sur le même élément
      if (this.draggedItem === index) return;
      
      // Réorganiser les catégories
      const itemToMove = this.categories.splice(this.draggedItem, 1)[0];
      this.categories.splice(index, 0, itemToMove);
      
      // Mettre à jour l'ordre des catégories
      this.categories.forEach((category, i) => {
        category.order = i + 1;
      });
      
      // Vérifier si l'ordre a changé
      const currentOrder = this.categories.map(category => category.id);
      this.orderChanged = JSON.stringify(currentOrder) !== JSON.stringify(this.originalOrder);
    },
    
    async saveNewOrder() {
      if (this.isSubmitting) return;
      
      this.isSubmitting = true;
      try {
        // Créer un tableau d'ordres avec les IDs des catégories
        const orderData = {
          categories: this.categories.map((category, index) => ({
            id: category.id,
            order: index + 1
          }))
        };
        
        await apiService.categories.reorder(orderData);
        this.showNotification('Ordre des catégories mis à jour avec succès !', 'success');
        this.saveOriginalOrder();
      } catch (error) {
        console.error('Erreur lors de la mise à jour de l\'ordre:', error);
        this.showNotification('Erreur lors de la mise à jour de l\'ordre.', 'error');
        
        // En mode dev, considérer comme réussi
        if (process.env.NODE_ENV !== 'production') {
          this.showNotification('Ordre mis à jour (mode développement) !', 'success');
          this.saveOriginalOrder();
        }
      } finally {
        this.isSubmitting = false;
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
.categories-page {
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
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-filter {
  display: flex;
  gap: 10px;
}

.search-box {
  position: relative;
}

.search-input {
  padding: 10px 15px 10px 35px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 250px;
  font-size: 14px;
}

.search-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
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

.drag-help {
  text-align: center;
  margin-bottom: 20px;
  font-style: italic;
  color: #666;
}

.categories-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.category-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: move;
}

.category-card:hover {
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.category-card.dragging {
  opacity: 0.5;
  transform: scale(0.98);
  background-color: #f8f9fa;
}

.category-card.drag-above {
  border-top: 3px solid #4CAF50;
}

.category-card.drag-below {
  border-bottom: 3px solid #4CAF50;
}

.category-header {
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

.category-header h3 {
  margin: 0;
  flex-grow: 1;
  font-size: 18px;
  color: #333;
}

.category-actions {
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

.category-content {
  padding: 15px;
}

.category-description {
  margin: 0 0 10px 0;
  color: #666;
  font-size: 14px;
}

.category-details {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #888;
}

.order-actions {
  display: flex;
  justify-content: center;
  margin-top: 20px;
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

.category-form {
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

.save-btn, .delete-btn {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
}

.delete-btn {
  background-color: #F44336;
}

.save-btn:disabled, .delete-btn:disabled {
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

@media (max-width: 768px) {
  .action-bar {
    flex-direction: column;
    gap: 15px;
    align-items: flex-start;
  }
  
  .search-input {
    width: 100%;
  }
  
  .search-filter {
    width: 100%;
  }
  
  .primary-btn {
    width: 100%;
    justify-content: center;
  }
}
</style> 