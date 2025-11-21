<script setup>
import { ref, watch, onMounted, onBeforeUnmount, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePageLifecycle } from '@/mixins/page-lifecycle';
import apiService from '@/services/api';
import PagePagination from '@/components/Pagination.vue';

// Utilisation du mixin de cycle de vie de page
const pageLifecycle = usePageLifecycle();
const { pageInitialized } = pageLifecycle;
const router = useRouter();

// Variables réactives pour la page du menu
const menuItems = ref([]);
const filteredMenuItems = ref([]);
const categories = ref([]);
const searchQuery = ref('');
const selectedCategory = ref('all');
const isLoading = ref(false);
const hasError = ref(false);
const errorMessage = ref('');
const cartItems = ref([]);
const showCart = ref(false);
const selectedItem = ref(null);
const showItemDetails = ref(false);
const priceRange = ref([0, 100]);

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(8);

// Variable réactive pour le tri
const sortBy = ref('name');

// Calculer les éléments à afficher sur la page actuelle
const paginatedItems = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  const endIndex = startIndex + itemsPerPage.value;
  return filteredMenuItems.value.slice(startIndex, endIndex);
});

// Initialisation des données de la page
const initializePageData = async () => {
  console.log('Initialisation des données de la page menu');
  isLoading.value = true;
  hasError.value = false;
  errorMessage.value = '';
  
  try {
    // Appels API réels pour charger les items du menu et les catégories
    const menuResponse = await apiService.menuItems.getAll();
    const categoriesResponse = await apiService.categories.getAll();
    
    menuItems.value = menuResponse.data;
    categories.value = categoriesResponse.data;
    applyFilters();
    sortMenuItems();
    isLoading.value = false;
    pageInitialized.value = true;
  } catch (err) {
    console.error('Erreur lors du chargement du menu:', err);
    hasError.value = true;
    errorMessage.value = 'Impossible de charger les éléments du menu. Veuillez réessayer plus tard.';
    isLoading.value = false;
  }
};

// Appliquer les filtres aux éléments du menu
const applyFilters = () => {
  if (!menuItems.value) return;
  
  const query = searchQuery.value.toLowerCase().trim();
  filteredMenuItems.value = menuItems.value.filter(item => {
    const matchesQuery = item.name.toLowerCase().includes(query) || 
                        (item.description && item.description.toLowerCase().includes(query));
    const matchesCategory = selectedCategory.value === 'all' || 
                          item.category === selectedCategory.value;
    const matchesPrice = item.price >= priceRange.value[0] && 
                        item.price <= priceRange.value[1];
    return matchesQuery && matchesCategory && matchesPrice;
  });
  
  // Réinitialiser la page courante après les filtres
  currentPage.value = 1;
};

// Réinitialisation des données de la page
const resetPageData = () => {
  menuItems.value = [];
  filteredMenuItems.value = [];
  categories.value = [];
  searchQuery.value = '';
  selectedCategory.value = 'all';
  priceRange.value = [0, 100];
  isLoading.value = false;
  hasError.value = false;
  errorMessage.value = '';
  pageInitialized.value = false;
  currentPage.value = 1;
};

// Cycle de vie du composant
onMounted(() => {
  if (!pageInitialized.value) {
    initializePageData();
  }
  
  // Récupérer le panier depuis le localStorage
  const savedCart = localStorage.getItem('cart');
  if (savedCart) {
    cartItems.value = JSON.parse(savedCart);
  }
});

onBeforeUnmount(() => {
  resetPageData();
  
  // Sauvegarder le panier dans le localStorage
  localStorage.setItem('cart', JSON.stringify(cartItems.value));
});

// Surveiller les changements de route
const route = useRoute();
watch(() => route.fullPath, () => {
  resetPageData();
  initializePageData();
});

// Surveillance des filtres
watch([searchQuery, selectedCategory, priceRange], () => {
  applyFilters();
});

