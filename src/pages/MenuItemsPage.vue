<template>
  <div class="menu-items-page">
    <h1 class="page-title">Gestion du Menu</h1>

    <!-- Section d'actions -->
    <div class="action-bar">
      <div class="search-filter">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Rechercher un élément..." 
            class="search-input"
          />
          <i class="fas fa-search search-icon"></i>
        </div>
        <select v-model="categoryFilter" class="filter-select" :disabled="categoriesLoading">
          <option value="">Toutes les catégories</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
        <div v-if="categoriesLoading" class="loading-indicator">
          <i class="fas fa-spinner fa-spin"></i>
        </div>
      </div>
      <button @click="showCreateForm = true" class="primary-btn" :disabled="categoriesLoading">
        <i class="fas fa-plus"></i> Ajouter un élément
      </button>
    </div>

    <!-- Notification de succès -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des éléments de menu...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="!loading && menuItems.length === 0" class="empty-state">
      <i class="fas fa-utensils empty-icon"></i>
      <h2>Aucun élément de menu disponible</h2>
      <p>Commencez par ajouter des éléments pour créer votre menu.</p>
      <button @click="showCreateForm = true" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter un élément
      </button>
    </div>

    <!-- Menu items list -->
    <div v-else class="menu-items-grid">
      <div 
        v-for="item in filteredMenuItems" 
        :key="item.id" 
        class="menu-item-card"
      >
        <div class="menu-item-image">
          <img :src="item.image_url || '/default-dish.jpg'" :alt="item.name">
          <div class="menu-item-price">{{ formatPrice(item.price) }}</div>
        </div>
        <div class="menu-item-content">
          <h3>{{ item.name }}</h3>
          <div class="menu-item-category">{{ item.category }}</div>
          <p class="menu-item-description">{{ item.description }}</p>
          <div class="menu-item-actions">
            <button @click="editItem(item)" class="action-btn edit-btn">
              <i class="fas fa-edit"></i>
            </button>
            <button @click="confirmDelete(item)" class="action-btn delete-btn">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de création/édition -->
    <div v-if="showCreateForm || showEditForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditForm ? 'Modifier l\'élément' : 'Ajouter un élément au menu' }}</h2>
          <button @click="closeForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveItem" class="menu-item-form">
            <div class="form-group">
              <label for="name">Nom</label>
              <input type="text" id="name" v-model.trim="formData.name" required>
            </div>
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" v-model.trim="formData.description" rows="3"></textarea>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="price">Prix</label>
                <input type="number" id="price" v-model.number="formData.price" min="0" step="0.01" required>
              </div>
              <div class="form-group">
                <label for="category_id">Catégorie</label>
                <select 
                  id="category_id" 
                  v-model="formData.category_id" 
                  required
                  :disabled="categoriesLoading"
                  :class="{ 'error': formErrors.category_id }"
                >
                  <option value="">Sélectionnez une catégorie</option>
                  <option v-for="category in categories" :key="category.id" :value="category.id">
                    {{ category.name }}
                  </option>
                </select>
                <div v-if="formErrors.category_id" class="error-message">
                  {{ formErrors.category_id }}
                </div>
                <div v-if="categoriesLoading" class="loading-indicator">
                  <i class="fas fa-spinner fa-spin"></i> Chargement des catégories...
                </div>
                <div v-else-if="categories.length === 0" class="no-categories">
                  <i class="fas fa-exclamation-circle"></i>
                  Aucune catégorie disponible. Veuillez d'abord créer des catégories.
                </div>
              </div>
            </div>
            <div class="form-group">
              <label for="image_url">URL de l'image</label>
              <input type="text" id="image_url" v-model.trim="formData.image_url">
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
          <p>Êtes-vous sûr de vouloir supprimer <strong>{{ selectedItem?.name }}</strong> du menu ?</p>
          <div class="confirm-actions">
            <button @click="showDeleteConfirm = false" class="cancel-btn">Annuler</button>
            <button @click="deleteItem" class="delete-btn">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'MenuItemsPage',
  data() {
    return {
      menuItems: [],
      categories: [],
      loading: false,
      categoriesLoading: false,
      isFormSubmitting: false,
      searchQuery: '',
      categoryFilter: '',
      showCreateForm: false,
      showEditForm: false,
      showDeleteConfirm: false,
      selectedItem: null,
      formData: {
        name: '',
        description: '',
        price: 0,
        category_id: null,
        image_url: ''
      },
      formErrors: {
        category_id: ''
      },
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      }
    };
  },
  computed: {
    uniqueCategories() {
      const categories = this.menuItems
        .map(item => item.category)
        .filter(category => category);
      return [...new Set(categories)];
    },
    filteredMenuItems() {
      return this.menuItems.filter(item => {
        const matchesSearch = !this.searchQuery || 
          item.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          (item.description && item.description.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        const matchesCategory = !this.categoryFilter || item.category === this.categoryFilter;
        
        return matchesSearch && matchesCategory;
      });
    }
  },
  async created() {
    await this.loadMenuItems();
    await this.loadCategories();
  },
  methods: {
    async loadMenuItems() {
      this.loading = true;
      try {
        const response = await apiService.menuItems.getAll();
        this.menuItems = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des éléments de menu:', error);
        this.showNotification('Erreur lors du chargement des éléments de menu.', 'error');
        
        // Pour le développement, ajouter des données fictives si API non disponible
        if (process.env.NODE_ENV !== 'production') {
          this.addMockData();
        }
      } finally {
        this.loading = false;
      }
    },
    
    addMockData() {
      // Données fictives pour le développement
      this.menuItems = [
        { id: 1, name: "Pizza Margherita", description: "Tomate, mozzarella, basilic", price: 9.99, category: "Pizzas", image_url: "https://kauveryhospital.com/blog/wp-content/uploads/2021/04/pizza-5179939_960_720.jpg" },
        { id: 2, name: "Burger Classique", description: "Viande, salade, tomate, fromage", price: 12.99, category: "Burgers", image_url: "https://brookrest.com/wp-content/uploads/2020/05/AdobeStock_282247995-scaled.jpeg" },
        { id: 3, name: "Salade César", description: "Laitue, poulet, parmesan, croûtons", price: 8.50, category: "Salades", image_url: "https://t1.uc.ltmcdn.com/fr/posts/9/0/1/recette_de_salade_composee_a_l_orange_15109_orig.jpg" },
        { id: 4, name: "Pâtes Carbonara", description: "Spaghetti, lardons, œuf, parmesan", price: 11.50, category: "Pâtes", image_url: "https://www.pequerecetas.com/wp-content/uploads/2024/01/pasta-amatriciana-700x500.jpeg" },
        { id: 5, name: "Tiramisu", description: "Mascarpone, café, biscuits", price: 6.50, category: "Desserts", image_url: "https://www.rouses.com/wp-content/uploads/2018/03/Tiramisu-585178794.jpg" },
        { id: 6, name: "Mojito", description: "Rhum, menthe, citron vert, sucre", price: 7.00, category: "Boissons", image_url: "https://bing.com/th?id=OSK.46b5d41d1e3e44084c7a37ca9e0944f5" }
      ];
    },
    
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    },
    
    editItem(item) {
      this.selectedItem = item;
      this.formData = { 
        ...item,
        price: Number(item.price)
      };
      this.showEditForm = true;
    },
    
    confirmDelete(item) {
      this.selectedItem = item;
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
        price: 0,
        category_id: null,
        image_url: ''
      };
      this.selectedItem = null;
    },
    
    async saveItem() {
      if (!this.validateForm()) {
        return;
      }

      this.isFormSubmitting = true;
      try {
        if (this.showEditForm) {
          await apiService.menuItems.update(this.selectedItem.id, this.formData);
          this.showNotification('Élément mis à jour avec succès');
        } else {
          await apiService.menuItems.create(this.formData);
          this.showNotification('Élément ajouté avec succès');
        }
        this.closeForm();
        await this.loadMenuItems();
      } catch (error) {
        console.error('Erreur lors de la sauvegarde:', error);
        this.showNotification('Erreur lors de la sauvegarde', 'error');
      } finally {
        this.isFormSubmitting = false;
      }
    },
    
    async deleteItem() {
      try {
        await apiService.menuItems.delete(this.selectedItem.id);
        this.menuItems = this.menuItems.filter(item => item.id !== this.selectedItem.id);
        this.showDeleteConfirm = false;
        this.selectedItem = null;
        this.showNotification('Élément supprimé avec succès !', 'success');
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        this.showNotification('Erreur lors de la suppression.', 'error');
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
    },
    async loadCategories() {
      this.categoriesLoading = true;
      try {
        const response = await apiService.categories.getAll();
        this.categories = response.data || [];
        this.formErrors.category_id = '';
      } catch (error) {
        console.error('Erreur lors du chargement des catégories:', error);
        this.showNotification('Erreur lors du chargement des catégories', 'error');
        
        // Pour le développement, ajouter des données fictives si API non disponible
        if (process.env.NODE_ENV !== 'production') {
          this.addMockCategories();
        }
      } finally {
        this.categoriesLoading = false;
      }
    },
    
    addMockCategories() {
      // Données fictives pour le développement
      this.categories = [
        { id: 1, name: "Pizzas", description: "Nos délicieuses pizzas" },
        { id: 2, name: "Burgers", description: "Nos burgers gourmands" },
        { id: 3, name: "Salades", description: "Nos salades fraîches" },
        { id: 4, name: "Pâtes", description: "Nos plats de pâtes" },
        { id: 5, name: "Desserts", description: "Nos desserts maison" },
        { id: 6, name: "Boissons", description: "Nos boissons rafraîchissantes" }
      ];
    },

    validateForm() {
      this.formErrors = {
        category_id: ''
      };

      if (!this.formData.category_id) {
        this.formErrors.category_id = 'Veuillez sélectionner une catégorie';
        return false;
      }

      return true;
    }
  }
};
</script>

