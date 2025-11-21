<template>
  <div class="suppliers-page">
    <!-- Barre de progression de chargement -->
    <div class="progress-loader" v-if="loading">
      <div class="progress-bar-loader"></div>
    </div>

    <div class="page-header">
      <h1>Gestion des Fournisseurs</h1>
      <div class="actions">
        <div class="search-wrapper">
          <i class="fas fa-search"></i>
          <input type="text" v-model="searchQuery" placeholder="Rechercher un fournisseur" class="search-input" />
          <span class="clear-search" v-if="searchQuery" @click="searchQuery = ''">
            <i class="fas fa-times"></i>
          </span>
        </div>
        <button class="btn-primary" @click="showAddModal = true">
          <i class="fas fa-plus"></i> Ajouter un fournisseur
        </button>
      </div>
    </div>

    <!-- Notifications -->
    <div v-if="notification" :class="['notification', notification.type]">
      <i :class="getNotificationIcon()"></i>
      {{ notification.message }}
      <button class="close-notification" @click="closeNotification">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Chargement des fournisseurs...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <i class="fas fa-exclamation-circle fa-3x"></i>
      <p>{{ error }}</p>
      <button @click="loadSuppliers" class="btn-retry">
        <i class="fas fa-sync"></i>
        Réessayer
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="suppliers.length === 0" class="empty-state">
      <i class="fas fa-box-open fa-3x"></i>
      <p>Aucun fournisseur trouvé</p>
      <button @click="showAddModal = true" class="btn-primary">
        <i class="fas fa-plus"></i> Ajouter un fournisseur
      </button>
    </div>

    <!-- Suppliers List -->
    <div v-else class="suppliers-list">
      <!-- Filtres rapides -->
      <div class="quick-filters">
        <button 
          class="filter-btn" 
          :class="{ active: activeFilter === 'all' }" 
          @click="setFilter('all')"
        >
          Tous
        </button>
        <button 
          class="filter-btn" 
          :class="{ active: activeFilter === 'active' }" 
          @click="setFilter('active')"
        >
          Actifs
        </button>
        <button 
          class="filter-btn" 
          :class="{ active: activeFilter === 'inactive' }" 
          @click="setFilter('inactive')"
        >
          Inactifs
        </button>
      </div>

      <transition-group name="list" tag="div" class="suppliers-grid">
        <div class="suppliers-card" v-for="supplier in filteredSuppliers" :key="supplier.id">
          <div class="card-header">
            <div class="supplier-avatar" :style="{ backgroundColor: getSupplierColor(supplier.company_name || supplier.name) }">
              {{ getInitials(supplier.company_name || supplier.name) }}
            </div>
            <div class="supplier-info">
              <h3>{{ supplier.company_name || supplier.name }}</h3>
              <span class="supplier-type">{{ getSupplierTypeLabel(supplier.type) }}</span>
              <div class="contact-name" v-if="supplier.name && supplier.company_name && supplier.name !== supplier.company_name">
                Contact: {{ supplier.name }}
              </div>
            </div>
            <div class="supplier-status" :class="supplier.status">
              {{ supplier.status === 'active' ? 'Actif' : 'Inactif' }}
            </div>
            <div class="supplier-actions">
              <button class="icon-btn" @click="viewOrders(supplier)" title="Voir les commandes">
                <i class="fas fa-shopping-cart"></i>
              </button>
              <button class="icon-btn" @click="editSupplier(supplier)" title="Modifier">
                <i class="fas fa-edit"></i>
              </button>
              <button class="icon-btn danger" @click="confirmDeleteSupplier(supplier)" title="Supprimer">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="card-body">
            <p><i class="fas fa-envelope"></i> {{ supplier.email }}</p>
            <p><i class="fas fa-phone"></i> {{ supplier.phone }}</p>
            <p><i class="fas fa-map-marker-alt"></i> {{ supplier.address }}</p>
            <p v-if="supplier.website">
              <i class="fas fa-globe"></i> 
              <a :href="addHttpIfNeeded(supplier.website)" target="_blank" class="website-link">
                {{ formatWebsiteUrl(supplier.website) }}
              </a>
            </p>
          </div>
          <div class="card-footer">
            <button class="btn-outline" @click="viewInventory(supplier)">
              <i class="fas fa-boxes"></i> Voir l'inventaire
            </button>
            <button class="btn-primary" @click="createOrder(supplier)">
              <i class="fas fa-plus"></i> Nouvelle commande
            </button>
          </div>
        </div>
      </transition-group>
      
      <!-- Message si aucun résultat de recherche -->
      <div class="no-results" v-if="filteredSuppliers.length === 0 && suppliers.length > 0">
        <i class="fas fa-search fa-3x"></i>
        <p>Aucun résultat pour "{{ searchQuery }}"</p>
        <button @click="searchQuery = ''" class="btn-outline">Effacer la recherche</button>
      </div>
    </div>

    <!-- Supplier Modal (Add/Edit) -->
    <div v-if="showAddModal || showEditModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditModal ? 'Modifier le fournisseur' : 'Ajouter un fournisseur' }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="showEditModal ? updateSupplier() : createSupplier()">
            <div class="form-group">
              <label for="company_name">Nom de l'entreprise</label>
              <input type="text" id="company_name" v-model="supplierForm.company_name" required />
            </div>
            <div class="form-group">
              <label for="name">Nom du contact</label>
              <input type="text" id="name" v-model="supplierForm.name" required />
            </div>
            <div class="form-group">
              <label for="type">Type</label>
              <select id="type" v-model="supplierForm.type" required>
                <option value="producteur">Producteur local</option>
                <option value="grossiste">Grossiste</option>
                <option value="distributeur">Distributeur</option>
                <option value="importateur">Importateur</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div class="form-row">
              <div class="form-group half">
                <label for="email">Email</label>
                <input type="email" id="email" v-model="supplierForm.email" required />
              </div>
              <div class="form-group half">
                <label for="phone">Téléphone</label>
                <input type="tel" id="phone" v-model="supplierForm.phone" required />
              </div>
            </div>
            <div class="form-group">
              <label for="website">Site Web</label>
              <input type="url" id="website" v-model="supplierForm.website" placeholder="https://example.com" />
            </div>
            <div class="form-group">
              <label for="address">Adresse</label>
              <textarea id="address" v-model="supplierForm.address" required></textarea>
            </div>
            <div class="form-group">
              <label for="status">Statut</label>
              <div class="status-toggle">
                <input type="radio" id="status-active" value="active" v-model="supplierForm.status">
                <label for="status-active" :class="{ active: supplierForm.status === 'active' }">Actif</label>
                <input type="radio" id="status-inactive" value="inactive" v-model="supplierForm.status">
                <label for="status-inactive" :class="{ active: supplierForm.status === 'inactive' }">Inactif</label>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeModals" class="btn-outline">Annuler</button>
              <button type="submit" class="btn-primary">
                {{ showEditModal ? 'Mettre à jour' : 'Ajouter' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Orders Modal -->
    <div v-if="showOrdersModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Commandes - {{ selectedSupplier?.company_name || selectedSupplier?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loadingOrders" class="loading-container">
            <div class="spinner"></div>
            <p>Chargement des commandes...</p>
          </div>
          <div v-else-if="ordersError" class="error-state">
            <p>{{ ordersError }}</p>
            <button @click="viewOrders(selectedSupplier)" class="btn-outline">Réessayer</button>
          </div>
          <div v-else-if="orders.length === 0" class="empty-state">
            <p>Aucune commande pour ce fournisseur</p>
          </div>
          <div v-else class="orders-list">
            <div class="order-item" v-for="order in orders" :key="order.id">
              <div class="order-header">
                <h3>Commande #{{ order.id }}</h3>
                <span :class="['order-status', order.status]">{{ order.status }}</span>
              </div>
              <div class="order-details">
                <p>Date: {{ new Date(order.date).toLocaleDateString() }}</p>
                <p>Total: {{ order.total }}€</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- New Order Modal -->
    <div v-if="showCreateOrderModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Nouvelle commande - {{ selectedSupplier?.company_name || selectedSupplier?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitOrder">
            <div class="form-group">
              <label for="items">Articles</label>
              <div v-for="(item, index) in orderForm.items" :key="index" class="order-item-row">
                <input type="text" v-model="item.productName" placeholder="Nom de l'article" required />
                <input type="number" v-model="item.quantity" placeholder="Quantité" min="1" required />
                <input type="number" v-model="item.price" placeholder="Prix unitaire" min="0" step="0.01" required />
                <button type="button" @click="removeOrderItem(index)" class="icon-btn">
                  <i class="fas fa-trash"></i>
                </button>
              </div>
              <button type="button" @click="addOrderItem" class="btn-outline btn-small">
                <i class="fas fa-plus"></i> Ajouter un article
              </button>
            </div>
            <div class="form-group">
              <label for="deliveryDate">Date de livraison</label>
              <input type="date" id="deliveryDate" v-model="orderForm.deliveryDate" required />
            </div>
            <div class="form-group">
              <label for="notes">Notes</label>
              <textarea id="notes" v-model="orderForm.notes"></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeModals" class="btn-outline">Annuler</button>
              <button type="submit" class="btn-primary">Soumettre la commande</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <p>Êtes-vous sûr de vouloir supprimer le fournisseur "{{ selectedSupplier?.company_name || selectedSupplier?.name }}"?</p>
          <div class="modal-footer">
            <button @click="closeModals" class="btn-outline">Annuler</button>
            <button @click="deleteSupplier" class="btn-danger">Supprimer</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Inventory Modal -->
    <div v-if="showInventoryModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Inventaire - {{ selectedSupplier?.company_name || selectedSupplier?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loadingInventory" class="loading-container">
            <div class="spinner"></div>
            <p>Chargement de l'inventaire...</p>
          </div>
          <div v-else-if="inventoryError" class="error-state">
            <p>{{ inventoryError }}</p>
            <button @click="viewInventory(selectedSupplier)" class="btn-outline">Réessayer</button>
          </div>
          <div v-else-if="inventory.length === 0" class="empty-state">
            <p>Aucun article d'inventaire pour ce fournisseur</p>
          </div>
          <div v-else class="inventory-list">
            <table class="inventory-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Stock</th>
                  <th>Prix unitaire</th>
                  <th>Valeur totale</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in inventory" :key="item.id">
                  <td>{{ item.name }}</td>
                  <td>{{ item.quantity }} {{ item.unit }}</td>
                  <td>{{ item.price }}€</td>
                  <td>{{ (item.quantity * item.price).toFixed(2) }}€</td>
                </tr>
              </tbody>
              <tfoot>
                <tr>
                  <td colspan="3"><strong>Total</strong></td>
                  <td>
                    <strong>
                      {{ inventory.reduce((total, item) => total + (item.quantity * item.price), 0).toFixed(2) }}€
                    </strong>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import { useRoute } from 'vue-router';
import supplierService from '@/services/supplier.service';
import { usePageLifecycle } from '@/mixins/page-lifecycle';

// Utilisation du composable de cycle de vie de page (pas le mixin)
const { pageInitialized, loading, error, notify } = usePageLifecycle();

// Variables réactives
const route = useRoute();
const suppliers = ref([]);
const searchQuery = ref('');
const activeFilter = ref('all');

// État des modales
const showAddModal = ref(false);
const showEditModal = ref(false);
const showOrdersModal = ref(false);
const showInventoryModal = ref(false);
const showCreateOrderModal = ref(false);
const showDeleteModal = ref(false);

// Données pour les commandes
const loadingOrders = ref(false);
const ordersError = ref(null);
const orders = ref([]);

// Données pour l'inventaire
const loadingInventory = ref(false);
const inventoryError = ref(null);
const inventory = ref([]);

// Notification
const notification = ref(null);

// Fournisseur sélectionné et formulaires
const selectedSupplier = ref(null);
const supplierForm = ref({
  company_name: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  website: '',
  type: 'grossiste',
  status: 'active'
});

// Formulaire de commande
const orderForm = ref({
  items: [
    { productName: '', quantity: 1, price: 0 }
  ],
  deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  notes: ''
});

// Computed properties
const filteredSuppliers = computed(() => {
  if (!suppliers.value || suppliers.value.length === 0) {
    return [];
  }
  
  if (!searchQuery.value && activeFilter.value === 'all') {
    return suppliers.value;
  }
  
  let filtered = [...suppliers.value];
  
  // Filtre par recherche
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(supplier => {
      return (
        (supplier.name && supplier.name.toLowerCase().includes(query)) ||
        (supplier.company_name && supplier.company_name.toLowerCase().includes(query)) ||
        (supplier.email && supplier.email.toLowerCase().includes(query)) ||
        (supplier.phone && supplier.phone.includes(query)) ||
        (supplier.address && supplier.address.toLowerCase().includes(query))
      );
    });
  }
  
  // Filtre par statut
  if (activeFilter.value !== 'all') {
    filtered = filtered.filter(supplier => supplier.status === activeFilter.value);
  }
  
  return filtered;
});

// Methods
const loadSuppliers = async () => {
  console.log('Loading suppliers data...');
  loading.value = true;
  error.value = '';
  
  try {
    const response = await supplierService.getSuppliers();
    suppliers.value = Array.isArray(response) ? response : response.data || [];
    
    if (suppliers.value.length === 0 && response && response.data) {
      suppliers.value = response.data;
    }
    console.log(`Loaded ${suppliers.value.length} suppliers`);
  } catch (err) {
    error.value = 'Erreur lors du chargement des fournisseurs. Veuillez réessayer.';
    console.error('Erreur chargement fournisseurs:', err);
  } finally {
    loading.value = false;
  }
};

const viewOrders = async (supplier) => {
  selectedSupplier.value = supplier;
  showOrdersModal.value = true;
  loadingOrders.value = true;
  ordersError.value = '';
  
  try {
    const response = await supplierService.getSupplierOrders(supplier.id);
    orders.value = Array.isArray(response) ? response : response.data || [];
  } catch (err) {
    ordersError.value = 'Erreur lors du chargement des commandes. Veuillez réessayer.';
    console.error('Erreur chargement commandes:', err);
  } finally {
    loadingOrders.value = false;
  }
};

const viewInventory = async (supplier) => {
  selectedSupplier.value = supplier;
  showInventoryModal.value = true;
  loadingInventory.value = true;
  inventoryError.value = '';
  
  try {
    const response = await supplierService.getSupplierInventory(supplier.id);
    inventory.value = Array.isArray(response) ? response : response.data || [];
  } catch (err) {
    inventoryError.value = 'Erreur lors du chargement de l\'inventaire. Veuillez réessayer.';
    console.error('Erreur chargement inventaire:', err);
  } finally {
    loadingInventory.value = false;
  }
};

const createOrder = (supplier) => {
  selectedSupplier.value = supplier;
  showCreateOrderModal.value = true;
  
  // Reset order form
  orderForm.value = {
    items: [
      { productName: '', quantity: 1, price: 0 }
    ],
    deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: ''
  };
};

const addOrderItem = () => {
  orderForm.value.items.push({ productName: '', quantity: 1, price: 0 });
};

const removeOrderItem = (index) => {
  if (orderForm.value.items.length > 1) {
    orderForm.value.items.splice(index, 1);
  }
};

const submitOrder = async () => {
  try {
    await supplierService.createSupplierOrder(
      selectedSupplier.value.id,
      {
        items: orderForm.value.items,
        deliveryDate: orderForm.value.deliveryDate,
        notes: orderForm.value.notes
      }
    );
    
    notify('Commande créée avec succès', 'success');
    closeModals();
  } catch (err) {
    notify('Erreur lors de la création de la commande', 'error');
    console.error(err);
  }
};

const createSupplier = async () => {
  try {
    const newSupplier = {
      company_name: supplierForm.value.company_name,
      name: supplierForm.value.name,
      email: supplierForm.value.email,
      phone: supplierForm.value.phone,
      address: supplierForm.value.address,
      website: supplierForm.value.website,
      type: supplierForm.value.type,
      status: supplierForm.value.status
    };
    
    await supplierService.createSupplier(newSupplier);
    
    notification.value = {
      type: 'success',
      message: 'Fournisseur créé avec succès!'
    };
    
    resetForm();
    showAddModal.value = false;
    await loadSuppliers();
  } catch (err) {
    notification.value = {
      type: 'error',
      message: 'Erreur lors de la création du fournisseur.'
    };
    console.error('Erreur création fournisseur:', err);
  }
};

// Réinitialiser le formulaire
const resetForm = () => {
  supplierForm.value = {
    company_name: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    type: 'grossiste',
    status: 'active'
  };
};

const editSupplier = (supplier) => {
  selectedSupplier.value = supplier;
  supplierForm.value.company_name = supplier.company_name || '';
  supplierForm.value.name = supplier.name || '';
  supplierForm.value.email = supplier.email || '';
  supplierForm.value.phone = supplier.phone || '';
  supplierForm.value.address = supplier.address || '';
  supplierForm.value.website = supplier.website || '';
  supplierForm.value.type = supplier.type || 'grossiste';
  supplierForm.value.status = supplier.status || 'active';
  showEditModal.value = true;
};

const updateSupplier = async () => {
  try {
    const updatedSupplier = {
      id: selectedSupplier.value.id,
      company_name: supplierForm.value.company_name,
      name: supplierForm.value.name,
      email: supplierForm.value.email,
      phone: supplierForm.value.phone,
      address: supplierForm.value.address,
      website: supplierForm.value.website,
      type: supplierForm.value.type,
      status: supplierForm.value.status
    };
    
    await supplierService.updateSupplier(updatedSupplier.id, updatedSupplier);
    
    notification.value = {
      type: 'success',
      message: 'Fournisseur mis à jour avec succès!'
    };
    
    resetForm();
    showEditModal.value = false;
    await loadSuppliers();
  } catch (err) {
    notification.value = {
      type: 'error',
      message: 'Erreur lors de la mise à jour du fournisseur.'
    };
    console.error('Erreur mise à jour fournisseur:', err);
  }
};

const confirmDeleteSupplier = (supplier) => {
  selectedSupplier.value = supplier;
  showDeleteModal.value = true;
};

const deleteSupplier = async () => {
  try {
    await supplierService.deleteSupplier(selectedSupplier.value.id);
    
    notification.value = {
      type: 'success',
      message: 'Fournisseur supprimé avec succès!'
    };
    
    showDeleteModal.value = false;
    await loadSuppliers();
  } catch (err) {
    notification.value = {
      type: 'error',
      message: 'Erreur lors de la suppression du fournisseur.'
    };
    console.error('Erreur suppression fournisseur:', err);
  }
};

const closeModals = () => {
  showAddModal.value = false;
  showEditModal.value = false;
  showOrdersModal.value = false;
  showInventoryModal.value = false;
  showCreateOrderModal.value = false;
  showDeleteModal.value = false;
  selectedSupplier.value = null;
  supplierForm.value = {
    company_name: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    type: 'grossiste',
    status: 'active'
  };
};

// Obtenir les initiales d'un nom
const getInitials = (name) => {
  if (!name) return '';
  return name
    .split(' ')
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

// Générer une couleur basée sur le nom
const getSupplierColor = (name) => {
  if (!name) return '#3b82f6';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    '#3b82f6', '#10b981', '#f59e0b', '#6366f1', 
    '#ec4899', '#8b5cf6', '#ef4444', '#0ea5e9'
  ];
  const index = Math.abs(hash % colors.length);
  return colors[index];
};

// Obtenir le libellé du type de fournisseur
const getSupplierTypeLabel = (type) => {
  const types = {
    'producteur': 'Producteur local',
    'grossiste': 'Grossiste',
    'distributeur': 'Distributeur',
    'importateur': 'Importateur',
    'autre': 'Autre'
  };
  return types[type] || 'Non défini';
};

// Formatter l'URL du site web pour l'affichage
const formatWebsiteUrl = (url) => {
  if (!url) return '';
  // Enlève http:// ou https:// pour l'affichage
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
};

// Ajouter http:// à l'URL si nécessaire
const addHttpIfNeeded = (url) => {
  if (!url) return '#';
  if (!url.startsWith('http://') && !url.startsWith('https://')) {
    return 'https://' + url;
  }
  return url;
};

// Définir le filtre actif
const setFilter = (filter) => {
  activeFilter.value = filter;
};

// Obtenir l'icône pour la notification
const getNotificationIcon = () => {
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle'
  };
  return icons[notification.value?.type] || icons.info;
};