// Méthode pour trier les éléments
const sortMenuItems = () => {
  filteredMenuItems.value.sort((a, b) => {
    if (sortBy.value === 'price-asc') {
      return a.price - b.price;
    } else if (sortBy.value === 'price-desc') {
      return b.price - a.price;
    } else if (sortBy.value === 'name') {
      return a.name.localeCompare(b.name);
    } else if (sortBy.value === 'popularity') {
      return b.popularity - a.popularity;
    }
    return 0;
  });
};

// Surveiller le changement de tri
watch(sortBy, () => {
  sortMenuItems();
});

// Méthode pour formater le prix
const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
};

// Méthode pour ajouter un article au panier
const addToCart = (item) => {
  const existingItem = cartItems.value.find(cartItem => cartItem.id === item.id);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cartItems.value.push({
      ...item,
      quantity: 1
    });
  }
  
  // Notification d'ajout
  alert(`${item.name} ajouté au panier`);
  
  // Sauvegarder dans localStorage
  localStorage.setItem('cart', JSON.stringify(cartItems.value));
};

// Méthode pour retirer un article du panier
const removeFromCart = (itemId) => {
  cartItems.value = cartItems.value.filter(item => item.id !== itemId);
  localStorage.setItem('cart', JSON.stringify(cartItems.value));
};

// Méthode pour afficher les détails d'un article
const showDetails = (item) => {
  selectedItem.value = item;
  showItemDetails.value = true;
};

// Méthode pour fermer la modal des détails
const closeDetails = () => {
  showItemDetails.value = false;
  selectedItem.value = null;
};

// Méthode pour mettre à jour la quantité dans le panier
const updateQuantity = (item, increment) => {
  const cartItem = cartItems.value.find(i => i.id === item.id);
  if (cartItem) {
    cartItem.quantity += increment;
    if (cartItem.quantity <= 0) {
      removeFromCart(item.id);
    } else {
      localStorage.setItem('cart', JSON.stringify(cartItems.value));
    }
  }
};

// Méthode pour naviguer vers la page de commande
const proceedToCheckout = () => {
  localStorage.setItem('cart', JSON.stringify(cartItems.value));
  router.push('/orders/new');
};

// Méthode pour changer de page
const handlePageChange = (page) => {
  currentPage.value = page;
};

// Calculer le total du panier
const cartTotal = computed(() => {
  return cartItems.value.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
});

// Ajouter après la déclaration des variables réactives
const detailQuantity = ref(1);

// Méthode pour mettre à jour la quantité dans la vue détaillée
const updateDetailQuantity = (increment) => {
  const newQuantity = detailQuantity.value + increment;
  if (newQuantity >= 1) {
    detailQuantity.value = newQuantity;
  }
};

// Méthode pour ajouter un article au panier avec une quantité spécifique
const addToCartWithQuantity = (item, quantity) => {
  const existingItem = cartItems.value.find(cartItem => cartItem.id === item.id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cartItems.value.push({
      ...item,
      quantity: quantity
    });
  }
  
  // Notification d'ajout
  alert(`${quantity} x ${item.name} ajouté au panier`);
  
  // Réinitialiser la quantité dans le détail
  detailQuantity.value = 1;
  
  // Fermer le modal
  closeDetails();
  
  // Sauvegarder dans localStorage
  localStorage.setItem('cart', JSON.stringify(cartItems.value));
};

// Méthode pour vider le panier
const clearCart = () => {
  if (confirm('Êtes-vous sûr de vouloir vider votre panier ?')) {
    cartItems.value = [];
    localStorage.setItem('cart', JSON.stringify(cartItems.value));
  }
};

// Ajouter dans la partie resetFilters ou la créer si elle n'existe pas
const resetFilters = () => {
  searchQuery.value = '';
  selectedCategory.value = 'all';
  priceRange.value = [0, 100];
  sortBy.value = 'name';
  applyFilters();
};
</script>

