<template>
  <div class="reviews-page">
    <h1 class="page-title">Avis Clients</h1>
    
    <div class="top-actions">
      <button class="add-review-button" @click="showAddReviewForm = true">
        <span class="add-icon">+</span> Ajouter un avis
      </button>
      <button class="analyze-button" @click="analyzeSelectedReviews" :disabled="!selectedReviews.length">
        <span class="analyze-icon">🔍</span> Analyser les avis sélectionnés
      </button>
    </div>
    
    <div class="filters-container">
      <div class="filter-group">
        <label for="restaurantFilter">Restaurant:</label>
        <select id="restaurantFilter" v-model="filters.restaurant_id" @change="applyFilters">
          <option value="">Tous</option>
          <option v-for="restaurant in restaurants" :key="restaurant?.id || index" :value="restaurant?.id">
            {{ restaurant?.name || 'Restaurant sans nom' }}
          </option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="ratingFilter">Note minimum:</label>
        <select id="ratingFilter" v-model="filters.rating" @change="applyFilters">
          <option value="">Tous</option>
          <option value="1">1 étoile</option>
          <option value="2">2 étoiles</option>
          <option value="3">3 étoiles</option>
          <option value="4">4 étoiles</option>
          <option value="5">5 étoiles</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="featuredFilter">Avis mis en avant:</label>
        <select id="featuredFilter" v-model="filters.featured" @change="applyFilters">
          <option value="">Tous</option>
          <option value="true">Mis en avant</option>
          <option value="false">Non mis en avant</option>
        </select>
      </div>
      
      <div class="filter-group">
        <label for="respondedFilter">Avec réponse:</label>
        <select id="respondedFilter" v-model="filters.responded" @change="applyFilters">
          <option value="">Tous</option>
          <option value="true">Avec réponse</option>
          <option value="false">Sans réponse</option>
        </select>
      </div>
      
      <button class="reset-button" @click="resetFilters">
        <span class="reset-icon">↻</span> Réinitialiser
      </button>
    </div>
    
    <div class="applied-filters-container" v-if="hasFilters">
      <p class="applied-filters-title">Filtres appliqués:</p>
      <div class="filter-tags">
        <div v-for="(value, key) in appliedFilters" :key="key" class="filter-tag">
          {{ getFilterLabel(key, value) }}
          <button @click="removeFilter(key)" class="remove-filter">×</button>
        </div>
      </div>
    </div>
    
    <ReviewList 
      :filters="filters" 
      ref="reviewList"
      @review-selected="handleReviewSelection"
      @review-responded="handleReviewResponse"
    />
    
    <!-- Modal pour ajouter un avis -->
    <transition name="fade">
      <div v-if="showAddReviewForm" class="modal-overlay" @click.self="showAddReviewForm = false">
        <div class="modal-content">
          <ReviewForm 
            :restaurantId="selectedRestaurantId" 
            @submitted="onReviewSubmitted" 
            @cancel="showAddReviewForm = false" 
          />
        </div>
      </div>
    </transition>
    
    <transition name="fade">
      <button 
        v-if="showBackToTop" 
        @click="scrollToTop" 
        class="back-to-top"
        aria-label="Retour en haut"
      >
        ↑
      </button>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import ReviewList from '../components/ReviewList.vue';
import ReviewForm from '../components/ReviewForm.vue';
import restaurantService from '../services/restaurant.service';
import customerService from '@/services/customer.service';
import reviewService from '@/services/review.service';
import axios from 'axios';
import { useToast } from 'vue-toastification';

const toast = useToast();
const reviewList = ref(null);
const restaurants = ref([]);
const filters = ref({
  restaurant_id: '',
  rating: '',
  featured: '',
  responded: ''
});
const showBackToTop = ref(false);
const showAddReviewForm = ref(false);
const selectedReviews = ref([]);
const analysisResults = ref({});

const appliedFilters = computed(() => {
  return Object.entries(filters.value)
    .filter(([, value]) => value !== '')
    .reduce((obj, [key, value]) => {
      obj[key] = value;
      return obj;
    }, {});
});

const hasFilters = computed(() => Object.values(appliedFilters.value).length > 0);