// Fermer la notification manuellement
const closeNotification = () => {
  notification.value = null;
};

// Fonctions du cycle de vie
const initializePageData = async () => {
  console.log('SuppliersPage: initializePageData called');
  if (pageInitialized && !pageInitialized.value) {
    console.log('SuppliersPage: Initializing for the first time');
    await loadSuppliers();
    if (pageInitialized) pageInitialized.value = true;
  }
};

const resetPageData = () => {
  console.log('SuppliersPage: resetPageData called');
  suppliers.value = [];
  searchQuery.value = '';
  activeFilter.value = 'all';
  if (pageInitialized) pageInitialized.value = false;
  
  // Réinitialiser les modales
  showAddModal.value = false;
  showEditModal.value = false;
  showOrdersModal.value = false;
  showInventoryModal.value = false;
  showCreateOrderModal.value = false;
  showDeleteModal.value = false;
  
  // Réinitialiser les données des commandes et de l'inventaire
  loadingOrders.value = false;
  ordersError.value = null;
  orders.value = [];
  loadingInventory.value = false;
  inventoryError.value = null;
  inventory.value = [];
  
  // Réinitialiser la notification
  notification.value = null;
  
  // Réinitialiser le fournisseur sélectionné et les formulaires
  selectedSupplier.value = null;
  supplierForm.value = {
    company_name: '',
    name: '',
    email: '',
    phone: '',
    address: '',
    website: '',
    type: 'grossiste',
    status: 'active'
  };
  
  // Réinitialiser le formulaire de commande
  orderForm.value = {
    items: [
      { productName: '', quantity: 1, price: 0 }
    ],
    deliveryDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    notes: ''
  };
};