<template>
  <div class="menu-page">
    <!-- En-tête amélioré avec effet de parallaxe -->
    <header class="menu-header">
      <div class="header-background"></div>
      <div class="header-content">
        <h1><span class="highlight">Notre Menu</span></h1>
        <p class="header-subtitle">Découvrez nos délicieuses options culinaires</p>
        
        <div class="actions">
          <div class="search-bar">
            <i class="fas fa-search search-icon"></i>
            <input type="text" v-model="searchQuery" placeholder="Rechercher..." />
          </div>
          <button class="cart-button" @click="showCart = !showCart">
            <i class="fas fa-shopping-cart"></i>
            <span class="cart-count" v-if="cartItems.length">{{ cartItems.length }}</span>
          </button>
        </div>
      </div>
    </header>
    
    <div class="filter-section">
      <div class="categories">
        <button 
          class="category-all"
          @click="selectedCategory = 'all'" 
          :class="{ active: selectedCategory === 'all' }"
        >
          <i class="fas fa-utensils"></i> Tous
        </button>
        <button 
          v-for="category in categories" 
          :key="category.id" 
          @click="selectedCategory = category.name"
          :class="{ active: selectedCategory === category.name }"
        >
          {{ category.name }}
        </button>
      </div>
      
      <div class="sort-filters">
        <div class="sort-options">
          <label for="sort"><i class="fas fa-sort"></i> Trier par :</label>
          <select id="sort" v-model="sortBy">
            <option value="name">Nom (A-Z)</option>
            <option value="price-asc">Prix (croissant)</option>
            <option value="price-desc">Prix (décroissant)</option>
            <option value="popularity">Popularité</option>
          </select>
        </div>
        
        <div class="price-filter">
          <label><i class="fas fa-euro-sign"></i> Prix :</label>
          <div class="price-slider">
            <span class="price-display">{{ formatCurrency(priceRange[0]) }}</span>
            <input 
              type="range" 
              v-model="priceRange[0]" 
              min="0" 
              max="100" 
              step="5"
              class="range-slider"
            />
            <input 
              type="range" 
              v-model="priceRange[1]" 
              min="0" 
              max="100" 
              step="5"
              class="range-slider"
            />
            <span class="price-display">{{ formatCurrency(priceRange[1]) }}</span>
          </div>
        </div>
      </div>
    </div>
    
    <div class="menu-content">
      <div v-if="isLoading" class="loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>Chargement...</p>
      </div>
      <div v-else-if="hasError" class="error">
        <i class="fas fa-exclamation-triangle"></i>
        <p>{{ errorMessage }}</p>
      </div>
      <div v-else>
        <div v-if="filteredMenuItems.length === 0" class="no-results">
          <div class="no-results-content">
            <i class="fas fa-search fa-3x"></i>
            <h3>Aucun résultat trouvé</h3>
            <p>Essayez d'autres termes de recherche ou de modifier vos filtres.</p>
            <button class="reset-filters-btn" @click="resetFilters">
              <i class="fas fa-undo"></i> Réinitialiser les filtres
            </button>
          </div>
        </div>
        
        <div v-else>
          <!-- Afficher le nombre de résultats -->
          <div class="results-count">
            <p><i class="fas fa-clipboard-list"></i> {{ filteredMenuItems.length }} articles trouvés</p>
          </div>
          
          <div class="menu-items">
            <div v-for="item in paginatedItems" :key="item.id" class="menu-item">
              <div class="item-badge" v-if="item.isNew">Nouveau</div>
              <div class="item-badge special" v-if="item.isSpecial">Spécial</div>
              
              <div class="item-image">
                <img :src="item.image || 'https://via.placeholder.com/300x200?text=Délicieux+Plat'" :alt="item.name" />
                <div class="item-quick-actions">
                  <button class="quick-action-btn" @click="addToCart(item)" title="Ajouter au panier">
                    <i class="fas fa-cart-plus"></i>
                  </button>
                  <button class="quick-action-btn" @click="showDetails(item)" title="Voir les détails">
                    <i class="fas fa-eye"></i>
                  </button>
                </div>
              </div>
              
              <div class="item-content">
                <div class="item-category" v-if="item.category">{{ item.category }}</div>
                <h2 class="item-name">{{ item.name }}</h2>
                <div class="item-rating" v-if="item.rating">
                  <i class="fas fa-star"></i>
                  <span>{{ item.rating }}</span>
                  <span class="reviews-count" v-if="item.reviewCount">({{ item.reviewCount }})</span>
                </div>
                <p class="item-description">{{ item.description }}</p>
                <div class="item-footer">
                  <p class="item-price">{{ formatCurrency(item.price) }}</p>
                  <button class="add-to-cart-btn" @click="addToCart(item)">
                    <i class="fas fa-plus"></i> Ajouter
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <div class="pagination-container">
            <PagePagination 
              :total-items="filteredMenuItems.length"
              :items-per-page="itemsPerPage"
              :current-page="currentPage"
              @page-changed="handlePageChange"
            />
          </div>
        </div>
      </div>
    </div>
    
    <!-- Cart Sidebar -->
    <div class="cart-sidebar" :class="{ 'active': showCart }">
      <div class="cart-header">
        <h2><i class="fas fa-shopping-cart"></i> Votre Panier</h2>
        <button class="close-button" @click="showCart = false">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="cart-items">
        <div v-if="cartItems.length === 0" class="empty-cart">
          <img src="https://cdn-icons-png.flaticon.com/512/4555/4555971.png" alt="Panier vide" class="empty-cart-img">
          <h3>Votre panier est vide</h3>
          <p>Ajoutez des articles à votre panier pour continuer.</p>
        </div>
        
        <div v-else>
          <div v-for="item in cartItems" :key="item.id" class="cart-item">
            <div class="cart-item-image">
              <img :src="item.image || 'https://via.placeholder.com/80x80?text=Menu'" :alt="item.name">
            </div>
            
            <div class="cart-item-details">
              <h3>{{ item.name }}</h3>
              <p class="cart-item-price">{{ formatCurrency(item.price) }}</p>
            </div>
            
            <div class="cart-item-controls">
              <button class="quantity-btn" @click="updateQuantity(item, -1)">
                <i class="fas fa-minus"></i>
              </button>
              <span class="quantity">{{ item.quantity }}</span>
              <button class="quantity-btn" @click="updateQuantity(item, 1)">
                <i class="fas fa-plus"></i>
              </button>
              <button class="remove-button" @click="removeFromCart(item.id)">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
          
          <div class="cart-summary">
            <div class="cart-subtotal">
              <span>Sous-total</span>
              <span>{{ formatCurrency(cartTotal) }}</span>
            </div>
            <div class="cart-tax">
              <span>TVA (20%)</span>
              <span>{{ formatCurrency(cartTotal * 0.2) }}</span>
            </div>
            <div class="cart-total-amount">
              <span>Total</span>
              <span>{{ formatCurrency(cartTotal * 1.2) }}</span>
            </div>
          </div>
          
          <div class="cart-actions">
            <button class="checkout-button" @click="proceedToCheckout">
              <i class="fas fa-check-circle"></i> Commander
            </button>
            <button class="clear-cart-button" @click="clearCart">
              <i class="fas fa-trash"></i> Vider le panier
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Item Details Modal -->
    <div class="modal-overlay" v-if="showItemDetails" @click="closeDetails">
      <div class="modal-content" @click.stop>
        <button class="close-modal" @click="closeDetails">
          <i class="fas fa-times"></i>
        </button>
        
        <div v-if="selectedItem" class="item-details">
          <div class="item-details-gallery">
            <div class="item-badge" v-if="selectedItem.isNew">Nouveau</div>
            <div class="item-badge special" v-if="selectedItem.isSpecial">Spécial</div>
            <img :src="selectedItem.image || 'https://via.placeholder.com/600x400?text=Délicieux+Plat'" :alt="selectedItem.name" class="item-details-image" />
          </div>
          
          <div class="item-details-content">
            <div class="item-details-header">
              <div>
                <div class="item-category" v-if="selectedItem.category">{{ selectedItem.category }}</div>
                <h2 class="item-details-title">{{ selectedItem.name }}</h2>
              </div>
              <div class="item-details-price">{{ formatCurrency(selectedItem.price) }}</div>
            </div>
            
            <div class="item-details-rating" v-if="selectedItem.rating">
              <div class="stars">
                <i class="fas fa-star" v-for="i in Math.floor(selectedItem.rating)" :key="i"></i>
                <i class="fas fa-star-half-alt" v-if="selectedItem.rating % 1 >= 0.5"></i>
              </div>
              <span>{{ selectedItem.rating }}</span>
              <span class="reviews-count" v-if="selectedItem.reviewCount">({{ selectedItem.reviewCount }} avis)</span>
            </div>
            
            <div class="item-details-description">
              <h3>Description</h3>
              <p>{{ selectedItem.description }}</p>
            </div>
            
            <div class="item-details-ingredients" v-if="selectedItem.ingredients && selectedItem.ingredients.length">
              <h3>Ingrédients</h3>
              <div class="ingredients-list">
                <span v-for="(ingredient, index) in selectedItem.ingredients" :key="index" class="ingredient-tag">
                  {{ ingredient }}
                </span>
              </div>
            </div>
            
            <div class="item-details-specifications" v-if="selectedItem.specifications">
              <h3>Spécifications</h3>
              <div class="specifications-grid">
                <div v-for="(value, key) in selectedItem.specifications" :key="key" class="specification-item">
                  <span class="specification-label">{{ key }}</span>
                  <span class="specification-value">{{ value }}</span>
                </div>
              </div>
            </div>
            
            <div class="item-details-quantity">
              <h3>Quantité</h3>
              <div class="quantity-selector">
                <button @click="updateDetailQuantity(-1)">
                  <i class="fas fa-minus"></i>
                </button>
                <span>{{ detailQuantity }}</span>
                <button @click="updateDetailQuantity(1)">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
            </div>
            
            <div class="item-details-actions">
              <button class="add-to-cart-large" @click="addToCartWithQuantity(selectedItem, detailQuantity)">
                <i class="fas fa-cart-plus"></i> Ajouter au panier
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.menu-page {
  padding: 0;
  max-width: 1400px;
  margin: 0 auto;
  position: relative;
  background-color: #f9f9f9;
  color: #333;
  font-family: 'Poppins', sans-serif;
}

