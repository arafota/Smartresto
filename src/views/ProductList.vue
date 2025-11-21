<template>
  <div class="product-list">
    <div class="header-section">
      <h1>Liste des Produits</h1>
      <div class="actions">
        <button class="btn btn-primary" @click="navigateToAddProduct">
          <i class="fas fa-plus"></i> Ajouter un Produit
        </button>
      </div>
    </div>

    <div class="filters-section">
      <div class="search-box">
        <input 
          type="text" 
          v-model="filters.search" 
          placeholder="Rechercher un produit..." 
          @input="applyFilters"
        />
        <i class="fas fa-search"></i>
      </div>
      
      <div class="filter-group">
        <select v-model="filters.category" @change="applyFilters">
          <option value="">Toutes les catégories</option>
          <option v-for="category in categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>
        
        <select v-model="filters.availability" @change="applyFilters">
          <option value="">Toutes disponibilités</option>
          <option value="true">Disponible</option>
          <option value="false">Non disponible</option>
        </select>
        
        <select v-model="sortBy" @change="applyFilters">
          <option value="name_asc">Nom (A-Z)</option>
          <option value="name_desc">Nom (Z-A)</option>
          <option value="price_asc">Prix (croissant)</option>
          <option value="price_desc">Prix (décroissant)</option>
          <option value="stock_asc">Stock (croissant)</option>
          <option value="stock_desc">Stock (décroissant)</option>
        </select>
      </div>
    </div>

    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Chargement des produits...</p>
    </div>

    <div v-else-if="error" class="error-message">
      <i class="fas fa-exclamation-triangle"></i>
      <p>{{ error }}</p>
      <button @click="loadProducts" class="btn btn-secondary">Réessayer</button>
    </div>

    <div v-else-if="filteredProducts.length === 0" class="no-products">
      <i class="fas fa-box-open"></i>
      <p>Aucun produit trouvé</p>
    </div>

    <div v-else class="products-grid">
      <div v-for="product in paginatedProducts" :key="product.id" class="product-card">
        <div class="product-image">
          <img :src="product.imageUrl || '/images/product-placeholder.png'" :alt="product.name">
          <div v-if="!product.availability" class="unavailable-badge">Non disponible</div>
        </div>
        <div class="product-info">
          <h3>{{ product.name }}</h3>
          <p class="description">{{ truncateText(product.description, 50) }}</p>
          <div class="product-meta">
            <span class="category">{{ getCategoryName(product.categoryId) }}</span>
            <span class="price">{{ formatPrice(product.price) }}</span>
          </div>
          <div class="stock-info" :class="getStockClass(product)">
            <span v-if="product.stockQuantity > 0">En stock: {{ product.stockQuantity }}</span>
            <span v-else>Rupture de stock</span>
          </div>
        </div>
        <div class="product-actions">
          <button @click="editProduct(product.id)" class="btn btn-edit">
            <i class="fas fa-edit"></i>
          </button>
          <button @click="confirmDeleteProduct(product)" class="btn btn-delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <div v-if="filteredProducts.length > 0" class="pagination">
      <button 
        @click="currentPage--" 
        :disabled="currentPage === 1"
        class="btn-page"
      >
        <i class="fas fa-chevron-left"></i>
      </button>
      
      <span class="page-info">
        Page {{ currentPage }} sur {{ totalPages }}
      </span>
      
      <button 
        @click="currentPage++" 
        :disabled="currentPage === totalPages"
        class="btn-page"
      >
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>

    <!-- Modale de confirmation de suppression -->
    <div v-if="showDeleteModal" class="modal-backdrop">
      <div class="modal-content">
        <h3>Confirmer la suppression</h3>
        <p>Êtes-vous sûr de vouloir supprimer le produit "{{ productToDelete?.name }}" ?</p>
        <div class="modal-actions">
          <button @click="cancelDelete" class="btn btn-secondary">Annuler</button>
          <button @click="deleteProduct" class="btn btn-danger">Supprimer</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ProductService } from '@/services/ProductService'
import { CategoryService } from '@/services/CategoryService'