// Watch pour les changements de route
watch(() => route.fullPath, (newPath, oldPath) => {
  if (newPath !== oldPath) {
    resetPageData();
    initializePageData();
  }
});

// Appel initial
onMounted(() => {
  initializePageData();
});

onBeforeUnmount(() => {
  resetPageData();
});
</script>

<style scoped>
.suppliers-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
}

.progress-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  z-index: 1000;
}

.progress-bar-loader {
  height: 100%;
  width: 0;
  background: linear-gradient(to right, #3b82f6, #10b981);
  animation: loading 2s infinite ease-in-out;
}

@keyframes loading {
  0% { width: 0; }
  50% { width: 70%; }
  100% { width: 100%; }
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-header h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #1a237e;
}

.actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-wrapper i.fa-search {
  position: absolute;
  left: 12px;
  color: #9ca3af;
}

.search-input {
  padding: 10px 12px 10px 36px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  width: 250px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  background: #f9fafb;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
  outline: none;
  background: white;
}

.clear-search {
  position: absolute;
  right: 12px;
  color: #9ca3af;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-search:hover {
  color: #4b5563;
}

.btn-primary {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: #388E3C;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.btn-outline {
  background-color: transparent;
  color: #4CAF50;
  border: 1px solid #4CAF50;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-outline:hover {
  background-color: rgba(76, 175, 80, 0.1);
}

.btn-danger {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
}

.btn-retry {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-top: 16px;
}

.btn-retry:hover {
  background-color: #2563eb;
}

.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 8px;
  z-index: 1000;
  color: white;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: slide-in 0.5s ease forwards;
}