.menu-header {
  position: relative;
  height: 280px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 40px;
  overflow: hidden;
  border-radius: 0 0 30px 30px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
}

.header-background {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.6)), url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8cmVzdGF1cmFudHxlbnwwfHwwfHw%3D&w=1000&q=80');
  background-size: cover;
  background-position: center;
  z-index: 0;
  animation: subtle-zoom 20s infinite alternate;
  filter: saturate(1.2);
}

@keyframes subtle-zoom {
  0% { transform: scale(1); }
  100% { transform: scale(1.1); }
}

.header-content {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 0 40px;
  text-align: center;
  color: white;
}

.header-content h1 {
  font-size: 3.5rem;
  font-weight: 800;
  margin: 0 0 15px;
  text-shadow: 2px 2px 10px rgba(0, 0, 0, 0.5);
  letter-spacing: -0.5px;
}

.highlight {
  position: relative;
  display: inline-block;
}

.highlight::after {
  content: '';
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 100%;
  height: 4px;
  background: linear-gradient(90deg, #ff9500, #ff4d6d);
  border-radius: 2px;
}

.header-subtitle {
  font-size: 1.2rem;
  margin-bottom: 25px;
  text-shadow: 1px 1px 5px rgba(0, 0, 0, 0.5);
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
}

.actions {
  display: flex;
  gap: 15px;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
}

.search-bar {
  position: relative;
}

.search-icon {
  position: absolute;
  left: 15px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.search-bar input {
  padding: 14px 14px 14px 45px;
  border-radius: 30px;
  border: none;
  width: 300px;
  transition: all 0.3s ease;
  font-size: 1rem;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.search-bar input:focus {
  width: 350px;
  outline: none;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
}

.cart-button {
  position: relative;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  border: none;
  border-radius: 50%;
  width: 50px;
  height: 50px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.3);
}

.cart-button:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(255, 77, 109, 0.4);
}

.cart-count {
  position: absolute;
  top: -8px;
  right: -8px;
  background: #2c3e50;
  color: white;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid white;
  font-weight: bold;
}

.filter-section {
  background-color: white;
  margin: 0 40px 30px;
  padding: 25px;
  border-radius: 15px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.05);
}

