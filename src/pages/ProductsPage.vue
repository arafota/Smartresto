<template>
  <div class="products-page">
    <h1 class="page-title">Gestion des Produits</h1>

    <!-- Section d'actions -->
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
        <select v-model="availabilityFilter" class="filter-select">
          <option value="all">Tous les produits</option>
          <option value="available">Disponibles</option>
          <option value="unavailable">Non disponibles</option>
        </select>
      </div>
      <button @click="openCreateForm" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter un produit
      </button>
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
      <p>Commencez par ajouter des produits à votre catalogue.</p>
      <button @click="openCreateForm" class="primary-btn">
        <i class="fas fa-plus"></i> Ajouter un produit
      </button>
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
          
          <!-- Ajout du sélecteur de section -->
          <div class="section-selector">
            <select 
              v-model="selectedSections[product.id]" 
              class="section-select"
              @change="updateProductSection(product.id, $event.target.value)"
            >
              <option value="">Sélectionner une section</option>
              <option 
                v-for="section in menuSections" 
                :key="section.id" 
                :value="section.id"
              >
                {{ section.name }}
              </option>
            </select>
          </div>

          <div class="product-actions">
            <button @click="editProduct(product)" class="action-btn edit-btn">
              <i class="fas fa-edit"></i>
            </button>
            <button @click="toggleAvailability(product)" class="action-btn" :class="product.is_available ? 'disable-btn' : 'enable-btn'">
              <i :class="product.is_available ? 'fas fa-toggle-on' : 'fas fa-toggle-off'"></i>
            </button>
            <button @click="showVariants(product)" class="action-btn variant-btn">
              <i class="fas fa-list-ul"></i>
            </button>
            <button @click="showImageUpload(product)" class="action-btn image-btn">
              <i class="fas fa-image"></i>
            </button>
            <button @click="confirmDelete(product)" class="action-btn delete-btn">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Formulaires modaux pour différentes actions -->
    <!-- Modal de création/édition de produit -->
    <div v-if="showCreateForm || showEditForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditForm ? 'Modifier le produit' : 'Ajouter un produit' }}</h2>
          <button @click="closeForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="saveProduct" class="product-form">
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
                <label for="category">Catégorie</label>
                <input type="text" id="category" v-model.trim="formData.category" required 
                  list="categories-list">
                <datalist id="categories-list">
                  <option v-for="category in categories" :key="category" :value="category"></option>
                </datalist>
              </div>
            </div>
            <div class="form-group">
              <label for="image_url">URL de l'image</label>
              <input type="text" id="image_url" v-model.trim="formData.image_url">
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="formData.is_available">
                Produit disponible
              </label>
            </div>
            <div class="form-group">
              <label for="menu_section_id">Section du Menu</label>
              <select id="menu_section_id" v-model="formData.menu_section_id" required class="section-select">
                <option value="" disabled>Sélectionner une section</option>
                <option value="1">Lunch</option>
                <option value="2">Break</option>
                <option value="3">Desserts</option>
                <option value="4">Pâtes</option>
                <option value="5">Entrées</option>
                <option value="6">Plats Principaux</option>
                <option value="7">Boissons</option>
              </select>
            </div>
            <div class="form-group">
              <label for="sku">SKU</label>
              <input type="text" id="sku" v-model.trim="formData.sku" required>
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

    <!-- Modal pour ajouter une variante -->
    <div v-if="showVariantForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Ajouter une variante pour "{{ selectedProduct?.name }}"</h2>
          <button @click="closeVariantForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="addVariant" class="variant-form">
            <div class="form-group">
              <label for="variant-name">Nom de la variante</label>
              <input type="text" id="variant-name" v-model.trim="variantData.name" required>
            </div>
            <div class="form-group">
              <label for="variant-price">Prix</label>
              <input type="number" id="variant-price" v-model.number="variantData.price" min="0" step="0.01" required>
            </div>
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="variantData.is_available">
                Variante disponible
              </label>
            </div>
            <div class="form-actions">
              <button type="button" @click="closeVariantForm" class="cancel-btn">Annuler</button>
              <button type="submit" class="save-btn" :disabled="isFormSubmitting">
                {{ isFormSubmitting ? 'Enregistrement...' : 'Ajouter' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Modal pour télécharger des images -->
    <div v-if="showImageForm" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Télécharger des images pour "{{ selectedProduct?.name }}"</h2>
          <button @click="closeImageForm" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="uploadImages" class="image-form">
            <div class="form-group">
              <label for="product-images">Sélectionner des images</label>
              <input 
                type="file" 
                id="product-images" 
                @change="handleFileChange" 
                multiple 
                accept="image/*"
                required
              >
              <div class="help-text">
                <i class="fas fa-info-circle"></i>
                Vous pouvez sélectionner plusieurs images (JPG, PNG, etc.)
              </div>
            </div>

            <div v-if="imageFiles.length > 0" class="image-preview-container">
              <h3>Aperçu des images ({{ imageFiles.length }})</h3>
              <div class="image-previews">
                <div v-for="(file, index) in imageFilePreviews" :key="index" class="image-preview">
                  <img :src="file" :alt="`Preview ${index}`">
                </div>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" @click="closeImageForm" class="cancel-btn">Annuler</button>
              <button 
                type="submit" 
                class="save-btn" 
                :disabled="isFormSubmitting || imageFiles.length === 0"
              >
                {{ isFormSubmitting ? 'Téléchargement...' : 'Télécharger' }}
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
          <p>Êtes-vous sûr de vouloir supprimer le produit <strong>{{ selectedProduct?.name }}</strong> ?</p>
          <p class="warning-text">Attention: Cette action est irréversible et supprimera également toutes les variantes associées.</p>
          <div class="confirm-actions">
            <button @click="showDeleteConfirm = false" class="cancel-btn">Annuler</button>
            <button @click="deleteProduct" class="delete-btn">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'ProductsPage',
  data() {
    return {
      products: [],
      categories: [],
      loading: false,
      searchQuery: '',
      categoryFilter: '',
      availabilityFilter: 'all',
      isFormSubmitting: false,
      showCreateForm: false,
      showEditForm: false,
      showVariantForm: false,
      showImageForm: false,
      showDeleteConfirm: false,
      selectedProduct: null,
      formData: {
        name: '',
        description: '',
        price: 0,
        category: '',
        image_url: '',
        is_available: true,
        menu_section_id: '',
        sku: '',
      },
      variantData: {
        name: '',
        price: 0,
        is_available: true
      },
      imageFiles: [],
      imageFilePreviews: [],
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      },
      menuSections: [],
      selectedSections: {},
      productForm: {
        section_id: ''
      }
    };
  },
  computed: {
    filteredProducts() {
      return this.products; 
      // return this.products.filter(product => {
      //   // Filtre de recherche
      //   const matchesSearch = !this.searchQuery || 
      //     product.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
      //     (product.description && product.description.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
      //   // Filtre de catégorie
      //   const matchesCategory = !this.categoryFilter || product.category === this.categoryFilter;
        
      //   // Filtre de disponibilité
      //   let matchesAvailability = true;
      //   if (this.availabilityFilter === 'available') {
      //     matchesAvailability = product.is_available;
      //   } else if (this.availabilityFilter === 'unavailable') {
      //     matchesAvailability = !product.is_available;
      //   }
        
      //   return matchesSearch && matchesCategory && matchesAvailability;
      // });
    }
  },
  created() {
    this.fetchProducts();
    this.fetchCategories();
    this.loadMenuSections();
  },
  mounted() {
    // S'assurer que les sections du menu sont chargées au démarrage
    if (this.menuSections.length === 0) {
      this.loadMenuSections();
    }

    // Écouter les événements de création et mise à jour des produits
    window.addEventListener('product-created', this.handleProductCreated);
    window.addEventListener('product-updated', this.handleProductUpdated);
  },
  beforeUnmount() {
    // Nettoyer les écouteurs d'événements
    window.removeEventListener('product-created', this.handleProductCreated);
    window.removeEventListener('product-updated', this.handleProductUpdated);
  },
  methods: {
    async fetchProducts() {
      this.loading = true;
      try {
        const response = await apiService.products.getAll();
        if (response.data) {
          this.products = response.data.map(product => ({
            ...product,
            menu_section_id: parseInt(product.menu_section_id)
          }));
          // Extraire les catégories uniques des produits
          this.categories = [...new Set(this.products.map(product => product.category))].filter(Boolean);
          console.log('Produits chargés:', this.products);
        } else {
          throw new Error('Erreur lors du chargement des produits');
        }
      } catch (error) {
        console.error('Erreur lors du chargement des produits:', error);
        this.showNotification('Erreur lors du chargement des produits', 'error');
      } finally {
        this.loading = false;
      }
    },
    
    async fetchCategories() {
      try {
        const response = await apiService.categories.getAll();
        if (response && response.data) {
          // Extraire uniquement les noms des catégories pour l'utilisation dans les listes déroulantes
          this.categories = response.data.map(category => category.name);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des catégories:', error);
        // En cas d'erreur, on garde les catégories extraites des produits
        this.categories = [...new Set(this.products.map(product => product.category))].filter(Boolean);
      }
    },
    
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR'
      }).format(price);
    },
    
    editProduct(product) {
      this.selectedProduct = product;
      this.formData = { 
        ...product,
        menu_section_id: parseInt(product.menu_section_id),
        price: Number(product.price)
      };
      this.showEditForm = true;
    },
    
    showVariants(product) {
      this.selectedProduct = product;
      this.variantData = {
        name: '',
        price: product.price,
        is_available: true
      };
      this.showVariantForm = true;
    },
    
    showImageUpload(product) {
      this.selectedProduct = product;
      this.imageFiles = [];
      this.showImageForm = true;
    },
    
    confirmDelete(product) {
      this.selectedProduct = product;
      this.showDeleteConfirm = true;
    },
    
    async toggleAvailability(product) {
      try {
        const newAvailability = !product.is_available;
        await apiService.products.updateAvailability(product.id, { is_available: newAvailability });
        
        // Mettre à jour l'état local
        const index = this.products.findIndex(p => p.id === product.id);
        if (index !== -1) {
          this.products[index].is_available = newAvailability;
        }
        
        this.showNotification(
          `Produit ${newAvailability ? 'activé' : 'désactivé'} avec succès !`, 
          'success'
        );
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la disponibilité:', error);
        this.showNotification('Erreur lors de la mise à jour de la disponibilité.', 'error');
        
        // En mode dev, mettre à jour quand même
        if (process.env.NODE_ENV !== 'production') {
          const index = this.products.findIndex(p => p.id === product.id);
          if (index !== -1) {
            this.products[index].is_available = !product.is_available;
          }
        }
      }
    },
    
    // Méthode utilitaire pour les notifications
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
    
    openCreateForm() {
      this.resetForm();
      this.formData.sku = this.generateSku();
      
      // Charger les sections du menu si ce n'est pas déjà fait
      if (this.menuSections.length === 0) {
        this.loadMenuSections();
      }
      
      // Si nous avons des sections de menu, sélectionner "Plats Principaux" par défaut (id: 6)
      if (this.menuSections.length > 0) {
        this.formData.menu_section_id = 6;
      }
      
      this.showCreateForm = true;
    },
    
    // Générer un SKU unique pour chaque produit
    generateSku() {
      // Obtenir la date actuelle pour créer un SKU unique
      const now = new Date();
      const timestamp = now.getTime().toString().slice(-6); // Derniers 6 chiffres du timestamp
      
      // Utiliser une catégorie par défaut ou "PRD" si vide
      const categoryPrefix = this.formData.category 
        ? this.formData.category.slice(0, 2).toUpperCase() 
        : "PRD";
      
      // Construire le SKU avec un format: [CATÉGORIE]-[TIMESTAMP]
      return `${categoryPrefix}-${timestamp}`;
    },
    
    closeForm() {
      this.showCreateForm = false;
      this.showEditForm = false;
      this.resetForm();
    },
    
    closeVariantForm() {
      this.showVariantForm = false;
      this.variantData = {
        name: '',
        price: 0,
        is_available: true
      };
      this.selectedProduct = null;
    },
    
    closeImageForm() {
      this.showImageForm = false;
      this.imageFiles = [];
      this.imageFilePreviews = [];
      this.selectedProduct = null;
    },
    
    resetForm() {
      this.formData = {
        name: '',
        description: '',
        price: 0,
        category: '',
        image_url: '',
        is_available: true,
        menu_section_id: '',
        sku: '',
      };
      this.selectedProduct = null;
    },
    
    async saveProduct() {
      if (this.isFormSubmitting) return;
      
      // Validation des champs requis
      if (!this.formData.menu_section_id) {
        this.showNotification("La section du menu est obligatoire.", 'error');
        return;
      }
      
      // Conversion du menu_section_id en entier
      const productData = {
        ...this.formData,
        menu_section_id: parseInt(this.formData.menu_section_id),
        price: Number(this.formData.price)
      };
      
      this.isFormSubmitting = true;
      try {
        if (this.showEditForm) {
          const response = await apiService.products.update(this.selectedProduct.id, productData);
          if (response.data) {
            // Mettre à jour le produit dans la liste
            const index = this.products.findIndex(p => p.id === this.selectedProduct.id);
            if (index !== -1) {
              this.products[index] = response.data;
            }
            this.showNotification('Produit mis à jour avec succès !', 'success');
            this.closeForm();
          } else {
            throw new Error('Erreur lors de la mise à jour du produit');
          }
        } else {
          const response = await apiService.products.create(productData);
          if (response.data) {
            // Ajouter le nouveau produit à la liste
            this.products.push(response.data);
            this.showNotification('Produit ajouté avec succès !', 'success');
            this.closeForm();
          } else {
            throw new Error('Erreur lors de la création du produit');
          }
        }
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement:', error);
        this.showNotification(error.message || 'Erreur lors de l\'enregistrement', 'error');
      } finally {
        this.isFormSubmitting = false;
      }
    },
    
    async deleteProduct() {
      try {
        await apiService.products.delete(this.selectedProduct.id);
        this.products = this.products.filter(product => product.id !== this.selectedProduct.id);
        this.showDeleteConfirm = false;
        this.selectedProduct = null;
        this.showNotification('Produit supprimé avec succès !', 'success');
        
        // Recalculer les catégories
        this.categories = [...new Set(this.products.map(product => product.category))].filter(Boolean);
      } catch (error) {
        console.error('Erreur lors de la suppression:', error);
        this.showNotification('Erreur lors de la suppression.', 'error');
        
        // En mode dev, supprimer quand même si l'API échoue
        if (process.env.NODE_ENV !== 'production') {
          this.products = this.products.filter(product => product.id !== this.selectedProduct.id);
          this.showDeleteConfirm = false;
          this.selectedProduct = null;
          this.showNotification('Produit supprimé (mode développement) !', 'success');
          
          // Recalculer les catégories
          this.categories = [...new Set(this.products.map(product => product.category))].filter(Boolean);
        }
      }
    },
    
    handleFileChange(event) {
      const files = event.target.files;
      if (!files.length) return;
      
      this.imageFiles = Array.from(files);
      this.imageFilePreviews = [];
      
      // Créer des aperçus pour les images sélectionnées
      this.imageFiles.forEach(file => {
        const reader = new FileReader();
        reader.onload = e => {
          this.imageFilePreviews.push(e.target.result);
        };
        reader.readAsDataURL(file);
      });
    },
    
    async uploadImages() {
      if (this.isFormSubmitting || !this.imageFiles.length) return;
      
      this.isFormSubmitting = true;
      try {
        const formData = new FormData();
        this.imageFiles.forEach(file => {
          formData.append('images[]', file);
        });
        
        const response = await apiService.products.uploadImages(this.selectedProduct.id, formData);
        console.log('Réponse API (upload):', response);
        
        // Si la réponse contient une URL d'image principale, mettre à jour le produit
        if (response.data && response.data.primary_image) {
          const index = this.products.findIndex(p => p.id === this.selectedProduct.id);
          if (index !== -1) {
            this.products[index].image_url = response.data.primary_image;
          }
        }
        
        this.showNotification(`${this.imageFiles.length} image(s) téléchargée(s) avec succès !`, 'success');
        this.closeImageForm();
      } catch (error) {
        console.error('Erreur lors du téléchargement des images:', error);
        this.showNotification('Erreur lors du téléchargement des images.', 'error');
      } finally {
        this.isFormSubmitting = false;
      }
    },
    
    async addVariant() {
      if (this.isFormSubmitting) return;
      
      this.isFormSubmitting = true;
      try {
        const variantToSend = {
          ...this.variantData,
          price: Number(this.variantData.price)
        };
        
        const response = await apiService.products.addVariant(this.selectedProduct.id, variantToSend);
        console.log('Réponse API (addVariant):', response);
        
        this.showNotification('Variante ajoutée avec succès !', 'success');
        this.closeVariantForm();
      } catch (error) {
        console.error('Erreur lors de l\'ajout de la variante:', error);
        this.showNotification('Erreur lors de l\'ajout de la variante.', 'error');
        
        // En mode dev, simuler l'ajout réussi
        if (process.env.NODE_ENV !== 'production') {
          this.showNotification('Variante ajoutée (mode développement) !', 'success');
          this.closeVariantForm();
        }
      } finally {
        this.isFormSubmitting = false;
      }
    },
    async loadMenuSections() {
      try {
        console.log('Chargement des sections du menu...');
        const response = await apiService.menuSections.getAll();
        console.log('Réponse API sections:', response);
        
        if (response.data) {
          // Définir l'ordre des sections
          const sectionOrder = {
            1: 'Lunch',
            2: 'Break',
            3: 'Desserts',
            4: 'Pâtes',
            5: 'Entrées',
            6: 'Plats Principaux',
            7: 'Boissons'
          };

          this.menuSections = response.data.map(section => ({
            id: parseInt(section.id),
            name: sectionOrder[section.id] || section.name,
            description: section.description,
            order: section.order || 0,
            is_active: section.is_active !== undefined ? section.is_active : true
          }));

          // Trier les sections selon l'ordre défini
          this.menuSections.sort((a, b) => {
            const orderA = Object.keys(sectionOrder).indexOf(a.id.toString());
            const orderB = Object.keys(sectionOrder).indexOf(b.id.toString());
            return orderA - orderB;
          });

          console.log("Sections du menu chargées:", this.menuSections);
        } else {
          throw new Error('Aucune section trouvée dans la base de données');
        }
      } catch (error) {
        console.error('Erreur lors du chargement des sections:', error);
        this.showNotification('Erreur lors du chargement des sections du menu', 'error');
      }
    },
    async updateProductSection(productId, sectionId) {
      try {
        const product = this.products.find(p => p.id === productId);
        if (!product) {
          throw new Error('Produit non trouvé');
        }

        const response = await apiService.products.update(productId, {
          ...product,
          menu_section_id: parseInt(sectionId)
        });

        if (response.data) {
          // Mettre à jour le produit dans la liste
          const index = this.products.findIndex(p => p.id === productId);
          if (index !== -1) {
            this.products[index] = response.data;
          }
          this.showNotification('Section du produit mise à jour avec succès', 'success');
        }
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la section:', error);
        this.showNotification('Erreur lors de la mise à jour de la section', 'error');
      }
    },
    async createProduct() {
      try {
        const productData = {
          ...this.productForm,
          section_id: this.productForm.section_id
        };
        
        const response = await apiService.products.create(productData);
        if (response.success) {
          this.showNotification('Produit créé avec succès', 'success');
          this.showCreateForm = false;
          this.resetForm();
          await this.fetchProducts();
        } else {
          throw new Error(response.error);
        }
      } catch (error) {
        this.showNotification(error.message || 'Erreur lors de la création du produit', 'error');
      }
    },
    async updateProduct() {
      try {
        const productData = {
          ...this.productForm,
          section_id: this.productForm.section_id
        };
        
        const response = await apiService.products.update(this.selectedProduct.id, productData);
        if (response.success) {
          this.showNotification('Produit mis à jour avec succès', 'success');
          this.showEditForm = false;
          this.resetForm();
          await this.fetchProducts();
        } else {
          throw new Error(response.error);
        }
      } catch (error) {
        this.showNotification(error.message || 'Erreur lors de la mise à jour du produit', 'error');
      }
    },
    handleProductCreated(event) {
      const newProduct = event.detail;
      // Ajouter le nouveau produit à la liste
      this.products.push(newProduct);
      // Mettre à jour les catégories si nécessaire
      if (!this.categories.includes(newProduct.category)) {
        this.categories.push(newProduct.category);
      }
      this.showNotification('Nouveau produit ajouté avec succès !', 'success');
    },
    handleProductUpdated(event) {
      const updatedProduct = event.detail;
      // Mettre à jour le produit dans la liste
      const index = this.products.findIndex(p => p.id === updatedProduct.id);
      if (index !== -1) {
        this.products[index] = updatedProduct;
      }
      this.showNotification('Produit mis à jour avec succès !', 'success');
    },
  },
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

.variant-btn {
  color: #9C27B0;
}

.image-btn {
  color: #4CAF50;
}

.enable-btn {
  color: #FF9800;
}

.disable-btn {
  color: #2196F3;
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

.product-form, .variant-form, .image-form {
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

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: normal;
  cursor: pointer;
}

.form-group input[type="text"],
.form-group input[type="number"],
.form-group textarea,
.form-group select {
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-group input[type="file"] {
  padding: 10px 0;
}

.help-text {
  font-size: 12px;
  color: #666;
  margin-top: 5px;
  display: flex;
  align-items: center;
  gap: 5px;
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

.image-preview-container {
  margin-top: 15px;
}

.image-preview-container h3 {
  font-size: 16px;
  margin-bottom: 10px;
}

.image-previews {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 10px;
}

.image-preview {
  width: 100%;
  height: 100px;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #ddd;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.section-selector {
  margin: 10px 0;
}

.section-select {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: border-color 0.3s ease;
}

.section-select:focus {
  border-color: #4CAF50;
  outline: none;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
}

.section-select option {
  padding: 10px;
  font-size: 14px;
}

.section-select option:disabled {
  color: #999;
  font-style: italic;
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
  
  .form-row {
    grid-template-columns: 1fr;
  }
}
</style> 