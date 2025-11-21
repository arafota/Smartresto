<template>
  <div>
  <div class="inventory-page">
    <div class="page-header">
      <div class="header-content">
        <h1><font-awesome-icon icon="clipboard-list" /> Gestion de l'Inventaire</h1>
        <div class="header-actions">
          <button class="btn btn-primary" @click="fetchInventory">
            <font-awesome-icon icon="sync" /> Actualiser
          </button>
          <button class="btn btn-secondary">
            <font-awesome-icon icon="file-export" /> Exporter
          </button>
          <button class="btn btn-success" @click="showCreateForm">
            <font-awesome-icon icon="plus" /> Ajouter un article
          </button>
        </div>
      </div>
    </div>

    <!-- Dashboard Cards -->
    <div class="inventory-dashboard">
      <div class="dashboard-card total">
        <div class="card-icon">
          <font-awesome-icon icon="cubes" />
        </div>
        <div class="card-content">
          <div class="card-value">{{ inventory.length }}</div>
          <div class="card-label">Articles en inventaire</div>
        </div>
      </div>
      <div class="dashboard-card categories">
        <div class="card-icon">
          <font-awesome-icon icon="tags" />
        </div>
        <div class="card-content">
          <div class="card-value">{{ uniqueCategories.length }}</div>
          <div class="card-label">Catégories différentes</div>
        </div>
      </div>
      <div class="dashboard-card value">
        <div class="card-icon">
          <font-awesome-icon icon="euro-sign" />
        </div>
        <div class="card-content">
          <div class="card-value">{{ formatCurrency(totalInventoryValue) }}</div>
          <div class="card-label">Valeur totale du stock</div>
        </div>
      </div>
      <div class="dashboard-card items-below">
        <div class="card-icon warning">
          <font-awesome-icon icon="exclamation-triangle" />
        </div>
        <div class="card-content">
          <div class="card-value">{{ itemsBelowThreshold }}</div>
          <div class="card-label">Articles sous le seuil</div>
        </div>
      </div>
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="spinner">
        <font-awesome-icon icon="circle-notch" spin />
      </div>
      <p>Chargement de l'inventaire...</p>
    </div>

    <!-- Main content when data is loaded -->
    <div v-else class="inventory-content">
      <!-- Filters and search -->
      <div class="filters-section">
        <div class="search-box">
          <font-awesome-icon icon="search" />
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Rechercher un article..." 
            class="search-input" 
          />
          <button v-if="searchQuery" @click="searchQuery = ''" class="clear-search">
            <font-awesome-icon icon="times" />
          </button>
        </div>
        <div class="filter-options">
          <select v-model="categoryFilter" class="filter-select">
            <option value="">Toutes les catégories</option>
            <option v-for="category in uniqueCategories" :key="category" :value="category">
              {{ category }}
            </option>
          </select>
          <select v-model="quantityFilter" class="filter-select">
            <option value="all">Tous les statuts</option>
            <option value="below">Sous le seuil</option>
            <option value="above">Au-dessus du seuil</option>
            <option value="out">En rupture</option>
          </select>
        </div>
      </div>

      <!-- Inventory Table -->
      <div class="inventory-table-container">
        <table class="inventory-table">
          <thead>
            <tr>
              <th @click="sortBy('item_id')" class="sortable">
                ID 
                <font-awesome-icon v-if="sortKey === 'item_id'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th @click="sortBy('name')" class="sortable">
                Nom 
                <font-awesome-icon v-if="sortKey === 'name'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th @click="sortBy('category')" class="sortable">
                Catégorie 
                <font-awesome-icon v-if="sortKey === 'category'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th @click="sortBy('quantity')" class="sortable">
                Quantité 
                <font-awesome-icon v-if="sortKey === 'quantity'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th @click="sortBy('threshold')" class="sortable">
                Seuil 
                <font-awesome-icon v-if="sortKey === 'threshold'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th @click="sortBy('unit_price')" class="sortable">
                Prix unitaire 
                <font-awesome-icon v-if="sortKey === 'unit_price'" :icon="sortDirection === 'asc' ? 'sort-up' : 'sort-down'" />
              </th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="filteredInventory.length === 0">
              <td colspan="8" class="no-data">Aucun article trouvé</td>
            </tr>
            <tr v-for="item in filteredInventory" :key="item.item_id" :class="getRowClass(item)">
              <td>{{ item.item_id }}</td>
              <td>{{ item.name }}</td>
              <td>{{ item.category || 'Non classé' }}</td>
              <td>
                <div class="quantity-wrapper">
                  <span class="quantity-value">{{ item.quantity }}</span>
                  <div class="quantity-bar-container">
                    <div 
                      class="quantity-bar" 
                      :style="{
                        width: calculateQuantityPercentage(item) + '%',
                        backgroundColor: getQuantityColor(item)
                      }"
                    ></div>
                  </div>
                </div>
              </td>
              <td>{{ item.threshold }}</td>
              <td>{{ formatCurrency(item.unit_price) }}</td>
              <td>
                <span class="status-badge" :class="getStatusClass(item)">
                  {{ getStatusText(item) }}
                </span>
              </td>
              <td class="actions-cell">
                <button class="action-btn view" title="Voir les transactions" @click="viewTransactions(item)">
                  <font-awesome-icon icon="history" />
                </button>
                <button class="action-btn edit" title="Modifier" @click="showEditModal(item)">
                  <font-awesome-icon icon="edit" />
                </button>
                <button class="action-btn adjust" title="Ajuster la quantité" @click="showAdjustModal(item)">
                  <font-awesome-icon icon="sliders-h" />
                </button>
                <button class="action-btn waste" title="Enregistrer un gaspillage" @click="showWasteModal(item)">
                  <font-awesome-icon icon="trash" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="pagination">
        <button 
          :disabled="currentPage === 1" 
          @click="currentPage--" 
          class="pagination-btn"
        >
          <font-awesome-icon icon="chevron-left" />
        </button>
        <span class="pagination-info">Page {{ currentPage }} sur {{ totalPages }}</span>
        <button 
          :disabled="currentPage === totalPages" 
          @click="currentPage++" 
          class="pagination-btn"
        >
          <font-awesome-icon icon="chevron-right" />
        </button>
      </div>
    </div>

    <!-- Empty state -->
    <div v-if="!loading && inventory.length === 0" class="empty-state">
      <div class="empty-content">
        <font-awesome-icon icon="box-open" />
        <h3>Aucun article en inventaire</h3>
        <p>Commencez à ajouter des articles pour les voir apparaître ici</p>
        <button class="btn btn-primary" @click="showCreateForm">
          <font-awesome-icon icon="plus" /> Ajouter un article
        </button>
      </div>
    </div>
  </div>

  <!-- Modal d'édition d'article -->
  <div v-if="editModal.show" class="modal-overlay">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ editModal.item ? 'Modifier l\'article' : 'Ajouter un nouvel article' }}</h3>
        <button @click="closeEditModal" class="close-btn">&times;</button>
      </div>
      <div class="modal-body">
        <form @submit.prevent="saveItem">
          <div class="form-group">
            <label for="name">Nom</label>
            <input type="text" id="name" v-model="editModal.formData.name" required>
          </div>
          <div class="form-group">
            <label for="sku">SKU (Code de référence)</label>
            <input type="text" id="sku" v-model="editModal.formData.sku" required>
          </div>
          <div class="form-group">
            <label for="category">Catégorie</label>
            <input type="text" id="category" v-model="editModal.formData.category" 
              list="categories-list">
            <datalist id="categories-list">
              <option v-for="category in uniqueCategories" :key="category" :value="category"></option>
            </datalist>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="quantity">Quantité actuelle</label>
              <input type="number" id="quantity" v-model.number="editModal.formData.quantity" min="0" step="1" required>
            </div>
            <div class="form-group">
              <label for="minimum_quantity">Quantité minimale</label>
              <input type="number" id="minimum_quantity" v-model.number="editModal.formData.minimum_quantity" min="0" step="1" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="threshold">Seuil d'alerte</label>
              <input type="number" id="threshold" v-model.number="editModal.formData.threshold" min="0" step="1" required>
            </div>
            <div class="form-group">
              <label for="reorder_point">Point de réapprovisionnement</label>
              <input type="number" id="reorder_point" v-model.number="editModal.formData.reorder_point" min="0" step="1" required>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="unit_price">Prix de vente (€)</label>
              <input type="number" id="unit_price" v-model.number="editModal.formData.unit_price" min="0" step="0.01" required>
            </div>
            <div class="form-group">
              <label for="cost_per_unit">Coût par unité (€)</label>
              <input type="number" id="cost_per_unit" v-model.number="editModal.formData.cost_per_unit" min="0" step="0.01" required>
            </div>
          </div>
          <div class="form-group">
            <label for="unit">Unité de mesure</label>
            <input type="text" id="unit" v-model="editModal.formData.unit">
          </div>
          <input type="hidden" v-model.number="editModal.formData.restaurant_id">
          <div class="form-actions">
            <button type="button" @click="closeEditModal" class="btn-cancel">Annuler</button>
            <button type="submit" class="btn-save">Enregistrer</button>
          </div>
        </form>
      </div>
    </div>
  </div>
  
  <!-- Modal d'ajustement de quantité -->
  <div v-if="adjustModal.show" class="modal-overlay">
    <div class="modal-content">
      <div class="modal-header">
        <h3>Ajuster la quantité</h3>
        <button @click="closeAdjustModal" class="close-btn">&times;</button>
      </div>
      <div class="modal-body">
        <p>Article: <strong>{{ adjustModal.item?.name }}</strong></p>
        <p>Quantité actuelle: <strong>{{ adjustModal.item?.quantity }}</strong></p>
        
        <form @submit.prevent="confirmAdjustQuantity">
          <div class="form-group">
            <label for="new-quantity">Nouvelle quantité</label>
            <input type="number" id="new-quantity" v-model.number="adjustModal.quantity" min="0" step="1" required>
          </div>
          <div class="form-group">
            <label for="adjust-reason">Raison de l'ajustement</label>
            <textarea id="adjust-reason" v-model="adjustModal.reason" rows="2"></textarea>
          </div>
          <div class="form-actions">
            <button type="button" @click="closeAdjustModal" class="btn-cancel">Annuler</button>
            <button type="submit" class="btn-save">Confirmer</button>
          </div>
        </form>
      </div>
    </div>
  </div>
  
  <!-- Modal d'enregistrement de gaspillage -->
  <div v-if="wasteModal.show" class="modal-overlay">
    <div class="modal-content">
      <div class="modal-header">
        <h3>Enregistrer un gaspillage</h3>
        <button @click="closeWasteModal" class="close-btn">&times;</button>
      </div>
      <div class="modal-body">
        <p>Article: <strong>{{ wasteModal.item?.name }}</strong></p>
        <p>Quantité disponible: <strong>{{ wasteModal.item?.quantity }}</strong></p>
        
        <form @submit.prevent="confirmRecordWaste">
          <div class="form-group">
            <label for="waste-quantity">Quantité gaspillée</label>
            <input type="number" id="waste-quantity" v-model.number="wasteModal.quantity" 
              min="1" :max="wasteModal.item?.quantity" step="1" required>
          </div>
          <div class="form-group">
            <label for="waste-reason">Raison du gaspillage</label>
            <textarea id="waste-reason" v-model="wasteModal.reason" rows="2" required></textarea>
          </div>
          <div class="form-actions">
            <button type="button" @click="closeWasteModal" class="btn-cancel">Annuler</button>
            <button type="submit" class="btn-save">Confirmer</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</div>