.categories {
  display: flex;
  gap: 12px;
  margin-bottom: 25px;
  flex-wrap: wrap;
  padding-bottom: 15px;
  border-bottom: 1px solid #f0f0f0;
}

.categories button {
  padding: 10px 20px;
  border: none;
  border-radius: 30px;
  background-color: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  color: #555;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.categories button:hover {
  background-color: #eee;
  transform: translateY(-2px);
}

.categories button.active {
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.3);
}

.category-all {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sort-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 30px;
  align-items: center;
}

.sort-options {
  display: flex;
  align-items: center;
}

.sort-options label {
  margin-right: 10px;
  font-weight: 600;
  color: #555;
  display: flex;
  align-items: center;
  gap: 5px;
}

.sort-options select {
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid #eee;
  background-color: white;
  cursor: pointer;
  font-size: 0.9rem;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.sort-options select:focus {
  outline: none;
  border-color: #ff9500;
  box-shadow: 0 5px 15px rgba(255, 149, 0, 0.1);
}

.price-filter {
  display: flex;
  align-items: center;
  gap: 15px;
}

.price-filter label {
  font-weight: 600;
  color: #555;
  display: flex;
  align-items: center;
  gap: 5px;
}

.price-slider {
  display: flex;
  align-items: center;
  gap: 10px;
}

.price-display {
  font-weight: 500;
  color: #ff4d6d;
  min-width: 70px;
}

.range-slider {
  -webkit-appearance: none;
  height: 5px;
  border-radius: 5px;
  background: #f0f0f0;
  outline: none;
  width: 150px;
}

.range-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  appearance: none;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.menu-content {
  padding: 0 40px 50px;
}

.menu-items {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
}

.menu-item {
  position: relative;
  border-radius: 15px;
  overflow: hidden;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  transition: all 0.4s ease;
  background: white;
  display: flex;
  flex-direction: column;
  height: 100%;
  transform: translateY(0);
}

.menu-item:hover {
  transform: translateY(-12px);
  box-shadow: 0 20px 35px rgba(0, 0, 0, 0.12);
}

.item-badge {
  position: absolute;
  top: 15px;
  left: 15px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  padding: 6px 12px;
  font-size: 0.75rem;
  border-radius: 30px;
  z-index: 2;
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(255, 77, 109, 0.3);
}

.item-badge.special {
  background: linear-gradient(135deg, #3498db, #2c3e50);
  left: auto;
  right: 15px;
  box-shadow: 0 4px 12px rgba(52, 152, 219, 0.3);
}

.item-image {
  position: relative;
  height: 200px;
  overflow: hidden;
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.menu-item:hover .item-image img {
  transform: scale(1.08);
}

.item-quick-actions {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  transform: translateY(-50%);
  display: flex;
  justify-content: center;
  gap: 15px;
  opacity: 0;
  transition: all 0.4s ease;
}

.menu-item:hover .item-quick-actions {
  opacity: 1;
}

.quick-action-btn {
  width: 45px;
  height: 45px;
  border-radius: 50%;
  background: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  color: #555;
  cursor: pointer;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.quick-action-btn:hover {
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  transform: scale(1.1);
}

.item-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
}

.item-category {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: #6c757d;
  letter-spacing: 1px;
  margin-bottom: 8px;
}

.item-name {
  margin: 0 0 10px;
  font-size: 1.3rem;
  color: #2c3e50;
  font-weight: 700;
  line-height: 1.3;
}

.item-rating {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 12px;
  color: #555;
}

.item-rating i {
  color: #ffc107;
}

.reviews-count {
  font-size: 0.85rem;
  color: #6c757d;
}

.item-description {
  color: #6c757d;
  margin-bottom: 15px;
  font-size: 0.9rem;
  line-height: 1.5;
  flex-grow: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: auto;
}

.item-price {
  font-weight: 700;
  color: #2c3e50;
  font-size: 1.2rem;
  margin: 0;
}

.add-to-cart-btn {
  padding: 8px 15px;
  border: none;
  border-radius: 30px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  font-weight: 600;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 12px rgba(255, 77, 109, 0.2);
}

.add-to-cart-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(255, 77, 109, 0.3);
}

.loading, .error {
  text-align: center;
  padding: 40px;
  color: #666;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.loading i, .error i {
  font-size: 2rem;
  margin-bottom: 10px;
}

.error i {
  color: #ff4757;
}

.no-results {
  min-height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6c757d;
}

.no-results-content {
  text-align: center;
  padding: 40px;
  max-width: 500px;
  background: white;
  border-radius: 15px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.05);
}

.no-results-content i {
  color: #dee2e6;
  margin-bottom: 20px;
}

.no-results-content h3 {
  font-size: 1.5rem;
  margin-bottom: 10px;
  color: #2c3e50;
}

.reset-filters-btn {
  margin-top: 20px;
  padding: 10px 20px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  border: none;
  border-radius: 30px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.reset-filters-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(255, 77, 109, 0.3);
}

.results-count {
  margin-bottom: 20px;
  color: #6c757d;
}

.results-count p {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
}

.pagination-container {
  margin-top: 30px;
  display: flex;
  justify-content: center;
}

/* Cart Sidebar */
.cart-sidebar {
  position: fixed;
  top: 0;
  right: -400px;
  width: 380px;
  height: 100%;
  background: white;
  box-shadow: -5px 0 25px rgba(0, 0, 0, 0.1);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  z-index: 1000;
  overflow-y: auto;
}

.cart-sidebar.active {
  right: 0;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #f0f0f0;
  position: sticky;
  top: 0;
  background: white;
  z-index: 1;
}

.cart-header h2 {
  margin: 0;
  font-size: 1.4rem;
  color: #2c3e50;
  display: flex;
  align-items: center;
  gap: 10px;
}

.cart-header h2 i {
  color: #ff4d6d;
}

.close-button {
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #6c757d;
  cursor: pointer;
  width: 35px;
  height: 35px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.close-button:hover {
  background-color: #f8f9fa;
  color: #ff4d6d;
}

.cart-items {
  padding: 20px;
}

.empty-cart {
  text-align: center;
  padding: 30px 0;
  color: #6c757d;
}

.empty-cart-img {
  width: 120px;
  height: 120px;
  margin-bottom: 20px;
  opacity: 0.6;
}

.empty-cart h3 {
  margin-bottom: 10px;
  color: #2c3e50;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  position: relative;
}

.cart-item-image {
  width: 70px;
  height: 70px;
  border-radius: 10px;
  overflow: hidden;
  margin-right: 15px;
  flex-shrink: 0;
}

.cart-item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.cart-item-details {
  flex-grow: 1;
}

.cart-item-details h3 {
  margin: 0 0 5px;
  font-size: 1rem;
}

.cart-item-price {
  color: #ff4d6d;
  font-weight: 600;
  margin: 0;
  font-size: 0.9rem;
}

.cart-item-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: 10px;
}

.quantity-btn {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #6c757d;
}

.quantity-btn:hover {
  background: #f8f9fa;
  color: #ff4d6d;
}

.quantity {
  font-size: 0.9rem;
  width: 30px;
  text-align: center;
  font-weight: 600;
  color: #2c3e50;
}

.remove-button {
  background: none;
  border: none;
  color: #6c757d;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 5px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.remove-button:hover {
  color: #ff4d6d;
  background: rgba(255, 77, 109, 0.1);
}

.cart-summary {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px dashed #f0f0f0;
}

.cart-subtotal,
.cart-tax,
.cart-total-amount {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  color: #6c757d;
  font-size: 0.95rem;
}

.cart-total-amount {
  font-weight: 700;
  color: #2c3e50;
  font-size: 1.2rem;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #f0f0f0;
}

.cart-actions {
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.checkout-button {
  display: block;
  width: 100%;
  padding: 15px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  border: none;
  border-radius: 10px;
  font-weight: 600;
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.2);
}

.checkout-button:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 20px rgba(255, 77, 109, 0.3);
}

