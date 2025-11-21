<template>
  <div class="products-page">
    <h1 class="page-title">Nos Produits</h1>

    <!-- Section de recherche et filtres -->
    <div class="action-bar">
      <div class="search-filter">
        <div class="search-box">
          <input 
            type="text" 
            v-model="searchQuery" 
            placeholder="Rechercher un produit..." 
            class="search-input"
          />
          <i class="fas fa-search search-icon"></i>
        </div>
        <select v-model="categoryFilter" class="filter-select">
          <option value="">Toutes les catégories</option>
          <option v-for="category in categories" :key="category" :value="category">
            {{ category }}
          </option>
        </select>
      </div>
    </div>

    <!-- Notification de succès -->
    <div v-if="notification.show" class="notification" :class="notification.type">
      {{ notification.message }}
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des produits...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="!loading && filteredProducts.length === 0" class="empty-state">
      <i class="fas fa-box-open empty-icon"></i>
      <h2>Aucun produit disponible</h2>
      <p>Veuillez réessayer avec d'autres critères de recherche.</p>
    </div>

    <!-- Products list -->
    <div v-else class="products-grid">
      <div 
        v-for="product in filteredProducts" 
        :key="product.id" 
        class="product-card"
        :class="{ 'unavailable': !product.is_available }"
      >
        <div class="product-image">
          <img :src="product.image_url || '/default-product.jpg'" :alt="product.name">
          <div v-if="!product.is_available" class="unavailable-badge">
            Non disponible
          </div>
        </div>
        <div class="product-content">
          <h3>{{ product.name }}</h3>
          <div class="product-category">{{ product.category }}</div>
          <p class="product-description">{{ product.description }}</p>
          <div class="product-price">{{ formatPrice(product.price) }}</div>
          
          <!-- Bouton Ajouter au panier -->
          <div class="product-actions">
            <div class="quantity-selector" v-if="product.is_available">
              <button 
                @click="updateQuantity(product, -1)" 
                :disabled="getProductQuantity(product) <= 1"
                class="quantity-btn"
              >
                -
              </button>
              <span class="quantity">{{ getProductQuantity(product) }}</span>
              <button 
                @click="updateQuantity(product, 1)" 
                class="quantity-btn"
              >
                +
              </button>
            </div>
            <button 
              @click="addToCart(product)" 
              :disabled="!product.is_available"
              class="add-to-cart-btn"
              :class="{ 'disabled': !product.is_available }"
            >
              <i class="fas fa-shopping-cart"></i>
              {{ product.is_available ? 'Ajouter au panier' : 'Non disponible' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import apiService from '@/services/api';
import productService from '@/services/product.service';
import cartService from '@/services/cart.service';

export default {
  name: 'ProductPage',
  setup() {
    const products = ref([]);
    const categories = ref([]);
    const loading = ref(false);
    const searchQuery = ref('');
    const categoryFilter = ref('');
    const cart = ref([]);
    const notification = ref({
      show: false,
      message: '',
      type: 'success',
      timeout: null
    });

    const filteredProducts = computed(() => {
      console.log('Filtrage des produits:', products.value);
      return products.value.filter(product => {
        const matchesSearch = !searchQuery.value || 
          product.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
          (product.description && product.description.toLowerCase().includes(searchQuery.value.toLowerCase()));
        
        const matchesCategory = !categoryFilter.value || product.category === categoryFilter.value;
        
        return matchesSearch && matchesCategory;
      });
    });

    const fetchProducts = async () => {
      try {
        loading.value = true;
        const response = await productService.getAll();
        if (response.data) {
          products.value = response.data.map(product => ({
            ...product,
            menu_section_id: parseInt(product.menu_section_id)
          }));
          categories.value = [...new Set(products.value.map(product => product.category))].filter(Boolean);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des produits:', error);
        showNotification('Erreur lors du chargement des produits', 'error');
        addMockData();
      } finally {
        loading.value = false;
      }
    };

    const addMockData = () => {
      products.value = [
        {
          id: 1,
          name: 'Pizza Margherita',
          description: 'Sauce tomate, mozzarella, basilic frais',
          price: 12.99,
          category: 'Pizzas',
          is_available: true,
          image_url: '/images/pizza-margherita.jpg',
          menu_section_id: 1
        },
        {
          id: 2,
          name: 'Burger Classic',
          description: 'Steak haché, cheddar, salade, tomate, oignon',
          price: 9.99,
          category: 'Burgers',
          is_available: true,
          image_url: '/images/burger-classic.jpg',
          menu_section_id: 2
        },
        {
          id: 3,
          name: 'Salade César',
          description: 'Laitue, poulet grillé, parmesan, croûtons',
          price: 8.99,
          category: 'Entrées',
          is_available: true,
          image_url: '/images/salade-cesar.jpg',
          menu_section_id: 3
        },
        {
          id: 4,
          name: 'Tiramisu',
          description: 'Mascarpone, café, cacao',
          price: 6.99,
          category: 'Desserts',
          is_available: true,
          image_url: '/images/tiramisu.jpg',
          menu_section_id: 4
        }
      ];
      categories.value = ['Pizzas', 'Burgers', 'Entrées', 'Desserts', 'Boissons'];
    };

    const showNotification = (message, type = 'success') => {
      if (notification.value.timeout) {
        clearTimeout(notification.value.timeout);
      }
      notification.value = {
        show: true,
        message,
        type,
        timeout: setTimeout(() => {
          notification.value.show = false;
        }, 3000)
      };
    };

    const formatPrice = (price) => {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    };

    const addToCart = (product) => {
      if (!product.is_available) return;
      
      const quantity = getProductQuantity(product);
      cart.value.push({ ...product, quantity });
      showNotification(`${product.name} ajouté au panier`, 'success');
    };

    const updateQuantity = (product, change) => {
      const currentQuantity = getProductQuantity(product);
      const newQuantity = Math.max(1, currentQuantity + change);
      
      const cartItem = cart.value.find(item => item.id === product.id);
      if (cartItem) {
        cartItem.quantity = newQuantity;
      }
    };

    const getProductQuantity = (product) => {
      const cartItem = cart.value.find(item => item.id === product.id);
      return cartItem ? cartItem.quantity : 1;
    };

    onMounted(() => {
      fetchProducts();
    });

    return {
      products,
      categories,
      loading,
      searchQuery,
      categoryFilter,
      notification,
      filteredProducts,
      formatPrice,
      addToCart,
      updateQuantity,
      getProductQuantity
    };
  }
};
</script>

<style scoped>
.products-page {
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
  flex-wrap: wrap;
  gap: 15px;
}

.search-filter {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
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
  min-width: 150px;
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

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.product-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform 0.2s, box-shadow 0.2s;
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.product-card.unavailable {
  opacity: 0.7;
  border: 1px solid #f44336;
}

.product-image {
  position: relative;
  height: 180px;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.unavailable-badge {
  position: absolute;
  top: 0;
  right: 0;
  background-color: #f44336;
  color: white;
  padding: 5px 10px;
  font-size: 12px;
  font-weight: bold;
}

.product-content {
  padding: 15px;
}

.product-content h3 {
  margin: 0 0 5px 0;
  font-size: 18px;
  color: #333;
}

.product-category {
  font-size: 14px;
  color: #666;
  margin-bottom: 10px;
  display: inline-block;
  background-color: #f8f9fa;
  padding: 3px 8px;
  border-radius: 10px;
}

.product-description {
  font-size: 14px;
  color: #666;
  margin-bottom: 15px;
  height: 60px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.product-price {
  font-size: 16px;
  font-weight: bold;
  color: #4CAF50;
  margin-bottom: 10px;
}

.product-actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 15px;
}

.quantity-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.quantity-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.2s;
}

.quantity-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
}

.quantity-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quantity {
  font-size: 16px;
  font-weight: bold;
  min-width: 30px;
  text-align: center;
}

.add-to-cart-btn {
  width: 100%;
  padding: 10px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-size: 14px;
  transition: all 0.2s;
}

.add-to-cart-btn:hover:not(.disabled) {
  background-color: #45a049;
}

.add-to-cart-btn.disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.add-to-cart-btn i {
  font-size: 16px;
}

@media (max-width: 768px) {
  .search-filter {
    flex-direction: column;
    width: 100%;
  }
  
  .search-input, .filter-select {
    width: 100%;
  }
  
  .action-bar {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>