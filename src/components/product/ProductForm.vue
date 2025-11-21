<template>
  <div class="product-form-container">
    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Traitement en cours...</p>
    </div>

    <h2 class="form-title">
      <i :class="isEdit ? 'fas fa-edit' : 'fas fa-plus-circle'"></i>
      {{ isEdit ? 'Modifier le produit' : 'Ajouter un nouveau produit' }}
    </h2>

    <form @submit.prevent="submitForm" class="product-form">
      <!-- Informations générales -->
      <div class="form-section">
        <h3 class="section-title">Informations générales</h3>
        
        <div class="form-group">
          <label for="name">Nom du produit <span class="required">*</span></label>
          <input 
            id="name" 
            v-model="form.name" 
            type="text" 
            class="form-control" 
            required
            :class="{ 'has-error': errors.name }"
          />
          <div v-if="errors.name" class="error-message">{{ errors.name }}</div>
        </div>
        
        <div class="form-group">
          <label for="description">Description</label>
          <textarea 
            id="description" 
            v-model="form.description" 
            class="form-control" 
            rows="4"
            :class="{ 'has-error': errors.description }"
          ></textarea>
          <div v-if="errors.description" class="error-message">{{ errors.description }}</div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="category">Catégorie <span class="required">*</span></label>
            <select 
              id="category" 
              v-model="form.category_id" 
              class="form-control"
              required
              :class="{ 'has-error': errors.category_id }"
            >
              <option value="">-- Sélectionner une catégorie --</option>
              <option v-for="category in categories" :key="category.id" :value="category.id">
                {{ category.name }}
              </option>
            </select>
            <div v-if="errors.category_id" class="error-message">{{ errors.category_id }}</div>
          </div>
          
          <div class="form-group">
            <label for="menu_section">Section du menu <span class="required">*</span></label>
            <div class="select-with-action">
              <select 
                id="menu_section" 
                v-model="form.menu_section_id" 
                class="form-control"
                required
                :class="{ 'has-error': errors.menu_section_id }"
              >
                <option value="">-- Sélectionner une section --</option>
                <option v-for="section in menuSections" :key="section.id" :value="section.id">
                  {{ section.name }}
                </option>
              </select>
              <button 
                type="button" 
                class="action-button add-button" 
                title="Créer une nouvelle section"
                @click="navigateToMenuSections"
              >
                <i class="fas fa-plus"></i>
              </button>
            </div>
            <div v-if="errors.menu_section_id" class="error-message">{{ errors.menu_section_id }}</div>
            <div v-if="menuSections.length === 0" class="warning-message">
              <i class="fas fa-exclamation-triangle"></i>
              Aucune section de menu disponible. 
              <button type="button" class="text-button" @click="navigateToMenuSections">
                Créer une section
              </button>
            </div>
          </div>
        </div>
        
        <div class="form-group">
          <label for="sku">Code SKU</label>
          <input 
            id="sku" 
            v-model="form.sku" 
            type="text" 
            class="form-control"
            :class="{ 'has-error': errors.sku }"
          />
          <div v-if="errors.sku" class="error-message">{{ errors.sku }}</div>
        </div>
      </div>
      
      <!-- Prix et stock -->
      <div class="form-section">
        <h3 class="section-title">Prix et stock</h3>
        
        <div class="form-row">
          <div class="form-group">
            <label for="price">Prix <span class="required">*</span></label>
            <div class="input-with-icon">
              <span class="input-icon">€</span>
              <input 
                id="price" 
                v-model="form.price" 
                type="number" 
                step="0.01" 
                min="0" 
                class="form-control with-icon"
                required
                :class="{ 'has-error': errors.price }"
              />
            </div>
            <div v-if="errors.price" class="error-message">{{ errors.price }}</div>
          </div>
          
          <div class="form-group">
            <label for="cost">Coût d'achat</label>
            <div class="input-with-icon">
              <span class="input-icon">€</span>
              <input 
                id="cost" 
                v-model="form.cost" 
                type="number" 
                step="0.01" 
                min="0" 
                class="form-control with-icon"
                :class="{ 'has-error': errors.cost }"
              />
            </div>
            <div v-if="errors.cost" class="error-message">{{ errors.cost }}</div>
          </div>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="stock">Stock</label>
            <input 
              id="stock" 
              v-model="form.stock_quantity" 
              type="number" 
              min="0" 
              class="form-control"
              :class="{ 'has-error': errors.stock_quantity }"
            />
            <div v-if="errors.stock_quantity" class="error-message">{{ errors.stock_quantity }}</div>
          </div>
          
          <div class="form-group">
            <label for="stock_alert">Alerte stock bas</label>
            <input 
              id="stock_alert" 
              v-model="form.stock_alert_threshold" 
              type="number" 
              min="0" 
              class="form-control"
              :class="{ 'has-error': errors.stock_alert_threshold }"
            />
            <div v-if="errors.stock_alert_threshold" class="error-message">{{ errors.stock_alert_threshold }}</div>
          </div>
        </div>
      </div>
      
      <!-- Options et disponibilité -->
      <div class="form-section">
        <h3 class="section-title">Options et disponibilité</h3>
        
        <div class="checkbox-group">
          <label class="checkbox-container">
            <input type="checkbox" v-model="form.is_available" />
            <span class="checkmark"></span>
            Disponible à la vente
          </label>
          
          <label class="checkbox-container">
            <input type="checkbox" v-model="form.is_featured" />
            <span class="checkmark"></span>
            Mettre en avant (produit vedette)
          </label>
          
          <label class="checkbox-container">
            <input type="checkbox" v-model="form.track_inventory" />
            <span class="checkmark"></span>
            Suivre l'inventaire
          </label>
        </div>
        
        <div class="form-group">
          <label for="preparation_time">Temps de préparation (minutes)</label>
          <input 
            id="preparation_time" 
            v-model="form.preparation_time" 
            type="number" 
            min="0" 
            class="form-control"
            :class="{ 'has-error': errors.preparation_time }"
          />
          <div v-if="errors.preparation_time" class="error-message">{{ errors.preparation_time }}</div>
        </div>
      </div>
      
      <!-- Image du produit -->
      <div class="form-section">
        <h3 class="section-title">Image du produit</h3>
        
        <div class="image-upload-container">
          <div v-if="imagePreview" class="image-preview">
            <img :src="imagePreview" alt="Aperçu de l'image" />
            <button type="button" @click="removeImage" class="remove-image-btn">
              <i class="fas fa-times"></i>
            </button>
          </div>
          
          <div v-if="!imagePreview" class="upload-zone" @click="triggerFileInput">
            <i class="fas fa-cloud-upload-alt"></i>
            <p>Cliquez pour sélectionner une image</p>
            <p class="subtitle">ou glissez-déposez un fichier ici</p>
          </div>
          
          <input 
            ref="fileInput" 
            type="file" 
            accept="image/*" 
            @change="handleFileUpload" 
            style="display: none"
          />
        </div>
        <div v-if="errors.image" class="error-message">{{ errors.image }}</div>
      </div>
      
      <!-- Boutons de formulaire -->
      <div class="form-actions">
        <button type="button" @click="cancel" class="btn-cancel">
          <i class="fas fa-times"></i> Annuler
        </button>
        <button type="submit" class="btn-submit" :disabled="loading">
          <i :class="isEdit ? 'fas fa-save' : 'fas fa-plus'"></i>
          {{ isEdit ? 'Mettre à jour' : 'Ajouter le produit' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import productService from '@/services/product.service';
import apiService from '@/services/api';
import { handleValidationErrors, scrollToFirstError } from '@/utils/errorHandler';
import MenuSectionService from '@/services/MenuSectionService';

// Props
const props = defineProps({
  productId: {
    type: [Number, String],
    default: null
  }
});

// Emit events
const emit = defineEmits(['saved', 'cancelled']);

// Router
const router = useRouter();

// State
const loading = ref(false);
const categories = ref([]);
const menuSections = ref([]);
const form = reactive({
  name: '',
  description: '',
  category_id: '',
  sku: '',
  price: '',
  cost: '',
  stock_quantity: 0,
  stock_alert_threshold: 5,
  is_available: true,
  is_featured: false,
  track_inventory: true,
  preparation_time: 15,
  image: null,
  menu_section_id: ''
});
const errors = reactive({
  name: '',
  description: '',
  category_id: '',
  menu_section_id: '',
  sku: '',
  price: '',
  cost: '',
  stock_quantity: '',
  stock_alert_threshold: '',
  preparation_time: '',
  image: ''
});
const fileInput = ref(null);
const imagePreview = ref(null);

// Computed
const isEdit = computed(() => !!props.productId);

// Méthodes
const loadCategories = async () => {
  try {
    const response = await apiService.categories.getAll();
    categories.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des catégories:', error);
  }
};

const loadMenuSections = async () => {
  try {
    const result = await MenuSectionService.getAll();
    if (result.success) {
      menuSections.value = result.data;
      // Déboguer les sections disponibles
      console.log('Sections de menu disponibles:', menuSections.value);
    } else {
      console.error('Erreur lors du chargement des sections de menu:', result.error);
      toast.error('Impossible de charger les sections de menu. Veuillez réessayer.');
    }
  } catch (error) {
    console.error('Erreur lors du chargement des sections de menu:', error);
    toast.error('Impossible de charger les sections de menu. Veuillez réessayer.');
  }
};

const loadProduct = async () => {
  if (!props.productId) return;
  
  loading.value = true;
  try {
    const result = await productService.getById(props.productId);
    if (result.success) {
      // Remplir le formulaire avec les données du produit
      const product = result.data;
      Object.keys(form).forEach(key => {
        if (key in product && key !== 'image') {
          form[key] = product[key];
        }
      });
      
      // Si le produit a une image, afficher l'aperçu
      if (product.image_url) {
        imagePreview.value = product.image_url;
      }
    }
  } catch (error) {
    console.error('Erreur lors du chargement du produit:', error);
  } finally {
    loading.value = false;
  }
};

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  if (!file.type.match('image.*')) {
    errors.image = 'Le fichier doit être une image.';
    return;
  }
  
  if (file.size > 5 * 1024 * 1024) { // 5MB
    errors.image = 'L\'image ne doit pas dépasser 5MB.';
    return;
  }
  
  // Effacer les erreurs précédentes
  errors.image = null;
  
  // Enregistrer le fichier pour l'envoi
  form.image = file;
  
  // Afficher l'aperçu
  const reader = new FileReader();
  reader.onload = (e) => {
    imagePreview.value = e.target.result;
  };
  reader.readAsDataURL(file);
};

const removeImage = () => {
  form.image = null;
  imagePreview.value = null;
  if (fileInput.value) {
    fileInput.value.value = '';
  }
};

const validateForm = () => {
  // Réinitialiser les erreurs
  Object.keys(errors).forEach(key => {
    errors[key] = null;
  });
  
  let isValid = true;
  
  // Validation du nom
  if (!form.name || form.name.trim() === '') {
    errors.name = 'Le nom du produit est requis.';
    isValid = false;
  }
  
  // Validation de la catégorie
  if (!form.category_id) {
    errors.category_id = 'Veuillez sélectionner une catégorie.';
    isValid = false;
  }
  
  // Validation de la section de menu
  if (!form.menu_section_id) {
    errors.menu_section_id = 'Veuillez sélectionner une section de menu.';
    isValid = false;
  }
  
  // Validation du prix
  if (!form.price || isNaN(parseFloat(form.price)) || parseFloat(form.price) < 0) {
    errors.price = 'Veuillez saisir un prix valide.';
    isValid = false;
  }
  
  return isValid;
};

const prepareFormData = () => {
  const formData = new FormData();
  
  // Ajouter les champs texte et numérique
  Object.keys(form).forEach(key => {
    if (key !== 'image' || (key === 'image' && form[key])) {
      // Si c'est menu_section_id, s'assurer qu'il est envoyé comme nombre
      if (key === 'menu_section_id' && form[key]) {
        formData.append(key, parseInt(form[key], 10));
        console.log('Envoi de menu_section_id:', parseInt(form[key], 10));
      } else {
        formData.append(key, form[key]);
      }
    }
  });
  
  return formData;
};

const submitForm = async () => {
  if (!validateForm()) {
    scrollToFirstError();
    return;
  }
  
  loading.value = true;
  try {
    const formData = prepareFormData();
    
    let result;
    if (isEdit.value) {
      result = await productService.update(props.productId, formData);
    } else {
      result = await productService.create(formData);
    }
    
    if (result.success) {
      emit('saved', result.data);
      
      // Rediriger vers la liste des produits après un délai
      setTimeout(() => {
        router.push('/products');
      }, 1500);
    } else {
      // Gérer les erreurs de validation retournées
      if (result.error && result.error.response) {
        handleValidationErrors(result.error, errors);
        scrollToFirstError();
      }
    }
  } catch (error) {
    console.error('Erreur lors de la soumission du formulaire:', error);
    // Gérer les erreurs de validation
    handleValidationErrors(error, errors);
    scrollToFirstError();
  } finally {
    loading.value = false;
  }
};

const cancel = () => {
  emit('cancelled');
  router.back();
};

const navigateToMenuSections = () => {
  // Enregistrez l'état actuel du formulaire dans sessionStorage pour y revenir plus tard
  sessionStorage.setItem('product_form_data', JSON.stringify(form));
  router.push('/menu-sections');
};

// Ajouter après les autres watchers
watch(() => form.menu_section_id, (newValue) => {
  console.log('Menu section ID changé:', newValue, typeof newValue);
});

// Chargement initial
onMounted(() => {
  loadCategories();
  loadMenuSections();
  
  // Restaurer les données du formulaire si elles existent dans sessionStorage
  const savedFormData = sessionStorage.getItem('product_form_data');
  if (savedFormData) {
    try {
      const parsedData = JSON.parse(savedFormData);
      // Restaurer uniquement les champs qui ne sont pas liés à l'image
      Object.keys(parsedData).forEach(key => {
        if (key !== 'image') {
          form[key] = parsedData[key];
        }
      });
      // Supprimer les données stockées
      sessionStorage.removeItem('product_form_data');
    } catch (e) {
      console.error('Erreur lors de la restauration des données du formulaire:', e);
    }
  }
  
  if (props.productId) {
    loadProduct();
  }
});
</script>

<style scoped>
.product-form-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  position: relative;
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
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 8px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1976d2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.form-title {
  color: #1976d2;
  margin-bottom: 25px;
  font-size: 1.8rem;
  display: flex;
  align-items: center;
  gap: 10px;
}

.form-section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  padding: 20px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 1.3rem;
  color: #333;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.form-group {
  margin-bottom: 20px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

@media (max-width: 768px) {
  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.required {
  color: #f44336;
}

.form-control {
  width: 100%;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color: #1976d2;
  outline: none;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.has-error {
  border-color: #f44336;
}

.error-message {
  color: #f44336;
  font-size: 0.9rem;
  margin-top: 5px;
}

.input-with-icon {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.with-icon {
  padding-left: 30px;
}

.checkbox-group {
  margin-bottom: 20px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  cursor: pointer;
  user-select: none;
}

.checkbox-container input {
  margin-right: 10px;
}

.image-upload-container {
  margin-bottom: 20px;
}

.upload-zone {
  border: 2px dashed #ddd;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.upload-zone:hover {
  border-color: #1976d2;
  background-color: rgba(25, 118, 210, 0.05);
}

.upload-zone i {
  font-size: 48px;
  color: #1976d2;
  margin-bottom: 10px;
}

.upload-zone p {
  margin: 5px 0;
  color: #333;
}

.upload-zone .subtitle {
  font-size: 0.9rem;
  color: #666;
}

.image-preview {
  position: relative;
  width: 100%;
  max-width: 300px;
  margin: 0 auto;
}

.image-preview img {
  width: 100%;
  height: auto;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.remove-image-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: rgba(255, 255, 255, 0.8);
  border: none;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: all 0.2s;
}

.remove-image-btn:hover {
  background-color: #f44336;
  color: white;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 15px;
  margin-top: 30px;
}

.btn-cancel, .btn-submit {
  padding: 12px 20px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
  border: none;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #333;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-submit {
  background-color: #1976d2;
  color: white;
}

.btn-submit:hover {
  background-color: #1565c0;
}

.btn-submit:disabled {
  background-color: #90caf9;
  cursor: not-allowed;
}

.select-with-action {
  display: flex;
  align-items: center;
  gap: 10px;
}

.select-with-action .form-control {
  flex-grow: 1;
}

.action-button {
  width: 38px;
  height: 38px;
  border-radius: 4px;
  background-color: #1976d2;
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s;
}

.action-button:hover {
  background-color: #1565c0;
}

.warning-message {
  margin-top: 8px;
  color: #e67e22;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 8px;
}

.warning-message i {
  font-size: 1rem;
}

.text-button {
  background: none;
  border: none;
  color: #1976d2;
  font-weight: 500;
  cursor: pointer;
  padding: 0;
  margin-left: 5px;
  text-decoration: underline;
}

.text-button:hover {
  color: #1565c0;
}
</style> 