.clear-cart-button {
  background: none;
  border: 1px solid #f0f0f0;
  padding: 12px;
  border-radius: 10px;
  color: #6c757d;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
}

.clear-cart-button:hover {
  background: #f8f9fa;
  color: #ff4d6d;
  border-color: #ff4d6d;
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1001;
  backdrop-filter: blur(5px);
  padding: 20px;
}

.modal-content {
  background: white;
  border-radius: 20px;
  width: 90%;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
  position: relative;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  animation: modalFadeIn 0.4s ease-out;
}

@keyframes modalFadeIn {
  from { opacity: 0; transform: scale(0.9); }
  to { opacity: 1; transform: scale(1); }
}

.close-modal {
  position: absolute;
  top: 20px;
  right: 20px;
  background: white;
  border: none;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  cursor: pointer;
  z-index: 1;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  color: #6c757d;
  transition: all 0.3s ease;
}

.close-modal:hover {
  background: #ff4d6d;
  color: white;
  transform: rotate(90deg);
}

.item-details {
  display: flex;
  flex-wrap: wrap;
}

.item-details-gallery {
  flex: 5;
  min-width: 300px;
  position: relative;
}

.item-details-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.item-details-content {
  flex: 7;
  padding: 40px;
  min-width: 300px;
}

.item-details-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.item-details-title {
  margin: 0 0 10px;
  font-size: 2rem;
  color: #2c3e50;
  font-weight: 700;
  line-height: 1.2;
}