<style scoped>
.menu-items-page {
  padding: 20px;
  max-width: 1200px;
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

.filter-select {
  padding: 10px 15px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  font-size: 14px;
  min-width: 180px;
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

.menu-items-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.menu-item-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.menu-item-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.menu-item-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.menu-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.menu-item-price {
  position: absolute;
  bottom: 10px;
  right: 10px;
  background-color: rgba(0,0,0,0.7);
  color: white;
  padding: 5px 10px;
  border-radius: 20px;
  font-weight: bold;
}

.menu-item-content {
  padding: 15px;
}

.menu-item-content h3 {
  margin: 0 0 5px 0;
  font-size: 18px;
  color: #333;
}

.menu-item-category {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
  display: inline-block;
  background-color: #f8f9fa;
  padding: 3px 8px;
  border-radius: 10px;
}

.menu-item-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  height: 60px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.menu-item-actions {
  display: flex;
  justify-content: flex-end;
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

.menu-item-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.form-group label {
  margin-bottom: 5px;
  font-weight: bold;
  color: #333;
}

.form-group input,
.form-group textarea,
.form-group select {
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

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.loading-indicator {
  text-align: center;
  margin-top: 10px;
  color: #666;
}

.error-message {
  color: #F44336;
  font-size: 12px;
  margin-top: 5px;
}

.no-categories {
  text-align: center;
  margin-top: 10px;
  color: #666;
}
</style> 