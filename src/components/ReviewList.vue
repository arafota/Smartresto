<template>
  <div class="review-list">
    <h2 class="review-list-title">{{ title || 'Avis clients' }}</h2>
    
    <!-- États de chargement et d'erreur -->
    <transition name="fade" mode="out-in">
      <div v-if="loading" class="loading-container" key="loading">
        <div class="spinner"></div>
        <p>Chargement des avis...</p>
      </div>
      
      <div v-else-if="error" class="error-container" key="error">
        <p class="error-message">{{ error }}</p>
        <button @click="loadReviews()" class="retry-button">Réessayer</button>
      </div>
      
      <div v-else-if="reviews.length === 0" class="empty-state" key="empty">
        <div class="empty-icon">🔍</div>
        <p>Aucun avis trouvé.</p>
        <p class="empty-hint">Essayez de modifier les filtres pour voir plus de résultats.</p>
      </div>
      
      <div v-else class="reviews-container" key="reviews">
        <transition-group name="list" tag="div" class="reviews-list">
          <div v-for="(review, index) in reviews" :key="review.id" 
               class="review-card"
               :style="{ animationDelay: `${index * 0.1}s` }">
            <div class="review-header">
              <div class="review-rating-container">
                <div class="rating">
                  <span v-for="i in 5" :key="i" 
                        :class="i <= review.rating ? 'star-filled' : 'star-empty'">
                    ★
                  </span>
                </div>
                <span class="rating-value">{{ review.rating }}/5</span>
                <span v-if="review.featured" class="featured-badge">
                  Mis en avant
                </span>
              </div>
              
              <div class="admin-actions" v-if="isAdmin">
                <button @click="toggleFeatured(review)"
                        class="action-button featured-button"
                        :title="review.featured ? 'Retirer mise en avant' : 'Mettre en avant'">
                  {{ review.featured ? '⭐ Retiré' : '☆ Mettre en avant' }}
                </button>
                <button @click="showRespondModal(review)"
                        class="action-button respond-button"
                        :title="review.response ? 'Modifier réponse' : 'Répondre'">
                  {{ review.response ? '✏️ Modifier' : '💬 Répondre' }}
                </button>
                <button @click="deleteReview(review)"
                        class="action-button delete-button"
                        title="Supprimer cet avis">
                  🗑️ Supprimer
                </button>
              </div>
            </div>
            
            <div class="review-content">
              <h3 class="review-title">{{ review.title || 'Avis' }}</h3>
              <p class="review-comment">{{ review.comment }}</p>
              <div class="review-meta">
                <span class="review-author">{{ review.customer_name || 'Client' }}</span>
                <span class="review-date">{{ formatDate(review.created_at) }}</span>
              </div>
            </div>
            
            <!-- Réponse (si existante) -->
            <transition name="slide-fade">
              <div v-if="review.response" class="review-response">
                <p class="response-text">{{ review.response }}</p>
                <div class="response-meta">
                  <span class="response-author">{{ review.responder_name || 'La direction' }}</span>
                </div>
              </div>
            </transition>
          </div>
        </transition-group>
      </div>
    </transition>
    
    <!-- Pagination -->
    <transition name="fade">
      <div v-if="totalPages > 1 && !loading && !error" class="pagination">
        <button @click="changePage(currentPage - 1)" 
                :disabled="currentPage === 1"
                class="pagination-button prev-button"
                :class="currentPage === 1 ? 'disabled' : ''">
          &laquo; Précédent
        </button>
        
        <button v-for="page in paginationRange" :key="page"
                @click="typeof page === 'number' ? changePage(page) : null"
                class="pagination-button page-button"
                :class="[
                  currentPage === page ? 'active' : '',
                  page === '...' ? 'dots' : ''
                ]">
          {{ page }}
        </button>
        
        <button @click="changePage(currentPage + 1)"
                :disabled="currentPage === totalPages"
                class="pagination-button next-button"
                :class="currentPage === totalPages ? 'disabled' : ''">
          Suivant &raquo;
        </button>
      </div>
    </transition>
    
    <!-- Modal pour répondre à un avis -->
    <transition name="modal">
      <div v-if="showModal" class="modal-overlay" @click.self="closeModal">
        <div class="modal-container">
          <div class="modal-header">
            <h3 class="modal-title">Répondre à l'avis</h3>
            <button @click="closeModal" class="modal-close">&times;</button>
          </div>
          
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Votre réponse</label>
              <textarea v-model="responseForm.response" rows="4" 
                        class="form-textarea"
                        placeholder="Saisissez votre réponse ici..."></textarea>
            </div>
            
            <div class="form-group">
              <label class="form-label">Votre nom</label>
              <input v-model="responseForm.responder_name" type="text" 
                     class="form-input"
                     placeholder="La direction">
            </div>
          </div>
          
          <div class="modal-footer">
            <button @click="closeModal" 
                    class="modal-button cancel-button">
              Annuler
            </button>
            <button @click="submitResponse" 
                    class="modal-button submit-button">
              Envoyer
            </button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, defineProps, defineExpose } from 'vue';