.item-details-price {
  font-size: 1.8rem;
  font-weight: 700;
  color: #ff4d6d;
  background: -webkit-linear-gradient(135deg, #ff9500, #ff4d6d);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.item-details-rating {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 25px;
}

.stars {
  display: flex;
  color: #ffc107;
}

.item-details-description,
.item-details-ingredients,
.item-details-specifications,
.item-details-quantity {
  margin-bottom: 25px;
}

.item-details-description h3,
.item-details-ingredients h3,
.item-details-specifications h3,
.item-details-quantity h3 {
  font-size: 1.2rem;
  color: #2c3e50;
  margin-bottom: 12px;
  position: relative;
  padding-left: 15px;
}

.item-details-description h3::before,
.item-details-ingredients h3::before,
.item-details-specifications h3::before,
.item-details-quantity h3::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  border-radius: 2px;
}

.item-details-description p {
  line-height: 1.7;
  color: #6c757d;
}

.ingredients-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.ingredient-tag {
  background: #f8f9fa;
  padding: 6px 12px;
  border-radius: 30px;
  font-size: 0.85rem;
  color: #6c757d;
  border: 1px solid #f0f0f0;
}

.specifications-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 15px;
}

.specification-item {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
}

.specification-label {
  font-size: 0.75rem;
  color: #6c757d;
  margin-bottom: 5px;
  text-transform: uppercase;
}