</template>

<script>
import apiService from '@/services/api';
import pageLifecycle from '@/mixins/page-lifecycle';

export default {
  name: 'InventoryPage',
  mixins: [pageLifecycle],
  data() {
    return {
      inventory: [],
      loading: false,
      searchQuery: '',
      categoryFilter: '',
      quantityFilter: 'all',
      sortKey: 'item_id',
      sortDirection: 'asc',
      currentPage: 1,
      itemsPerPage: 10,
      // Alertes de stock bas
      lowStockAlerts: [],
      // Suggestions d'achat
      purchaseSuggestions: [],
      editModal: {
        show: false,
        item: null,
        formData: {
          name: '',
          category: '',
          quantity: 0,
          threshold: 0,
          unit_price: 0,
          unit: '',
          restaurant_id: 1, // Valeur par défaut pour le restaurant actuel
          sku: '',
          minimum_quantity: 0,
          reorder_point: 0,
          cost_per_unit: 0
        }
      },
      adjustModal: {
        show: false,
        item: null,
        quantity: 0,
        reason: ''
      },
      wasteModal: {
        show: false,
        item: null,
        quantity: 0,
        reason: ''
      }
    };
  },
  computed: {
    uniqueCategories() {
      const categories = this.inventory
        .map(item => item.category)
        .filter(category => category);
      return [...new Set(categories)];
    },
    totalInventoryValue() {
      return this.inventory.reduce((total, item) => {
        return total + (item.quantity * (item.unit_price || 0));
      }, 0);
    },
    itemsBelowThreshold() {
      return this.inventory.filter(item => 
        item.quantity < item.threshold
      ).length;
    },
    filteredInventory() {
      // Apply filters
      let result = this.inventory.filter(item => {
        // Search filter
        const searchMatch = !this.searchQuery || 
          item.item_id.toString().includes(this.searchQuery) ||
          (item.name && item.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        // Category filter
        const categoryMatch = !this.categoryFilter || 
          item.category === this.categoryFilter;
        
        // Quantity filter
        let quantityMatch = true;
        if (this.quantityFilter === 'below') {
          quantityMatch = item.quantity < item.threshold && item.quantity > 0;
        } else if (this.quantityFilter === 'above') {
          quantityMatch = item.quantity >= item.threshold;
        } else if (this.quantityFilter === 'out') {
          quantityMatch = item.quantity === 0;
        }
        
        return searchMatch && categoryMatch && quantityMatch;
      });
      
      // Sort the filtered items
      result.sort((a, b) => {
        let aValue = a[this.sortKey];
        let bValue = b[this.sortKey];
        
        // Handle numeric values
        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return this.sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
        }
        
        // Handle string values
        aValue = String(aValue || '').toLowerCase();
        bValue = String(bValue || '').toLowerCase();
        
        if (this.sortDirection === 'asc') {
          return aValue.localeCompare(bValue);
        } else {
          return bValue.localeCompare(aValue);
        }
      });
      
      // Apply pagination
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      return result.slice(startIndex, startIndex + this.itemsPerPage);
    },
    totalPages() {
      return Math.ceil(this.filteredCount / this.itemsPerPage) || 1;
    },
    filteredCount() {
      return this.inventory.filter(item => {
        // Search filter
        const searchMatch = !this.searchQuery || 
          item.item_id.toString().includes(this.searchQuery) ||
          (item.name && item.name.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        // Category filter
        const categoryMatch = !this.categoryFilter || 
          item.category === this.categoryFilter;
        
        // Quantity filter
        let quantityMatch = true;
        if (this.quantityFilter === 'below') {
          quantityMatch = item.quantity < item.threshold && item.quantity > 0;
        } else if (this.quantityFilter === 'above') {
          quantityMatch = item.quantity >= item.threshold;
        } else if (this.quantityFilter === 'out') {
          quantityMatch = item.quantity === 0;
        }
        
        return searchMatch && categoryMatch && quantityMatch;
      }).length;
    }
  },
  methods: {
    // Méthodes spécifiques pour le mixin page-lifecycle
    initializePageData() {
      console.log('InventoryPage: initializePageData called');
      this.fetchInventory();
    },
    
    refreshPageData() {
      console.log('InventoryPage: refreshPageData called');
      this.fetchInventory();
    },

    async fetchInventory() {
      this.loading = true;
      try {
        const response = await apiService.inventory.getAll();
        this.inventory = response.data;
        
        // Si les données sont vides et en mode développement, ajouter des mock data
        if (this.inventory.length === 0 && process.env.NODE_ENV !== 'production') {
          this.addMockData();
        }
        
        // Récupérer également les alertes de stock bas
        this.fetchLowStockAlerts();
        
        // Récupérer les suggestions d'achat
        this.fetchPurchaseSuggestions();
      } catch (error) {
        console.error('Erreur lors du chargement de l\'inventaire:', error);
        // En mode développement, ajouter des données fictives
        if (process.env.NODE_ENV !== 'production') {
          this.addMockData();
        }
      } finally {
        this.loading = false;
      }
    },
    async fetchLowStockAlerts() {
      try {
        const response = await apiService.inventory.getLowStockAlerts();
        this.lowStockAlerts = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des alertes de stock bas:', error);
      }
    },
    async fetchPurchaseSuggestions() {
      try {
        const response = await apiService.inventory.getPurchaseSuggestions();
        this.purchaseSuggestions = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des suggestions d\'achat:', error);
      }
    },
    async adjustInventoryQuantity(item, quantity, reason = '') {
      try {
        await apiService.inventory.adjustQuantity(item.item_id, { 
          quantity, 
          reason,
          previous_quantity: item.quantity
        });
        
        // Mettre à jour localement
        const index = this.inventory.findIndex(i => i.item_id === item.item_id);
        if (index !== -1) {
          this.inventory[index].quantity = quantity;
        }
        
        // Afficher un message de succès
        alert(`La quantité de "${item.name}" a été ajustée à ${quantity}.`);
        
        // Rafraîchir les alertes
        this.fetchLowStockAlerts();
      } catch (error) {
        console.error('Erreur lors de l\'ajustement de la quantité:', error);
        alert('Une erreur est survenue lors de l\'ajustement de la quantité.');
      }
    },
    async recordWaste(item, quantity, reason = '') {
      if (quantity <= 0 || quantity > item.quantity) {
        alert('Quantité invalide.');
        return;
      }
      
      try {
        await apiService.inventory.recordWaste(item.item_id, { 
          quantity, 
          reason
        });
        
        // Mettre à jour localement
        const index = this.inventory.findIndex(i => i.item_id === item.item_id);
        if (index !== -1) {
          this.inventory[index].quantity -= quantity;
        }
        
        // Afficher un message de succès
        alert(`${quantity} unités de "${item.name}" ont été enregistrées comme gaspillage.`);
        
        // Rafraîchir les alertes
        this.fetchLowStockAlerts();
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement du gaspillage:', error);
        alert('Une erreur est survenue lors de l\'enregistrement du gaspillage.');
      }
    },
    async updateItemCosts(item, costData) {
      try {
        await apiService.inventory.updateCosts(item.item_id, costData);
        
        // Mettre à jour localement
        const index = this.inventory.findIndex(i => i.item_id === item.item_id);
        if (index !== -1) {
          Object.assign(this.inventory[index], costData);
        }
        
        // Afficher un message de succès
        alert(`Les coûts de "${item.name}" ont été mis à jour.`);
      } catch (error) {
        console.error('Erreur lors de la mise à jour des coûts:', error);
        alert('Une erreur est survenue lors de la mise à jour des coûts.');
      }
    },
    async viewTransactions(item) {
      try {
        const response = await apiService.inventory.getTransactions(item.item_id);
        // Ici vous pourriez afficher les transactions dans un modal ou une nouvelle vue
        console.log('Transactions pour', item.name, response.data);
        alert(`${response.data.length} transactions trouvées pour "${item.name}".`);
      } catch (error) {
        console.error('Erreur lors de la récupération des transactions:', error);
        alert('Une erreur est survenue lors de la récupération des transactions.');
      }
    },
    addMockData() {
      // Add mock data for development
      this.inventory = [
        { item_id: 1, name: "Tomates", category: "Légumes", quantity: 50, threshold: 10, unit_price: 2.5 },
        { item_id: 2, name: "Farine", category: "Ingrédients", quantity: 8, threshold: 20, unit_price: 1.75 },
        { item_id: 3, name: "Huile d'olive", category: "Ingrédients", quantity: 15, threshold: 5, unit_price: 6.5 },
        { item_id: 4, name: "Fromage", category: "Produits laitiers", quantity: 25, threshold: 15, unit_price: 12.8 },
        { item_id: 5, name: "Pommes de terre", category: "Légumes", quantity: 0, threshold: 30, unit_price: 1.2 },
        { item_id: 6, name: "Poulet", category: "Viandes", quantity: 20, threshold: 10, unit_price: 8.9 },
        { item_id: 7, name: "Oeufs", category: "Produits laitiers", quantity: 60, threshold: 24, unit_price: 0.35 },
        { item_id: 8, name: "Sucre", category: "Ingrédients", quantity: 3, threshold: 10, unit_price: 1.2 },
        { item_id: 9, name: "Sel", category: "Ingrédients", quantity: 12, threshold: 5, unit_price: 0.8 },
        { item_id: 10, name: "Café", category: "Boissons", quantity: 5, threshold: 8, unit_price: 15.6 },
        { item_id: 11, name: "Lait", category: "Produits laitiers", quantity: 18, threshold: 15, unit_price: 1.35 },
        { item_id: 12, name: "Beurre", category: "Produits laitiers", quantity: 10, threshold: 8, unit_price: 2.8 }
      ];
    },
    sortBy(key) {
      if (this.sortKey === key) {
        this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortKey = key;
        this.sortDirection = 'asc';
      }
      this.currentPage = 1; // Reset to first page when sorting
    },
    getRowClass(item) {
      if (item.quantity === 0) return 'out-of-stock';
      if (item.quantity < item.threshold) return 'low-stock';
      return '';
    },
    getStatusClass(item) {
      if (item.quantity === 0) return 'danger';
      if (item.quantity < item.threshold) return 'warning';
      return 'success';
    },
    getStatusText(item) {
      if (item.quantity === 0) return 'Rupture';
      if (item.quantity < item.threshold) return 'Bas';
      return 'OK';
    },
    calculateQuantityPercentage(item) {
      if (item.threshold === 0) return 0;
      const maxValue = item.threshold * 2;
      return Math.min(100, (item.quantity / maxValue) * 100);
    },
    getQuantityColor(item) {
      if (item.quantity === 0) return '#ef4444';
      if (item.quantity < item.threshold) return '#f59e0b';
      return '#22c55e';
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        minimumFractionDigits: 2
      }).format(value);
    },
    showEditModal(item) {
      this.editModal.show = true;
      this.editModal.item = item;
      this.editModal.formData = {
        name: item.name,
        category: item.category,
        quantity: item.quantity,
        threshold: item.threshold,
        unit_price: item.unit_price,
        unit: item.unit,
        restaurant_id: item.restaurant_id || 1,
        sku: item.sku || `SKU-${item.item_id || ''}`,
        minimum_quantity: item.minimum_quantity || 0,
        reorder_point: item.reorder_point || item.threshold || 0,
        cost_per_unit: item.cost_per_unit || item.unit_price || 0
      };
    },
    closeEditModal() {
      this.editModal.show = false;
      this.editModal.item = null;
      this.editModal.formData = {
        name: '',
        category: '',
        quantity: 0,
        threshold: 0,
        unit_price: 0,
        unit: '',
        restaurant_id: 1,
        sku: '',
        minimum_quantity: 0,
        reorder_point: 0,
        cost_per_unit: 0
      };
    },
    async saveItem() {
      // Récupérer et valider les données du formulaire
      const formData = {...this.editModal.formData};
      
      // S'assurer que les valeurs numériques sont correctement converties
      formData.quantity = Number(formData.quantity) || 0;
      formData.threshold = Number(formData.threshold) || 0;
      formData.unit_price = Number(formData.unit_price) || 0;
      formData.restaurant_id = Number(formData.restaurant_id) || 1;
      formData.minimum_quantity = Number(formData.minimum_quantity) || 0;
      formData.reorder_point = Number(formData.reorder_point) || 0;
      formData.cost_per_unit = Number(formData.cost_per_unit) || 0;
      
      // Si SKU est vide, générer un SKU par défaut basé sur le nom
      if (!formData.sku) {
        formData.sku = `SKU-${formData.name.substring(0, 3).toUpperCase()}-${Date.now().toString().substring(9)}`;
      }
      
      // Validation basique des données requises
      if (!formData.name.trim()) {
        alert("Le nom de l'article est requis");
        return;
      }
      
      if (formData.quantity < 0) {
        alert("La quantité ne peut pas être négative");
        return;
      }
      
      if (formData.threshold < 0) {
        alert("Le seuil d'alerte ne peut pas être négatif");
        return;
      }
      
      if (formData.unit_price < 0) {
        alert("Le prix unitaire ne peut pas être négatif");
        return;
      }
      
      console.log('Données du formulaire validées à envoyer:', formData);
      
      try {
        if (this.editModal.item) {
          // Mise à jour d'un article existant
          await apiService.inventory.update(this.editModal.item.item_id, formData);
          
          // Mettre à jour l'article dans la liste locale
          const index = this.inventory.findIndex(item => item.item_id === this.editModal.item.item_id);
          if (index !== -1) {
            this.inventory[index] = {
              ...this.inventory[index],
              ...formData
            };
          }
          
          alert("Article mis à jour avec succès !");
        } else {
          // Création d'un nouvel article
          const response = await apiService.inventory.create(formData);
          
          // Si nous avons une réponse du serveur, ajouter l'article retourné
          if (response && response.data) {
            this.inventory.push(response.data);
          } else {
            // Sinon, ajouter l'article avec un ID temporaire
            const newItem = {
              ...formData,
              item_id: Math.max(...this.inventory.map(item => item.item_id), 0) + 1
            };
            this.inventory.push(newItem);
          }
          
          alert("Nouvel article ajouté avec succès !");
        }
        
        // Fermer le modal et actualiser les alertes
        this.closeEditModal();
        this.fetchLowStockAlerts();
      } catch (error) {
        console.error("Erreur lors de l'enregistrement de l'article:", error);
        alert("Une erreur est survenue lors de l'enregistrement de l'article.");
      }
    },
    showAdjustModal(item) {
      this.adjustModal.show = true;
      this.adjustModal.item = item;
      this.adjustModal.quantity = item.quantity;
      this.adjustModal.reason = '';
    },
    closeAdjustModal() {
      this.adjustModal.show = false;
      this.adjustModal.item = null;
      this.adjustModal.quantity = 0;
      this.adjustModal.reason = '';
    },
    confirmAdjustQuantity() {
      if (this.adjustModal.item && this.adjustModal.quantity >= 0) {
        this.adjustInventoryQuantity(
          this.adjustModal.item, 
          this.adjustModal.quantity,
          this.adjustModal.reason
        );
        this.closeAdjustModal();
      } else {
        alert('Veuillez spécifier une quantité valide.');
      }
    },
    showWasteModal(item) {
      this.wasteModal.show = true;
      this.wasteModal.item = item;
      this.wasteModal.quantity = 0;
      this.wasteModal.reason = '';
    },
    closeWasteModal() {
      this.wasteModal.show = false;
      this.wasteModal.item = null;
      this.wasteModal.quantity = 0;
      this.wasteModal.reason = '';
    },
    confirmRecordWaste() {
      if (this.wasteModal.item && this.wasteModal.quantity > 0 && this.wasteModal.quantity <= this.wasteModal.item.quantity) {
        this.recordWaste(
          this.wasteModal.item,
          this.wasteModal.quantity,
          this.wasteModal.reason
        );
        this.closeWasteModal();
      } else {
        alert('Veuillez spécifier une quantité valide.');
      }
    },
    showCreateForm() {
      // Réinitialiser complètement le formulaire
      this.editModal.show = true;
      this.editModal.item = null;
      this.editModal.formData = {
        name: '',
        category: '',
        quantity: 0,
        threshold: 10, // Valeur par défaut raisonnable
        unit_price: 0,
        unit: 'unité', // Valeur par défaut
        restaurant_id: 1,
        sku: '',
        minimum_quantity: 0,
        reorder_point: 0,
        cost_per_unit: 0
      };
    }
  }
};
</script>