@keyframes slide-in {
  0% { transform: translateX(100%); opacity: 0; }
  100% { transform: translateX(0); opacity: 1; }
}

.notification.success {
  background-color: #4CAF50;
}

.notification.error {
  background-color: #f44336;
}

.notification.info {
  background-color: #2196F3;
}

.notification.warning {
  background-color: #ff9800;
}

.close-notification {
  background: none;
  border: none;
  color: white;
  opacity: 0.7;
  cursor: pointer;
  transition: opacity 0.3s ease;
  padding: 0;
  margin-left: 8px;
}

.close-notification:hover {
  opacity: 1;
}

.quick-filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
  background: white;
  padding: 10px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

.filter-btn {
  padding: 6px 16px;
  border: 1px solid #e5e7eb;
  background: transparent;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.filter-btn:hover {
  background: #f3f4f6;
}

.filter-btn.active {
  background: #4CAF50;
  color: white;
  border-color: #4CAF50;
}

.suppliers-list {
  margin-top: 20px;
}

.suppliers-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.suppliers-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.suppliers-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
  position: relative;
  display: flex;
  align-items: center;
}

.supplier-avatar {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  margin-right: 12px;
  font-size: 16px;
  flex-shrink: 0;
}

.supplier-info {
  flex: 1;
  min-width: 0;
  padding-right: 60px;
}