.specification-value {
  font-weight: 600;
  color: #2c3e50;
}

.quantity-selector {
  display: flex;
  align-items: center;
  gap: 15px;
  background: #f8f9fa;
  width: fit-content;
  padding: 8px 15px;
  border-radius: 10px;
}

.quantity-selector button {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  background: white;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #6c757d;
}

.quantity-selector button:hover {
  background: #ff4d6d;
  color: white;
  border-color: #ff4d6d;
}

.quantity-selector span {
  font-size: 1.2rem;
  font-weight: 700;
  color: #2c3e50;
  min-width: 30px;
  text-align: center;
}

.item-details-actions {
  margin-top: 35px;
}

.add-to-cart-large {
  padding: 15px 30px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #ff9500, #ff4d6d);
  color: white;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(255, 77, 109, 0.2);
}

.add-to-cart-large:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 25px rgba(255, 77, 109, 0.3);
}

@media (max-width: 768px) {
  .modal-content {
    width: 95%;
    max-height: 85vh;
  }
  
  .item-details {
    flex-direction: column;
  }
  
  .item-details-content {
    padding: 25px;
  }
  
  .item-details-header {
    flex-direction: column;
  }
  
  .item-details-price {
    margin-top: 10px;
  }
  
  .specifications-grid {
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  }
  
  .cart-sidebar {
    width: 90%;
    right: -90%;
  }
}
</style> 