<style scoped>
.inventory-page {
  padding: 20px;
  background-color: #f8fafc;
  min-height: 100vh;
}

.page-header {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  font-size: 1.8rem;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f1f5f9;
  color: #334155;
}

.btn-secondary:hover {
  background-color: #e2e8f0;
}

.btn-success {
  background-color: #22c55e;
  color: white;
}

.btn-success:hover {
  background-color: #16a34a;
}

/* Dashboard Cards */
.inventory-dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.dashboard-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: transform 0.2s;
}

.dashboard-card:hover {
  transform: translateY(-5px);
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  background-color: #dbeafe;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.card-icon.warning {
  background-color: #fff7ed;
  color: #f59e0b;
}

.card-content {
  flex: 1;
}

.card-value {
  font-size: 1.8rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 5px;
}

.card-label {
  color: #64748b;
  font-size: 0.9rem;
}

/* Loading State */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
}

.spinner {
  font-size: 2rem;
  color: #3b82f6;
  margin-bottom: 1rem;
}

/* Filters */
.filters-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 1rem;
  flex-wrap: wrap;
}

.search-box {
  flex: 1;
  display: flex;
  align-items: center;
  background-color: white;
  border-radius: 8px;
  padding: 0 15px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.search-input {
  flex: 1;
  border: none;
  padding: 12px;
  font-size: 1rem;
  outline: none;
}

.clear-search {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
}

.filter-options {
  display: flex;
  gap: 10px;
}

.filter-select {
  padding: 10px 15px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background-color: white;
  font-size: 0.9rem;
  color: #334155;
  cursor: pointer;
  outline: none;
}

/* Inventory Table */
.inventory-table-container {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
}

.inventory-table thead th {
  background-color: #f8fafc;
  padding: 15px;
  text-align: left;
  color: #64748b;
  font-weight: 600;
  position: relative;
}

.sortable {
  cursor: pointer;
  user-select: none;
  padding-right: 25px !important;
}

.sortable svg {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
}

.inventory-table tbody td {
  padding: 15px;
  border-top: 1px solid #e2e8f0;
  color: #334155;
}

.no-data {
  text-align: center;
  padding: 30px;
  color: #64748b;
}

/* Status colors */
.out-of-stock {
  background-color: #fef2f2;
}

.low-stock {
  background-color: #fffbeb;
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.success {
  background-color: #dcfce7;
  color: #16a34a;
}

.status-badge.warning {
  background-color: #fef3c7;
  color: #d97706;
}

.status-badge.danger {
  background-color: #fee2e2;
  color: #dc2626;
}

/* Quantity Bar */
.quantity-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.quantity-bar-container {
  height: 6px;
  background-color: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
  width: 100%;
}

.quantity-bar {
  height: 100%;
  border-radius: 3px;
}

/* Actions */
.actions-cell {
  white-space: nowrap;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #f1f5f9;
}

.action-btn.edit:hover {
  color: #3b82f6;
}

.action-btn.adjust:hover {
  color: #8b5cf6;
}

.action-btn.delete:hover {
  color: #ef4444;
}

/* Pagination */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
  margin-top: 20px;
}

.pagination-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background-color: white;
  color: #3b82f6;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  transition: all 0.2s;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-btn:not(:disabled):hover {
  background-color: #3b82f6;
  color: white;
}