import reviewService from '@/services/review.service';
import { useToast } from 'vue-toastification';

const toast = useToast();

// Props
const props = defineProps({
  restaurantId: {
    type: [Number, String],
    default: null
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  perPage: {
    type: Number,
    default: 5
  }
});

// État
const reviews = ref([]);
const loading = ref(false);
const error = ref(null);
const currentPage = ref(1);
const totalReviews = ref(0);
const totalPages = ref(1);
const showModal = ref(false);
const selectedReview = ref(null);
const responseForm = ref({
  response: '',
  responder_name: 'La direction'
});

// Pagination
const paginationRange = computed(() => {
  const range = [];
  const maxVisible = 5;
  
  if (totalPages.value <= maxVisible) {
    for (let i = 1; i <= totalPages.value; i++) {
      range.push(i);
    }
  } else {
    const leftOffset = Math.floor(maxVisible / 2);
    const rightOffset = maxVisible - leftOffset - 1;
    
    if (currentPage.value <= leftOffset) {
      for (let i = 1; i <= maxVisible - 1; i++) {
        range.push(i);
      }
      range.push('...');
      range.push(totalPages.value);
    } else if (currentPage.value > totalPages.value - rightOffset) {
      range.push(1);
      range.push('...');
      for (let i = totalPages.value - maxVisible + 2; i <= totalPages.value; i++) {
        range.push(i);
      }
    } else {
      range.push(1);
      range.push('...');
      for (let i = currentPage.value - 1; i <= currentPage.value + 1; i++) {
        range.push(i);
      }
      range.push('...');
      range.push(totalPages.value);
    }
  }
  
  return range;
});

// Méthodes
const loadReviews = async (filters = {}) => {
  loading.value = true;
  error.value = null;
  
  try {
    const params = {
      page: currentPage.value,
      per_page: props.perPage,
      ...filters
    };
    
    if (props.restaurantId) {
      params.restaurant_id = props.restaurantId;
    }
    
    const response = await reviewService.getAll(params);
    reviews.value = response.data || [];
    totalReviews.value = response.total || 0;
    totalPages.value = Math.ceil(totalReviews.value / props.perPage);
  } catch (err) {
    console.error('Erreur lors du chargement des avis:', err);
    error.value = 'Une erreur est survenue lors du chargement des avis.';
    toast.error('Erreur lors du chargement des avis');
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  loadReviews();
};

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

const toggleFeatured = async (review) => {
  try {
    await reviewService.toggleFeatured(review.id);
    review.featured = !review.featured;
    toast.success(review.featured ? 'Avis mis en avant' : 'Avis retiré des mises en avant');
  } catch (err) {
    console.error('Erreur lors de la modification du statut:', err);
    toast.error('Erreur lors de la modification du statut');
  }
};

const showRespondModal = (review) => {
  selectedReview.value = review;
  responseForm.value = {
    response: review.response || '',
    responder_name: review.responder_name || 'La direction'
  };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
  selectedReview.value = null;
  responseForm.value = {
    response: '',
    responder_name: 'La direction'
  };
};

const submitResponse = async () => {
  if (!selectedReview.value) return;
  
  try {
    await reviewService.respond(selectedReview.value.id, responseForm.value);
    selectedReview.value.response = responseForm.value.response;
    selectedReview.value.responder_name = responseForm.value.responder_name;
    toast.success('Réponse enregistrée avec succès');
    closeModal();
  } catch (err) {
    console.error('Erreur lors de l\'enregistrement de la réponse:', err);
    toast.error('Erreur lors de l\'enregistrement de la réponse');
  }
};

const deleteReview = async (review) => {
  if (!confirm('Êtes-vous sûr de vouloir supprimer cet avis ?')) return;
  
  try {
    await reviewService.delete(review.id);
    reviews.value = reviews.value.filter(r => r.id !== review.id);
    toast.success('Avis supprimé avec succès');
  } catch (err) {
    console.error('Erreur lors de la suppression de l\'avis:', err);
    toast.error('Erreur lors de la suppression de l\'avis');
  }
};

// Observateurs
watch(() => currentPage.value, () => {
  loadReviews();
});

watch(() => props.restaurantId, () => {
  currentPage.value = 1;
  loadReviews();
});

// Lifecycle hooks
onMounted(() => {
  loadReviews();
});

// Exposer la méthode loadReviews
defineExpose({
  loadReviews
});
</script>

<style scoped>
.review-list {
  margin-top: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.review-list-title {
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 20px;
  color: #2c3e50;
  border-bottom: 2px solid #e67e22;
  padding-bottom: 8px;
  display: inline-block;
}

/* Loading state */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 0;
  color: #6c757d;
}

.spinner {
  border: 4px solid rgba(230, 126, 34, 0.1);
  border-radius: 50%;
  border-top: 4px solid #e67e22;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 15px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Error state */
.error-container {
  background-color: #fff5f5;
  border-left: 4px solid #e53e3e;
  padding: 20px;
  border-radius: 8px;
  margin: 20px 0;
  text-align: center;
}

.error-message {
  color: #e53e3e;
  margin-bottom: 12px;
  font-weight: 500;
}

.retry-button {
  background-color: #e53e3e;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
}

.retry-button:hover {
  background-color: #c53030;
}

/* Empty state */
.empty-state {
  background-color: #f8fafc;
  border: 1px dashed #cbd5e0;
  border-radius: 8px;
  padding: 40px 20px;
  text-align: center;
  color: #64748b;
}

.empty-icon {
  font-size: 2.5rem;
  margin-bottom: 15px;
}

.empty-hint {
  font-size: 0.9rem;
  margin-top: 8px;
  color: #94a3b8;
}

/* Reviews container */
.reviews-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: all 0.3s ease;
  border: 1px solid #e2e8f0;
}

.review-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.review-header {
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  border-bottom: 1px solid #f1f5f9;
  background-color: #f8fafc;
}

.review-rating-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.rating {
  display: inline-flex;
  font-size: 1.25rem;
  line-height: 1;
}

.star-filled {
  color: #f59e0b;
}

.star-empty {
  color: #d1d5db;
}

.rating-value {
  font-weight: 600;
  color: #334155;
}

.featured-badge {
  background-color: #fef3c7;
  color: #d97706;
  font-size: 0.75rem;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 9999px;
  margin-left: 8px;
}

.admin-actions {
  display: flex;
  gap: 8px;
}

.action-button {
  background: none;
  border: 1px solid #e2e8f0;
  padding: 6px 10px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
  white-space: nowrap;
}

.featured-button {
  color: #d97706;
}

.featured-button:hover {
  background-color: #fef3c7;
  border-color: #f59e0b;
}

.respond-button {
  color: #2563eb;
}

.respond-button:hover {
  background-color: #eff6ff;
  border-color: #3b82f6;
}

.delete-button {
  color: #dc2626;
}

.delete-button:hover {
  background-color: #fee2e2;
  border-color: #ef4444;
}

.review-content {
  padding: 20px;
}

.review-title {
  font-weight: 600;
  font-size: 1.1rem;
  margin-bottom: 8px;
  color: #1e293b;
}

.review-comment {
  color: #334155;
  line-height: 1.5;
  margin-bottom: 12px;
}

.review-meta {
  display: flex;
  gap: 10px;
  font-size: 0.85rem;
  color: #64748b;
}

.review-author {
  font-weight: 500;
}

.review-date {
  position: relative;
  padding-left: 12px;
}

.review-date::before {
  content: '';
  position: absolute;
  left: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background-color: #cbd5e0;
}

.review-response {
  margin-top: 0;
  background-color: #f0f9ff;
  padding: 15px 20px;
  border-top: 1px solid #e0f2fe;
}

.response-text {
  color: #0c4a6e;
  font-style: italic;
  line-height: 1.5;
  margin-bottom: 8px;
}

.response-meta {
  font-size: 0.85rem;
  color: #0369a1;
}

.response-author {
  font-weight: 500;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 30px;
  gap: 6px;
}

.pagination-button {
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  background-color: white;
  border-radius: 6px;
  color: #334155;
  cursor: pointer;
  transition: all 0.2s;
}

.pagination-button:hover:not(.disabled, .dots) {
  background-color: #f8fafc;
  border-color: #cbd5e0;
}

.page-button.active {
  background-color: #e67e22;
  border-color: #e67e22;
  color: white;
  font-weight: 600;
}

.pagination-button.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-button.dots {
  cursor: default;
}

/* Modal */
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
  z-index: 50;
  padding: 20px;
}

.modal-container {
  background-color: white;
  width: 100%;
  max-width: 500px;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
}

.modal-header {
  padding: 15px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
  background-color: #f8fafc;
}

.modal-title {
  font-weight: 600;
  color: #1e293b;
}

.modal-close {
  background: none;
  border: none;
  font-size: 1.5rem;
  line-height: 1;
  color: #64748b;
  cursor: pointer;
  padding: 0;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-label {
  display: block;
  font-weight: 500;
  margin-bottom: 8px;
  color: #334155;
}

.form-textarea, .form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #cbd5e0;
  border-radius: 6px;
  background-color: white;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-textarea:focus, .form-input:focus {
  outline: none;
  border-color: #e67e22;
  box-shadow: 0 0 0 3px rgba(230, 126, 34, 0.1);
}

.modal-footer {
  padding: 15px 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  border-top: 1px solid #e2e8f0;
  background-color: #f8fafc;
}

.modal-button {
  padding: 8px 16px;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-button {
  background-color: white;
  border: 1px solid #cbd5e0;
  color: #475569;
}

.cancel-button:hover {
  background-color: #f1f5f9;
}

.submit-button {
  background-color: #e67e22;
  border: 1px solid #e67e22;
  color: white;
}

.submit-button:hover {
  background-color: #d35400;
  border-color: #d35400;
}

/* Responsive */
@media (max-width: 768px) {
  .review-header {
    flex-direction: column;
    gap: 15px;
  }
  
  .admin-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  
  .pagination {
    flex-wrap: wrap;
  }
}

/* Animation des reviews */
.reviews-list {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.review-card {
  animation: fadeInUp 0.6s ease both;
}

@keyframes fadeInUp {
  0% {
    opacity: 0;
    transform: translateY(20px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Transitions */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateY(30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}

.list-move {
  transition: transform 0.5s ease;
}

.slide-fade-enter-active {
  transition: all 0.3s ease-out;
}

.slide-fade-leave-active {
  transition: all 0.3s cubic-bezier(1, 0.5, 0.8, 1);
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  transform: translateY(-10px);
  opacity: 0;
}

.modal-enter-active,
.modal-leave-active {
  transition: all 0.3s ease;
}

.modal-enter-from {
  opacity: 0;
  transform: scale(1.1);
}

.modal-leave-to {
  opacity: 0;
  transform: scale(0.9);
}
</style> 