// Récupérer l'ID du restaurant sélectionné pour le formulaire d'ajout d'avis
const selectedRestaurantId = computed(() => {
  // Si un restaurant est sélectionné dans les filtres, l'utiliser
  if (filters.value.restaurant_id) {
    return filters.value.restaurant_id;
  }
  
  // Sinon, utiliser le premier restaurant de la liste s'il y en a un
  if (restaurants.value.length > 0 && restaurants.value[0]?.id) {
    return restaurants.value[0].id;
  }
  
  // Sinon, utiliser une valeur par défaut
  return 1;
});

// Gestion du défilement
function handleScroll() {
  showBackToTop.value = window.pageYOffset > 300;
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}

async function loadRestaurants() {
  try {
    const response = await restaurantService.getAll();
    restaurants.value = response.data;
  } catch (error) {
    console.error('Erreur lors du chargement des restaurants:', error);
  }
}

function applyFilters() {
  if (reviewList.value) {
    // Normaliser les valeurs avant de les passer
    const normalizedFilters = {};
    
    // Convertir les chaînes empty en valeurs null
    Object.entries(filters.value).forEach(([key, value]) => {
      if (value !== '') {
        // Convertir les valeurs 'true'/'false' en booléens pour featured et responded
        if (key === 'featured' || key === 'responded') {
          normalizedFilters[key] = value === 'true';
        } 
        // Convertir restaurant_id en nombre si c'est possible
        else if (key === 'restaurant_id' && !isNaN(value)) {
          normalizedFilters[key] = Number(value);
        }
        // Convertir rating en nombre
        else if (key === 'rating' && !isNaN(value)) {
          normalizedFilters[key] = Number(value);
        }
        // Tous les autres cas
        else {
          normalizedFilters[key] = value;
        }
      }
    });
    
    console.log('Application des filtres normalisés:', normalizedFilters);
    reviewList.value.loadReviews(normalizedFilters);
  }
}

function resetFilters() {
  filters.value = {
    restaurant_id: '',
    rating: '',
    featured: '',
    responded: ''
  };
  applyFilters();
}

function removeFilter(key) {
  filters.value[key] = '';
  applyFilters();
}

function getFilterLabel(key, value) {
  let restaurant;
  
  switch (key) {
    case 'restaurant_id':
      restaurant = restaurants.value.find(r => r && r.id == value);
      return `Restaurant: ${restaurant && restaurant.name ? restaurant.name : 'Inconnu'}`;
    case 'rating':
      return `Note minimum: ${value} étoile${value > 1 ? 's' : ''}`;
    case 'featured':
      return `Mis en avant: ${value === 'true' ? 'Oui' : 'Non'}`;
    case 'responded':
      return `Avec réponse: ${value === 'true' ? 'Oui' : 'Non'}`;
    default:
      if (!value) return `${key}: Non défini`;
      return `${key}: ${value}`;
  }
}

// eslint-disable-next-line no-unused-vars
function onReviewSubmitted(review) {
  showAddReviewForm.value = false;
  
  // Recharger la liste des avis après la soumission
  if (reviewList.value) {
    reviewList.value.loadReviews();
  }
}

// Gestion de la sélection des avis
function handleReviewSelection(reviews) {
  selectedReviews.value = reviews;
}

// Gestion des réponses aux avis
async function handleReviewResponse({ reviewId, response }) {
  try {
    await reviewService.respond(reviewId, {
      response,
      responder_name: 'Gérant du restaurant'
    });
    // Recharger la liste des avis après la réponse
    if (reviewList.value) {
      reviewList.value.loadReviews();
    }
  } catch (error) {
    console.error('Erreur lors de la réponse à l\'avis:', error);
  }
}

// Analyse des avis sélectionnés
async function analyzeSelectedReviews() {
  try {
    const analysisPromises = selectedReviews.value.map(reviewId => 
      reviewService.analyze(reviewId)
    );
    
    const results = await Promise.all(analysisPromises);
    
    // Stocker les résultats d'analyse
    results.forEach((result, index) => {
      analysisResults.value[selectedReviews.value[index]] = result;
    });
    
    // Afficher les résultats
    console.log('Résultats de l\'analyse:', analysisResults.value);
    
    // Mettre à jour l'interface pour afficher les résultats
    if (reviewList.value) {
      reviewList.value.updateAnalysisResults(analysisResults.value);
    }
  } catch (error) {
    console.error('Erreur lors de l\'analyse des avis:', error);
  }
}