.pagination-info {
  color: #64748b;
}

/* Empty State */
.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.empty-content {
  text-align: center;
  padding: 30px;
}

.empty-content svg {
  font-size: 3rem;
  color: #94a3b8;
  margin-bottom: 20px;
}

.empty-content h3 {
  margin: 0 0 10px 0;
  color: #334155;
}

.empty-content p {
  margin: 0 0 20px 0;
  color: #64748b;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.2rem;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: #334155;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn-cancel {
  padding: 8px 16px;
  background-color: #f1f5f9;
  color: #334155;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
}

.btn-save {
  padding: 8px 16px;
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
}

.btn-save:hover {
  background-color: #2563eb;
}

/* Ajout d'un style pour les boutons de gaspillage */
.action-btn.waste:hover {
  color: #f59e0b;
}

/* Responsive */
@media (max-width: 992px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .filters-section {
    flex-direction: column;
    align-items: stretch;
  }
  
  .filter-options {
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .inventory-table th:nth-child(3),
  .inventory-table td:nth-child(3),
  .inventory-table th:nth-child(5),
  .inventory-table td:nth-child(5) {
    display: none;
  }
  
  .dashboard-card {
    padding: 15px;
  }
  
  .card-icon {
    width: 50px;
    height: 50px;
  }
}

.form-row {
  display: flex;
  gap: 15px;
  margin-bottom: 15px;
}

.form-row .form-group {
  flex: 1;
  margin-bottom: 0;
}
</style>
  