export default {
  name: 'ProductList',
  setup() {
    const router = useRouter()
    const productService = new ProductService()
    const categoryService = new CategoryService()

    const products = ref([])
    const categories = ref([])
    const loading = ref(true)
    const error = ref(null)
    const sortBy = ref('name_asc')
    const currentPage = ref(1)
    const itemsPerPage = 12
    const showDeleteModal = ref(false)
    const productToDelete = ref(null)

    const filters = reactive({
      search: '',
      category: '',
      availability: ''
    })

    // Chargement initial des données
    const loadProducts = async () => {
      loading.value = true
      error.value = null
      
      try {
        const response = await productService.getAllProducts()
        products.value = response.data
      } catch (err) {
        console.error('Erreur lors du chargement des produits:', err)
        error.value = 'Impossible de charger la liste des produits. Veuillez réessayer plus tard.'
      } finally {
        loading.value = false
      }
    }

    const loadCategories = async () => {
      try {
        const response = await categoryService.getAllCategories()
        categories.value = response.data
      } catch (err) {
        console.error('Erreur lors du chargement des catégories:', err)
      }
    }

    // Filtrage et tri des produits
    const filteredProducts = computed(() => {
      let filtered = [...products.value]
      
      // Filtre par recherche
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        filtered = filtered.filter(p => 
          p.name.toLowerCase().includes(searchLower) || 
          p.description.toLowerCase().includes(searchLower) ||
          p.sku.toLowerCase().includes(searchLower)
        )
      }
      
      // Filtre par catégorie
      if (filters.category) {
        filtered = filtered.filter(p => p.categoryId === parseInt(filters.category))
      }
      
      // Filtre par disponibilité
      if (filters.availability !== '') {
        const isAvailable = filters.availability === 'true'
        filtered = filtered.filter(p => p.availability === isAvailable)
      }
      
      // Tri
      const [field, direction] = sortBy.value.split('_')
      
      filtered.sort((a, b) => {
        let comparison = 0
        
        if (field === 'name') {
          comparison = a.name.localeCompare(b.name)
        } else if (field === 'price') {
          comparison = a.price - b.price
        } else if (field === 'stock') {
          comparison = a.stockQuantity - b.stockQuantity
        }
        
        return direction === 'asc' ? comparison : -comparison
      })
      
      return filtered
    })

    // Pagination
    const totalPages = computed(() => 
      Math.ceil(filteredProducts.value.length / itemsPerPage)
    )

    const paginatedProducts = computed(() => {
      const startIndex = (currentPage.value - 1) * itemsPerPage
      return filteredProducts.value.slice(startIndex, startIndex + itemsPerPage)
    })

    // Réinitialise la page courante lors de l'application des filtres
    const applyFilters = () => {
      currentPage.value = 1
    }

    // Fonctions utilitaires
    const truncateText = (text, maxLength) => {
      if (!text) return ''
      return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
    }

    const formatPrice = (price) => {
      return new Intl.NumberFormat('fr-FR', { 
        style: 'currency', 
        currency: 'EUR' 
      }).format(price)
    }

    const getCategoryName = (categoryId) => {
      const category = categories.value.find(c => c.id === categoryId)
      return category ? category.name : 'Sans catégorie'
    }

    const getStockClass = (product) => {
      if (product.stockQuantity <= 0) return 'out-of-stock'
      if (product.stockQuantity <= product.stockAlertThreshold) return 'low-stock'
      return 'in-stock'
    }

    // Navigation
    const navigateToAddProduct = () => {
      router.push('/products/add')
    }

    const editProduct = (productId) => {
      router.push(`/products/edit/${productId}`)
    }

    // Gestion de la suppression
    const confirmDeleteProduct = (product) => {
      productToDelete.value = product
      showDeleteModal.value = true
    }

    const cancelDelete = () => {
      showDeleteModal.value = false
      productToDelete.value = null
    }

    const deleteProduct = async () => {
      if (!productToDelete.value) return
      
      try {
        await productService.deleteProduct(productToDelete.value.id)
        products.value = products.value.filter(p => p.id !== productToDelete.value.id)
        showDeleteModal.value = false
        productToDelete.value = null
      } catch (err) {
        console.error('Erreur lors de la suppression du produit:', err)
        error.value = 'Impossible de supprimer le produit. Veuillez réessayer plus tard.'
      }
    }

    onMounted(() => {
      loadProducts()
      loadCategories()
    })

    return {
      products,
      categories,
      loading,
      error,
      sortBy,
      filters,
      currentPage,
      totalPages,
      paginatedProducts,
      filteredProducts,
      showDeleteModal,
      productToDelete,
      loadProducts,
      applyFilters,
      truncateText,
      formatPrice,
      getCategoryName,
      getStockClass,
      navigateToAddProduct,
      editProduct,
      confirmDeleteProduct,
      cancelDelete,
      deleteProduct
    }
  }
}
</script>

<style scoped>
.product-list {
  padding: 20px;
  position: relative;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filters-section {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
  align-items: center;
}

.search-box {
  position: relative;
  flex: 1;
  min-width: 200px;
}

.search-box input {
  width: 100%;
  padding: 10px 35px 10px 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.search-box i {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.filter-group {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.filter-group select {
  padding: 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
  background-color: white;
}

.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
}

.product-card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  background-color: white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.product-image {
  height: 180px;
  position: relative;
  overflow: hidden;
}

.product-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.unavailable-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #ff4757;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 0.75rem;
}

.product-info {
  padding: 15px;
}

.product-info h3 {
  margin: 0 0 10px 0;
  font-size: 1.1rem;
}

.description {
  color: #666;
  margin-bottom: 10px;
  font-size: 0.9rem;
  line-height: 1.4;
}

.product-meta {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 0.9rem;
}

.category {
  background-color: #f1f1f1;
  padding: 3px 8px;
  border-radius: 4px;
  color: #555;
}

.price {
  font-weight: bold;
  color: #2c3e50;
}

.stock-info {
  font-size: 0.85rem;
  padding: 5px 0;
}

.in-stock {
  color: #2ecc71;
}

.low-stock {
  color: #f39c12;
}

.out-of-stock {
  color: #e74c3c;
}

.product-actions {
  display: flex;
  border-top: 1px solid #eee;
}

.product-actions button {
  flex: 1;
  padding: 10px;
  border: none;
  background-color: transparent;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-edit:hover {
  background-color: #f1f1f1;
}

.btn-delete:hover {
  background-color: #ffeeee;
  color: #e74c3c;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 15px;
  margin-top: 20px;
}

.btn-page {
  background-color: #f8f9fa;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 5px 10px;
  cursor: pointer;
}

.btn-page:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.page-info {
  font-size: 0.9rem;
  color: #666;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  z-index: 10;
}

.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-message {
  text-align: center;
  padding: 30px;
  color: #e74c3c;
}

.error-message i {
  font-size: 2rem;
  margin-bottom: 10px;
}

.no-products {
  text-align: center;
  padding: 50px 0;
  color: #7f8c8d;
}

.no-products i {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.5;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 100;
}

.modal-content {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  width: 400px;
  max-width: 90%;
}

.modal-content h3 {
  margin-top: 0;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  border: none;
  font-weight: 500;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-secondary {
  background-color: #f1f1f1;
  color: #333;
}

.btn-danger {
  background-color: #e74c3c;
  color: white;
}
</style> 