.card-header h3 {
  margin: 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.supplier-type {
  display: inline-block;
  font-size: 0.8rem;
  color: #6b7280;
  margin-top: 2px;
}

.contact-name {
  font-size: 0.8rem;
  color: #4b5563;
  margin-top: 2px;
  font-style: italic;
}

.supplier-status {
  position: absolute;
  top: -6px;
  right: -6px;
  font-size: 12px;
  padding: 4px 8px;
  border-radius: 12px;
  font-weight: 500;
}

.supplier-status.active {
  background-color: #ecfdf5;
  color: #047857;
}

.supplier-status.inactive {
  background-color: #fef2f2;
  color: #b91c1c;
}

.supplier-actions {
  display: flex;
  gap: 8px;
  position: absolute;
  right: 16px;
  opacity: 0;
  transition: all 0.3s ease;
}

.suppliers-card:hover .supplier-actions {
  opacity: 1;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border: none;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  background: #e5e7eb;
  color: #1f2937;
  transform: scale(1.1);
}

.icon-btn.danger:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.card-body {
  padding: 16px;
}

.card-body p {
  margin: 8px 0;
  display: flex;
  align-items: center;
  gap: 8px;
  color: #4b5563;
  font-size: 0.9rem;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-body p i {
  color: #9ca3af;
  width: 16px;
}

.card-footer {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  border-top: 1px solid #f3f4f6;
  background: #f9fafb;
}

.loading-container, .error-state, .empty-state, .no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  text-align: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-top: 20px;
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #4CAF50;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

.error-state i, .empty-state i, .no-results i {
  color: #9ca3af;
  margin-bottom: 16px;
}

.error-state p {
  color: #b91c1c;
  font-weight: 500;
}

.empty-state p, .no-results p {
  color: #4b5563;
  font-weight: 500;
  margin-bottom: 16px;
}

.no-results p {
  color: #1f2937;
  font-weight: bold;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Animations de liste */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .actions {
    width: 100%;
    flex-direction: column;
  }
  
  .search-input {
    width: 100%;
  }
  
  .suppliers-grid {
    grid-template-columns: 1fr;
  }
  
  .card-footer {
    flex-direction: column;
  }
}

/* Styles de la table d'inventaire */
.inventory-list {
  margin-top: 16px;
  overflow-x: auto;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
}

.inventory-table th, 
.inventory-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.inventory-table th {
  background-color: #f9fafb;
  font-weight: 600;
  color: #374151;
}

.inventory-table tbody tr:hover {
  background-color: #f3f4f6;
}

.inventory-table tfoot {
  background-color: #f9fafb;
  font-weight: 500;
}

.inventory-table tfoot td {
  border-top: 2px solid #e5e7eb;
}

.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #4b5563;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.2);
  outline: none;
}

.form-group textarea {
  min-height: 80px;
  resize: vertical;
}

/* Nouveaux styles pour la mise en page en colonnes */
.form-row {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.form-group.half {
  flex: 1;
  margin-bottom: 0;
}

/* Styles pour les boutons radio et le toggle de statut */
.status-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 6px;
  overflow: hidden;
  width: fit-content;
}

.status-toggle input[type="radio"] {
  display: none;
}

.status-toggle label {
  padding: 8px 16px;
  margin: 0;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: normal;
}

.status-toggle label.active {
  background: #4CAF50;
  color: white;
  font-weight: 500;
}

/* Styles pour l'espacement du formulaire */
.modal-body form {
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 8px;
}

/* Personnalisation des select */
select {
  appearance: none;
  background-image: url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%234b5563' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3e%3cpolyline points='6 9 12 15 18 9'%3e%3c/polyline%3e%3c/svg%3e");
  background-repeat: no-repeat;
  background-position: right 12px center;
  background-size: 16px;
  padding-right: 40px;
}

.website-link {
  color: #4CAF50;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
}

.website-link:hover {
  text-decoration: underline;
  color: #388E3C;
}
</style> 