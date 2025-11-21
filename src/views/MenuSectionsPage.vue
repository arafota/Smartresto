<template>
  <div class="menu-sections-page">
    <div class="header-section">
      <h1>Sections du Menu</h1>
      <div class="actions">
        <button class="btn btn-primary" @click="openCreateModal">
          <i class="fas fa-plus"></i> Ajouter une Section
        </button>
      </div>
    </div>

    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Chargement des sections de menu...</p>
    </div>

    <div v-else-if="error" class="error-message">
      <i class="fas fa-exclamation-triangle"></i>
      <p>{{ error }}</p>
      <button @click="loadMenuSections" class="btn btn-secondary">Réessayer</button>
    </div>

    <div v-else-if="sections.length === 0" class="no-sections">
      <i class="fas fa-list"></i>
      <p>Aucune section de menu trouvée</p>
      <p class="hint">Commencez par créer une section pour organiser vos produits.</p>
      <button @click="openCreateModal" class="btn btn-primary">
        <i class="fas fa-plus"></i> Créer une Section
      </button>
    </div>

    <div v-else class="sections-list">
      <div v-for="section in sections" :key="section.id" class="section-card">
        <div class="section-info">
          <h3>{{ section.name }}</h3>
          <p v-if="section.description" class="description">{{ section.description }}</p>
          <p v-else class="no-description">Aucune description</p>
          <div class="section-meta">
            <span class="products-count">{{ section.products_count || 0 }} produits</span>
            <span class="status" :class="{'active': section.is_active}">
              {{ section.is_active ? 'Active' : 'Inactive' }}
            </span>
          </div>
        </div>
        <div class="section-actions">
          <button @click="editSection(section)" class="btn btn-edit">
            <i class="fas fa-edit"></i>
          </button>
          <button @click="confirmDeleteSection(section)" class="btn btn-delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal pour créer/éditer une section -->
    <div v-if="showModal" class="modal-backdrop">
      <div class="modal-content">
        <h3>{{ isEdit ? 'Modifier la Section' : 'Ajouter une Section' }}</h3>
        
        <form @submit.prevent="saveSection" class="section-form">
          <div class="form-group">
            <label for="name">Nom de la section <span class="required">*</span></label>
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
              rows="3"
              :class="{ 'has-error': errors.description }"
            ></textarea>
            <div v-if="errors.description" class="error-message">{{ errors.description }}</div>
          </div>
          
          <div class="form-group checkbox-group">
            <label class="checkbox-container">
              <input type="checkbox" v-model="form.is_active" />
              <span class="checkmark"></span>
              Section active
            </label>
          </div>
          
          <div class="modal-actions">
            <button type="button" @click="closeModal" class="btn btn-secondary">Annuler</button>
            <button type="submit" class="btn btn-primary" :disabled="isSaving">
              <i :class="isEdit ? 'fas fa-save' : 'fas fa-plus'"></i>
              {{ isEdit ? 'Mettre à jour' : 'Ajouter' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteModal" class="modal-backdrop">
      <div class="modal-content">
        <h3>Confirmer la suppression</h3>
        <p>Êtes-vous sûr de vouloir supprimer la section "{{ sectionToDelete?.name }}" ?</p>
        <p class="warning">Attention: Tous les produits associés à cette section devront être réaffectés.</p>
        <div class="modal-actions">
          <button @click="cancelDelete" class="btn btn-secondary">Annuler</button>
          <button @click="deleteSection" class="btn btn-danger" :disabled="isDeleting">
            <i class="fas fa-trash"></i> Supprimer
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import MenuSectionService from '@/services/MenuSectionService';
import { handleValidationErrors, scrollToFirstError } from '@/utils/errorHandler';

// State
const router = useRouter();
const toast = useToast();
const loading = ref(false);
const isSaving = ref(false);
const isDeleting = ref(false);
const error = ref(null);
const sections = ref([]);
const showModal = ref(false);
const showDeleteModal = ref(false);
const isEdit = ref(false);
const sectionToEdit = ref(null);
const sectionToDelete = ref(null);

const form = reactive({
  name: '',
  description: '',
  is_active: true
});

const errors = reactive({
  name: '',
  description: ''
});

// Méthodes
const loadMenuSections = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const result = await MenuSectionService.getAll();
    if (result.success) {
      sections.value = result.data;
      console.log("Sections chargées:", sections.value);
    } else {
      error.value = "Impossible de charger les sections de menu";
    }
  } catch (err) {
    console.error("Erreur lors du chargement des sections:", err);
    error.value = "Une erreur est survenue lors du chargement des sections";
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  // Réinitialiser le formulaire
  form.name = '';
  form.description = '';
  form.is_active = true;
  
  // Réinitialiser les erreurs
  Object.keys(errors).forEach(key => errors[key] = '');
  
  isEdit.value = false;
  sectionToEdit.value = null;
  showModal.value = true;
};

const editSection = (section) => {
  // Remplir le formulaire avec les données de la section
  form.name = section.name;
  form.description = section.description || '';
  form.is_active = section.is_active !== undefined ? section.is_active : true;
  
  // Réinitialiser les erreurs
  Object.keys(errors).forEach(key => errors[key] = '');
  
  isEdit.value = true;
  sectionToEdit.value = section;
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const validateForm = () => {
  let isValid = true;
  Object.keys(errors).forEach(key => errors[key] = '');
  
  if (!form.name || form.name.trim() === '') {
    errors.name = "Le nom de la section est requis";
    isValid = false;
  }
  
  return isValid;
};

const saveSection = async () => {
  if (!validateForm()) {
    scrollToFirstError();
    return;
  }
  
  isSaving.value = true;
  
  try {
    let result;
    
    if (isEdit.value && sectionToEdit.value) {
      result = await MenuSectionService.update(sectionToEdit.value.id, form);
    } else {
      result = await MenuSectionService.create(form);
    }
    
    if (result.success) {
      toast.success(isEdit.value 
        ? "Section mise à jour avec succès" 
        : "Section créée avec succès"
      );
      closeModal();
      loadMenuSections();
    } else {
      if (result.error) {
        handleValidationErrors(result.error, errors);
        scrollToFirstError();
      }
    }
  } catch (error) {
    console.error("Erreur lors de la sauvegarde de la section:", error);
    handleValidationErrors(error, errors);
    scrollToFirstError();
  } finally {
    isSaving.value = false;
  }
};

const confirmDeleteSection = (section) => {
  sectionToDelete.value = section;
  showDeleteModal.value = true;
};

const cancelDelete = () => {
  sectionToDelete.value = null;
  showDeleteModal.value = false;
};

const deleteSection = async () => {
  if (!sectionToDelete.value) return;
  
  isDeleting.value = true;
  
  try {
    const result = await MenuSectionService.delete(sectionToDelete.value.id);
    
    if (result.success) {
      toast.success("Section supprimée avec succès");
      cancelDelete();
      loadMenuSections();
    } else {
      toast.error(result.message || "Erreur lors de la suppression de la section");
    }
  } catch (error) {
    console.error("Erreur lors de la suppression de la section:", error);
    toast.error("Une erreur est survenue lors de la suppression");
  } finally {
    isDeleting.value = false;
  }
};

// Chargement initial
onMounted(() => {
  loadMenuSections();
});
</script>

<style scoped>
.menu-sections-page {
  padding: 20px;
  position: relative;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.loading-overlay {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 50px 0;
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

.no-sections {
  text-align: center;
  padding: 40px 0;
  color: #7f8c8d;
}

.no-sections i {
  font-size: 3rem;
  margin-bottom: 15px;
  opacity: 0.5;
}

.no-sections .hint {
  margin: 10px 0 20px;
  color: #95a5a6;
}

.sections-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.section-card {
  border: 1px solid #eee;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.section-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.section-info {
  padding: 15px;
  flex-grow: 1;
}

.section-info h3 {
  margin: 0 0 10px;
  font-size: 1.2rem;
}

.description {
  color: #666;
  margin-bottom: 15px;
  font-size: 0.9rem;
  line-height: 1.4;
}

.no-description {
  color: #aaa;
  font-style: italic;
  margin-bottom: 15px;
  font-size: 0.9rem;
}

.section-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
}

.products-count {
  background-color: #f8f9fa;
  padding: 3px 8px;
  border-radius: 4px;
  color: #555;
}

.status {
  padding: 3px 8px;
  border-radius: 4px;
  font-weight: 500;
}

.status.active {
  background-color: #d4edda;
  color: #155724;
}

.section-actions {
  display: flex;
  border-top: 1px solid #eee;
}

.section-actions button {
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

/* Modal styles */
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
  width: 500px;
  max-width: 90%;
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #eee;
}

.form-group {
  margin-bottom: 20px;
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
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color: #3498db;
  outline: none;
  box-shadow: 0 0 0 2px rgba(52, 152, 219, 0.2);
}

.has-error {
  border-color: #f44336;
}

.error-message {
  color: #f44336;
  font-size: 0.9rem;
  margin-top: 5px;
}

.checkbox-group {
  margin-top: 5px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox-container input {
  margin-right: 8px;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.warning {
  color: #e74c3c;
  font-size: 0.9rem;
  margin: 10px 0;
}

/* Buttons */
.btn {
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  border: none;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.btn i {
  font-size: 0.9rem;
}

.btn-primary {
  background-color: #3498db;
  color: white;
}

.btn-primary:hover {
  background-color: #2980b9;
}

.btn-secondary {
  background-color: #f1f1f1;
  color: #333;
}

.btn-secondary:hover {
  background-color: #e5e5e5;
}

.btn-danger {
  background-color: #e74c3c;
  color: white;
}

.btn-danger:hover {
  background-color: #c0392b;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style> 