onMounted(async () => {
  try {
    // Vérifier la connexion au backend
    console.log('🔄 Vérification de la connexion au backend...');
    const testResponse = await axios.get('/health');
    console.log('✅ Backend accessible:', testResponse.data);

    // Initialiser le tenant_id
    await customerService.initValidTenantId();
    console.log('✅ Tenant ID initialisé pour ReviewsPage');

    // Charger les restaurants
    await loadRestaurants();
    console.log('✅ Restaurants chargés');

    // Charger les avis via le composant ReviewList
    if (reviewList.value) {
      reviewList.value.loadReviews();
    }
    console.log('✅ Avis chargés');

    console.log('valid_tenant_id:', localStorage.getItem('valid_tenant_id'));
    console.log('active_tenant:', localStorage.getItem('active_tenant'));
  } catch (error) {
    console.error('❌ Erreur lors de l\'initialisation:', error);
    if (error.response) {
      console.error('📡 Détails de l\'erreur:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.config.url,
        method: error.config.method
      });
    }
    toast.error('Impossible de se connecter au serveur. Veuillez vérifier que le backend est en cours d\'exécution.');
  }
  
  window.addEventListener('scroll', handleScroll);
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>
.reviews-page {
  padding: 30px;
  max-width: 1200px;
  margin: 0 auto;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.top-actions {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.add-review-button {
  background-color: #e67e22;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.3s ease;
}

.add-review-button:hover {
  background-color: #d35400;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.add-icon {
  font-size: 1.1rem;
  font-weight: bold;
}

.analyze-button {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.analyze-button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.analyze-icon {
  font-size: 1.2rem;
}

.page-title {
  margin-bottom: 25px;
  color: #2c3e50;
  font-size: 2.2rem;
  font-weight: 600;
  border-bottom: 3px solid #e67e22;
  padding-bottom: 10px;
  display: inline-block;
}

.filters-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 25px;
  padding: 20px;
  background-color: #f8f9fa;
  border-radius: 12px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  border-left: 5px solid #e67e22;
}

.filter-group {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  flex: 1;
}

.filter-group label {
  margin-bottom: 8px;
  font-weight: 500;
  color: #2c3e50;
  font-size: 0.95rem;
}

.filter-group select {
  padding: 10px 12px;
  border: 1px solid #e1e1e1;
  border-radius: 8px;
  background-color: white;
  font-size: 0.95rem;
  transition: all 0.2s ease;
  color: #333;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.075);
}

.filter-group select:focus {
  border-color: #e67e22;
  outline: none;
  box-shadow: 0 0 0 3px rgba(230, 126, 34, 0.2);
}

.reset-button {
  align-self: flex-end;
  padding: 10px 16px;
  background-color: #e67e22;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: auto;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 5px;
}

.reset-icon {
  font-size: 1.1rem;
}

.reset-button:hover {
  background-color: #d35400;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.reset-button:active {
  transform: translateY(0);
}

.applied-filters-container {
  margin-bottom: 25px;
  background-color: #fff8e1;
  padding: 15px 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.04);
}

.applied-filters-title {
  font-weight: 500;
  color: #795548;
  margin-bottom: 10px;
}

.filter-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.filter-tag {
  display: flex;
  align-items: center;
  background-color: #fff;
  border-radius: 20px;
  padding: 6px 14px;
  font-size: 0.9rem;
  border: 1px solid #e67e22;
  color: #e67e22;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.filter-tag:hover {
  background-color: #fff4e6;
}

.remove-filter {
  background: none;
  border: none;
  color: #e67e22;
  font-size: 1.2rem;
  margin-left: 8px;
  cursor: pointer;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.remove-filter:hover {
  color: #d35400;
  transform: scale(1.2);
}

.back-to-top {
  position: fixed;
  bottom: 30px;
  right: 30px;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: #e67e22;
  color: white;
  font-size: 24px;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  z-index: 10;
  transition: all 0.3s ease;
}

.back-to-top:hover {
  background-color: #d35400;
  transform: translateY(-5px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.2);
}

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

.modal-content {
  width: 100%;
  max-width: 600px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s, transform 0.3s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (max-width: 768px) {
  .reviews-page {
    padding: 15px;
  }
  
  .page-title {
    font-size: 1.8rem;
  }
  
  .filters-container {
    flex-direction: column;
    gap: 15px;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .reset-button {
    align-self: center;
    width: 100%;
    margin-top: 10px;
  }
  
  .back-to-top {
    bottom: 20px;
    right: 20px;
    width: 40px;
    height: 40px;
    font-size: 20px;
  }
}
</style> 