<template>
  <div class="restaurants-page">
    <!-- Notification pour indiquer que des données fictives sont utilisées -->
    <div v-if="!useRealData" class="data-mode-notification">
      <div class="notification-content">
        <i class="fas fa-database notification-icon"></i>
        <div>
          <strong>Mode démo actif</strong>
          <p>Utilisation de données fictives pour la démonstration</p>
        </div>
        <button @click="toggleDataMode" class="toggle-mode-btn">
          Tester avec l'API
        </button>
      </div>
    </div>

    <!-- Vue liste -->
    <div>
      <header class="page-header">
        <div class="header-content">
          <h1>Gestion des Restaurants</h1>
          <div class="actions">
            <button class="action-button" @click="refreshData" :class="{ 'loading': isLoading }">
              <font-awesome-icon icon="sync" />
              <span>Actualiser</span>
            </button>
            <button class="action-button primary" @click="openAddRestaurantModal">
              <font-awesome-icon icon="plus" />
              <span>Ajouter un restaurant</span>
            </button>
          </div>
        </div>
      </header>

      <div class="restaurants-container">
        <!-- Filtre et recherche -->
        <div class="filter-bar">
          <div class="search-box">
            <font-awesome-icon icon="search" />
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="Rechercher un restaurant..." 
              @input="filterRestaurants"
            />
          </div>
          <div class="filters">
            <div class="filter">
              <label>Statut</label>
              <select v-model="statusFilter" @change="filterRestaurants">
                <option value="all">Tous</option>
                <option value="active">Actifs</option>
                <option value="inactive">Inactifs</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Liste des restaurants -->
        <div class="restaurants-grid" v-if="filteredRestaurants.length > 0">
          <div 
            v-for="restaurant in filteredRestaurants" 
            :key="restaurant.id" 
            class="restaurant-card"
            :class="{ 
              'inactive': restaurant.status === 'inactive',
              'new-restaurant': restaurant.isNew 
            }"
          >
            <div class="restaurant-header">
              <div class="restaurant-logo" :style="{ backgroundColor: getRestaurantColor(restaurant.name) }">
                {{ getRestaurantInitials(restaurant.name) }}
              </div>
              <div class="restaurant-status" :class="restaurant.status">
                {{ restaurant.status === 'active' ? 'Actif' : 'Inactif' }}
              </div>
              <div v-if="restaurant.isNew" class="new-badge">
                Nouveau
              </div>
            </div>
            <div class="restaurant-body">
              <h3>{{ restaurant.name }}</h3>
              <p class="restaurant-address">
                <font-awesome-icon icon="map-marker-alt" />
                {{ restaurant.address }}
              </p>
              <p class="restaurant-contact">
                <font-awesome-icon icon="envelope" />
                {{ restaurant.email }}
              </p>
              <p class="restaurant-contact">
                <font-awesome-icon icon="phone" />
                {{ restaurant.phone }}
              </p>
            </div>
            <div class="restaurant-footer">
              <button class="restaurant-action" @click="viewRestaurant(restaurant)">
                <font-awesome-icon icon="eye" />
                <span>Voir</span>
              </button>
              <button class="restaurant-action" @click="editRestaurant(restaurant)">
                <font-awesome-icon icon="edit" />
                <span>Éditer</span>
              </button>
              <button class="restaurant-action warning" @click="confirmDeleteRestaurant(restaurant)">
                <font-awesome-icon icon="trash-alt" />
              </button>
            </div>
          </div>
        </div>

        <!-- Message si aucun résultat -->
        <div class="no-results" v-else>
          <font-awesome-icon icon="search" size="3x" />
          <h3>Aucun restaurant trouvé</h3>
          <p>Essayez de modifier vos critères de recherche ou ajoutez un nouveau restaurant.</p>
        </div>
      </div>
    </div>

    <!-- Modal d'ajout/édition de restaurant -->
    <div class="restaurant-modal" v-if="showAddRestaurantModal">
      <div class="modal-overlay" @click="cancelRestaurantModal"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ isEditMode ? 'Modifier le restaurant' : 'Ajouter un restaurant' }}</h2>
          <button class="close-btn" @click="cancelRestaurantModal">
            <font-awesome-icon icon="times" />
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="restaurant-name">Nom du restaurant</label>
            <input 
              id="restaurant-name" 
              type="text" 
              v-model="restaurantForm.name" 
              placeholder="Ex: Le Gourmet Français"
              required
            />
          </div>
          <div class="form-group">
            <label for="restaurant-address">Adresse</label>
            <input 
              id="restaurant-address" 
              type="text" 
              v-model="restaurantForm.address" 
              placeholder="Ex: 123 Rue de la Gastronomie, Paris"
              required
            />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="restaurant-email">Email</label>
              <input 
                id="restaurant-email" 
                type="email" 
                v-model="restaurantForm.email" 
                placeholder="Ex: contact@restaurant.com"
                required
              />
            </div>
            <div class="form-group">
              <label for="restaurant-phone">Téléphone</label>
              <input 
                id="restaurant-phone" 
                type="tel" 
                v-model="restaurantForm.phone" 
                placeholder="Ex: +33 1 23 45 67 89"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label for="restaurant-status">Statut</label>
            <select id="restaurant-status" v-model="restaurantForm.status">
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
          <div class="form-group">
            <label for="restaurant-description">Description</label>
            <textarea 
              id="restaurant-description" 
              v-model="restaurantForm.description" 
              placeholder="Description du restaurant..."
              rows="3"
            ></textarea>
          </div>
          <div class="form-group">
            <label for="restaurant-slug">Slug (URL)</label>
            <div class="slug-input-group">
              <input 
                id="restaurant-slug" 
                type="text" 
                v-model="restaurantForm.slug" 
                placeholder="Ex: le-gourmet-francais"
                required
              />
              <button 
                type="button" 
                class="generate-slug-btn"
                @click="generateSlug"
                title="Générer le slug à partir du nom"
              >
                <font-awesome-icon icon="sync" />
              </button>
            </div>
            <span class="help-text">Utilisé dans l'URL du restaurant (lettres minuscules, tirets)</span>
          </div>
          <div class="form-group">
            <label for="restaurant-domain">Domaine</label>
            <input 
              id="restaurant-domain" 
              type="text" 
              v-model="restaurantForm.domain" 
              placeholder="Ex: legourmetfrancais.com"
            />
          </div>
          <div class="form-group">
            <label for="restaurant-logo">Logo (URL)</label>
            <input 
              id="restaurant-logo" 
              type="url" 
              v-model="restaurantForm.logo" 
              placeholder="Ex: https://example.com/logo.png"
            />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="restaurant-city">Ville</label>
              <input 
                id="restaurant-city" 
                type="text" 
                v-model="restaurantForm.city" 
                placeholder="Ex: Paris"
                required
              />
            </div>
            <div class="form-group">
              <label for="restaurant-state">Région</label>
              <input 
                id="restaurant-state" 
                type="text" 
                v-model="restaurantForm.state" 
                placeholder="Ex: Île-de-France"
              />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label for="restaurant-zip">Code postal</label>
              <input 
                id="restaurant-zip" 
                type="text" 
                v-model="restaurantForm.zip" 
                placeholder="Ex: 75001"
                required
              />
            </div>
            <div class="form-group">
              <label for="restaurant-country">Pays</label>
              <input 
                id="restaurant-country" 
                type="text" 
                v-model="restaurantForm.country" 
                placeholder="Ex: France"
                required
              />
            </div>
          </div>
          <div class="form-group">
            <label for="restaurant-cuisine">Type de cuisine</label>
            <select 
              id="restaurant-cuisine" 
              v-model="restaurantForm.cuisine_type" 
              required
            >
              <option value="">Sélectionnez un type de cuisine</option>
              <option value="french">Française</option>
              <option value="italian">Italienne</option>
              <option value="japanese">Japonaise</option>
              <option value="chinese">Chinoise</option>
              <option value="indian">Indienne</option>
              <option value="mexican">Mexicaine</option>
              <option value="american">Américaine</option>
              <option value="mediterranean">Méditerranéenne</option>
              <option value="fusion">Fusion</option>
              <option value="other">Autre</option>
            </select>
          </div>
          <div class="form-group">
            <label>Heures d'ouverture</label>
            <div class="opening-hours-grid">
              <div v-for="day in daysOfWeek" 
                   :key="day.key" 
                   class="opening-hours-day">
                <label>{{ day.label }}</label>
                <div class="time-inputs">
                  <input 
                    type="time" 
                    v-model="restaurantForm.opening_hours[day.key].open"
                    required
                  />
                  <span>à</span>
                  <input 
                    type="time" 
                    v-model="restaurantForm.opening_hours[day.key].close"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="cancelRestaurantModal">Annuler</button>
          <button 
            class="save-btn" 
            @click="saveRestaurant" 
            :disabled="isSaving || !isFormValid"
          >
            <font-awesome-icon v-if="isSaving" icon="circle-notch" spin />
            <span v-else>{{ isEditMode ? 'Mettre à jour' : 'Ajouter' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div class="restaurant-modal" v-if="showDeleteConfirmModal">
      <div class="modal-overlay" @click="showDeleteConfirmModal = false"></div>
      <div class="modal-content confirm-modal">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button class="close-btn" @click="showDeleteConfirmModal = false">
            <font-awesome-icon icon="times" />
          </button>
        </div>
        <div class="modal-body">
          <div class="warning-icon">
            <font-awesome-icon icon="exclamation-triangle" />
          </div>
          <p>Êtes-vous sûr de vouloir supprimer le restaurant <strong>{{ selectedRestaurant?.name }}</strong> ?</p>
          <p class="warning-text">Cette action est irréversible et supprimera toutes les données associées.</p>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" @click="showDeleteConfirmModal = false">Annuler</button>
          <button 
            class="delete-btn" 
            @click="deleteRestaurant" 
            :disabled="isDeleting"
          >
            <font-awesome-icon v-if="isDeleting" icon="circle-notch" spin />
            <span v-else>Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useToast } from 'vue-toastification';
import apiService from '@/services/api';
import restaurantService from '@/services/restaurant.service';

// Initialisation des variables réactives
const pageInitialized = ref(false);
const router = useRouter();
const route = useRoute();

// Initialisation du toast
const toast = useToast();

// Initialisation des variables réactives
const restaurants = ref([]);
const searchQuery = ref('');
const statusFilter = ref('all');
const isLoading = ref(false);
const isSaving = ref(false);
const isDeleting = ref(false);
const hasError = ref(false);
const errorMessage = ref('');
const showAddRestaurantModal = ref(false);
const showDeleteConfirmModal = ref(false);
const isEditMode = ref(false);
const selectedRestaurant = ref(null);
const useRealData = ref(false);

// Initialisation du formulaire de restaurant
const restaurantForm = ref({
  name: '',
  address: '',
  email: '',
  phone: '',
  status: 'active',
  description: '',
  slug: '',
  domain: '',
  logo: '',
  city: '',
  state: '',
  zip: '',
  country: 'France',
  cuisine_type: '',
  opening_hours: {
    monday: { open: '', close: '' },
    tuesday: { open: '', close: '' },
    wednesday: { open: '', close: '' },
    thursday: { open: '', close: '' },
    friday: { open: '', close: '' },
    saturday: { open: '', close: '' },
    sunday: { open: '', close: '' }
  }
});

// Données fictives pour tester l'affichage si l'API échoue
const fakeRestaurants = ref([
  {
    id: 1,
    name: "Le Petit Bistro",
    address: "15 Rue des Fleurs, Paris",
    email: "contact@petitbistro.fr",
    phone: "01 23 45 67 89",
    status: "active",
    description: "Restaurant traditionnel français proposant des plats classiques avec une touche moderne."
  },
  {
    id: 2,
    name: "Saveurs d'Asie",
    address: "8 Avenue des Épices, Lyon",
    email: "info@saveursdadie.fr",
    phone: "04 56 78 90 12",
    status: "active",
    description: "Restaurant fusion asiatique avec une cuisine inspirée du Japon, de la Thaïlande et du Vietnam."
  },
  {
    id: 3,
    name: "La Trattoria",
    address: "22 Rue des Oliviers, Marseille",
    email: "bonjour@latrattoria.fr",
    phone: "04 91 23 45 67",
    status: "inactive",
    description: "Cuisine italienne authentique avec des produits frais importés directement d'Italie."
  }
]);

// Dans le script, modifier la structure des données
const daysOfWeek = [
  { key: 'monday', label: 'Lundi' },
  { key: 'tuesday', label: 'Mardi' },
  { key: 'wednesday', label: 'Mercredi' },
  { key: 'thursday', label: 'Jeudi' },
  { key: 'friday', label: 'Vendredi' },
  { key: 'saturday', label: 'Samedi' },
  { key: 'sunday', label: 'Dimanche' }
];

// Remplacer la déclaration de filteredRestaurants
const filteredRestaurants = ref([]);

// Modifier la fonction filterRestaurants
const filterRestaurants = () => {
  console.log('Début du filtrage des restaurants...');
  console.log('Restaurants avant filtrage:', restaurants.value);
  console.log('Recherche:', searchQuery.value);
  console.log('Filtre de statut:', statusFilter.value);
  
  let filtered = [...restaurants.value];
  
  // Filtre par recherche
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    filtered = filtered.filter(restaurant => 
      restaurant.name.toLowerCase().includes(query) || 
      restaurant.address.toLowerCase().includes(query) ||
      restaurant.email.toLowerCase().includes(query) ||
      restaurant.phone.includes(query)
    );
  }
  
  // Filtre par statut
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(restaurant => restaurant.status === statusFilter.value);
  }
  
  console.log('Restaurants après filtrage:', filtered);
  
  // Mettre à jour la liste filtrée
  filteredRestaurants.value = filtered;
  
  // Forcer la mise à jour de l'affichage
  nextTick(() => {
    console.log('Liste filtrée mise à jour:', filteredRestaurants.value);
  });
};

// Fonctions principales
const viewRestaurant = async (restaurant) => {
  try {
    // Récupérer les détails complets du restaurant
    await restaurantService.getById(restaurant.id);
    // Naviguer vers la page de détails
    router.push(`/restaurants/${restaurant.id}`);
  } catch (error) {
    console.error('Erreur lors de la récupération des détails du restaurant:', error);
    showNotification('Erreur lors de la récupération des détails du restaurant', 'error');
  }
};

const editRestaurant = (restaurant) => {
  isEditMode.value = true;
  selectedRestaurant.value = restaurant;
  
  // Copier les données du restaurant dans le formulaire
  restaurantForm.value = {
    name: restaurant.name,
    address: restaurant.address,
    email: restaurant.email,
    phone: restaurant.phone,
    status: restaurant.status,
    description: restaurant.description || ''
  };
  
  showAddRestaurantModal.value = true;
};

const deleteRestaurant = async () => {
  if (!selectedRestaurant.value) return;
  
  isDeleting.value = true;
  try {
    if (!useRealData.value) {
      // Simuler une suppression avec les données fictives
      console.log('Simulation de suppression:', selectedRestaurant.value.id);
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const index = fakeRestaurants.value.findIndex(t => t.id === selectedRestaurant.value.id);
      if (index !== -1) {
        fakeRestaurants.value.splice(index, 1);
      }
      restaurants.value = [...fakeRestaurants.value];
      filterRestaurants();
    } else {
      // Utilisation de l'API réelle
      await apiService.tenants.delete(selectedRestaurant.value.id);
      // Rafraîchir la liste après la suppression
      loadRestaurants();
    }
    
    showDeleteConfirmModal.value = false;
  } catch (error) {
    console.error('Erreur lors de la suppression du restaurant:', error);
  } finally {
    isDeleting.value = false;
  }
};

// Fonctions utilitaires
const getRestaurantInitials = (name) => {
  if (!name) return '??';
  return name
    .split(' ')
    .map(word => word[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);
};

const getRestaurantColor = (name) => {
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

// Fonction d'initialisation des données de la page
const initializePageData = async () => {
  console.log('RestaurantsPage: initializePageData called');
  if (!pageInitialized.value) {
    console.log('RestaurantsPage: Initializing for the first time');
    await loadRestaurants();
    pageInitialized.value = true;
  }
};

// Fonction de réinitialisation des données de la page
const resetPageData = () => {
  console.log('RestaurantsPage: resetPageData called');
  restaurants.value = [];
  searchQuery.value = '';
  statusFilter.value = 'all';
  isLoading.value = false;
  isSaving.value = false;
  isDeleting.value = false;
  hasError.value = false;
  errorMessage.value = '';
  pageInitialized.value = false;
  
  // Réinitialiser les modales
  showAddRestaurantModal.value = false;
  showDeleteConfirmModal.value = false;
  isEditMode.value = false;
  selectedRestaurant.value = null;
  
  // Réinitialiser le formulaire
  resetForm();
};

// Cycle de vie du composant
onMounted(() => {
  initializePageData();
});

onBeforeUnmount(() => {
  resetPageData();
});

// Surveillance des changements
watch(() => route.fullPath, () => {
  resetPageData();
  initializePageData();
});

watch(searchQuery, () => {
  filterRestaurants();
});

// Méthodes de gestion des données
const loadRestaurants = async () => {
  console.log('Début du chargement des restaurants...');
  isLoading.value = true;
  
  if (!useRealData.value) {
    console.log('Utilisation des données fictives');
    restaurants.value = [...fakeRestaurants.value];
    console.log('Données fictives chargées:', restaurants.value);
    filterRestaurants();
    isLoading.value = false;
    return;
  }
  
  try {
    const isApiHealthy = await checkApiHealth();
    if (!isApiHealthy) {
      console.warn('L\'API n\'est pas disponible, utilisation des données fictives');
      showNotification('L\'API n\'est pas disponible, utilisation des données fictives', 'warning');
      restaurants.value = [...fakeRestaurants.value];
      filterRestaurants();
      return;
    }

    console.log('Tentative de récupération des restaurants depuis l\'API...');
    const response = await restaurantService.getAll();
    console.log('Réponse de l\'API:', response);
    
    if (response && response.data) {
      console.log('Données reçues de l\'API:', response.data);
      const restaurantsData = Array.isArray(response.data) ? response.data : [response.data];
      console.log('Données formatées:', restaurantsData);
      
      // Conserver les restaurants marqués comme nouveaux
      const existingRestaurants = restaurants.value.filter(r => r.isNew);
      console.log('Restaurants existants avec isNew:', existingRestaurants);
      
      restaurants.value = [...restaurantsData];
      
      // Réappliquer l'état isNew aux restaurants qui l'avaient
      existingRestaurants.forEach(existing => {
        const index = restaurants.value.findIndex(r => r.id === existing.id);
        if (index !== -1) {
          restaurants.value[index].isNew = true;
        }
      });
      
      console.log('Liste finale des restaurants:', restaurants.value);
      filterRestaurants();
    } else {
      console.warn('Format de réponse inattendu:', response);
      showNotification('Format de réponse inattendu de l\'API', 'warning');
      restaurants.value = [...fakeRestaurants.value];
      filterRestaurants();
    }
  } catch (error) {
    console.error('Erreur lors du chargement des restaurants:', error);
    showNotification('Erreur lors du chargement des restaurants', 'error');
    restaurants.value = [...fakeRestaurants.value];
    filterRestaurants();
  } finally {
    isLoading.value = false;
  }
};

// Fonctions de gestion des formulaires
const resetForm = () => {
  restaurantForm.value = {
    name: '',
    address: '',
    email: '',
    phone: '',
    status: 'active',
    description: '',
    slug: '',
    domain: '',
    logo: '',
    city: '',
    state: '',
    zip: '',
    country: 'France',
    cuisine_type: '',
    opening_hours: {
      monday: { open: '', close: '' },
      tuesday: { open: '', close: '' },
      wednesday: { open: '', close: '' },
      thursday: { open: '', close: '' },
      friday: { open: '', close: '' },
      saturday: { open: '', close: '' },
      sunday: { open: '', close: '' }
    }
  };
};

const isFormValid = () => {
  // Vérification des champs requis
  const requiredFields = [
    { field: restaurantForm.value.name, message: 'Le nom du restaurant est requis' },
    { field: restaurantForm.value.address, message: 'L\'adresse est requise' },
    { field: restaurantForm.value.email, message: 'L\'email est requis' },
    { field: restaurantForm.value.phone, message: 'Le téléphone est requis' },
    { field: restaurantForm.value.slug, message: 'Le slug est requis' },
    { field: restaurantForm.value.city, message: 'La ville est requise' },
    { field: restaurantForm.value.zip, message: 'Le code postal est requis' },
    { field: restaurantForm.value.country, message: 'Le pays est requis' },
    { field: restaurantForm.value.cuisine_type, message: 'Le type de cuisine est requis' }
  ];

  // Vérifier chaque champ requis
  for (const { field, message } of requiredFields) {
    if (!field) {
      showNotification(message, 'error');
      return false;
    }
  }

  // Vérifier le format de l'email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(restaurantForm.value.email)) {
    showNotification('Veuillez entrer une adresse email valide', 'error');
    return false;
  }

  // Vérifier les heures d'ouverture
  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  for (const day of days) {
    const hours = restaurantForm.value.opening_hours[day];
    if (!hours.open || !hours.close) {
      showNotification(`Veuillez définir les heures d'ouverture pour ${day}`, 'error');
      return false;
    }
  }

  return true;
};

// Fonctions de gestion des modales
const openAddRestaurantModal = () => {
  isEditMode.value = false;
  selectedRestaurant.value = null;
  
  // Réinitialiser le formulaire avec des valeurs par défaut
  restaurantForm.value = {
    name: '',
    address: '',
    email: '',
    phone: '',
    status: 'active',
    description: '',
    slug: '',
    domain: '',
    logo: '',
    city: '',
    state: '',
    zip: '',
    country: 'France',
    cuisine_type: '',
    opening_hours: {
      monday: { open: '', close: '' },
      tuesday: { open: '', close: '' },
      wednesday: { open: '', close: '' },
      thursday: { open: '', close: '' },
      friday: { open: '', close: '' },
      saturday: { open: '', close: '' },
      sunday: { open: '', close: '' }
    }
  };
  
  showAddRestaurantModal.value = true;
};

const cancelRestaurantModal = () => {
  showAddRestaurantModal.value = false;
  resetForm();
};

const confirmDeleteRestaurant = (restaurant) => {
  selectedRestaurant.value = restaurant;
  showDeleteConfirmModal.value = true;
};

const saveRestaurant = async () => {
  if (!isFormValid()) {
    showNotification('Veuillez remplir tous les champs requis', 'error');
    return;
  }
  
  isSaving.value = true;
  try {
    const restaurantData = {
      name: restaurantForm.value.name.trim(),
      address: restaurantForm.value.address.trim(),
      email: restaurantForm.value.email.trim(),
      phone: restaurantForm.value.phone.trim(),
      status: restaurantForm.value.status,
      description: restaurantForm.value.description.trim(),
      slug: restaurantForm.value.slug.trim().toLowerCase().replace(/\s+/g, '-'),
      domain: restaurantForm.value.domain.trim(),
      logo: restaurantForm.value.logo.trim(),
      city: restaurantForm.value.city.trim(),
      state: restaurantForm.value.state.trim(),
      zip: restaurantForm.value.zip.trim(),
      country: restaurantForm.value.country.trim(),
      cuisine_type: restaurantForm.value.cuisine_type,
      opening_hours: Object.entries(restaurantForm.value.opening_hours).reduce((acc, [day, hours]) => {
        acc[day] = {
          open: hours.open,
          close: hours.close
        };
        return acc;
      }, {})
    };

    console.log('Données du restaurant à créer:', restaurantData);

    let newRestaurant;
    if (!useRealData.value) {
      // Mode démo
      const newId = Math.max(0, ...fakeRestaurants.value.map(t => t.id)) + 1;
      newRestaurant = {
        id: newId,
        ...restaurantData,
        isNew: true
      };
      console.log('Nouveau restaurant (mode démo):', newRestaurant);
      
      // Ajouter le nouveau restaurant à la liste des restaurants fictifs
      fakeRestaurants.value.push(newRestaurant);
      
      // Mettre à jour la liste principale des restaurants
      restaurants.value = [...fakeRestaurants.value];
      
      // Mettre à jour la liste filtrée immédiatement
      filterRestaurants();
      
      console.log('Liste des restaurants après ajout (mode démo):', restaurants.value);
      showNotification('Restaurant créé avec succès en mode démo', 'success');
    } else {
      // Mode réel
      console.log('Tentative de création du restaurant via l\'API...');
      const response = await restaurantService.create(restaurantData);
      console.log('Réponse de l\'API:', response);
      
      if (response && response.data) {
        newRestaurant = {
          ...response.data,
          isNew: true
        };
        console.log('Nouveau restaurant (mode réel):', newRestaurant);
        
        // Ajouter le nouveau restaurant à la liste existante
        restaurants.value = [...restaurants.value, newRestaurant];
        
        // Mettre à jour la liste filtrée immédiatement
        filterRestaurants();
        
        console.log('Liste des restaurants après ajout (mode réel):', restaurants.value);
        showNotification('Restaurant créé avec succès', 'success');
      }
    }
    
    // Fermer la modale et réinitialiser le formulaire
    showAddRestaurantModal.value = false;
    resetForm();
    
    // Supprimer l'indicateur "nouveau" après 5 secondes
    if (newRestaurant) {
      setTimeout(() => {
        const index = restaurants.value.findIndex(r => r.id === newRestaurant.id);
        if (index !== -1) {
          restaurants.value[index].isNew = false;
          filterRestaurants();
        }
      }, 5000);
    }
    
  } catch (error) {
    console.error('Erreur lors de la création du restaurant:', error);
    let errorMessage = 'Une erreur est survenue lors de la création du restaurant';
    
    if (error.response?.data?.errors) {
      const validationErrors = error.response.data.errors;
      errorMessage = Object.entries(validationErrors)
        .map(([field, messages]) => {
          const fieldTranslations = {
            'name': 'Le nom',
            'email': 'L\'email',
            'phone': 'Le téléphone',
            'address': 'L\'adresse',
            'city': 'La ville',
            'zip': 'Le code postal',
            'country': 'Le pays',
            'cuisine_type': 'Le type de cuisine',
            'opening_hours': 'Les heures d\'ouverture'
          };
          const fieldName = fieldTranslations[field] || field;
          return `${fieldName}: ${messages.join(', ')}`;
        })
        .join('\n');
    } else if (error.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    
    showNotification(errorMessage, 'error');
  } finally {
    isSaving.value = false;
  }
};

const refreshData = () => {
  loadRestaurants();
};

const toggleDataMode = () => {
  useRealData.value = !useRealData.value;
  if (!useRealData.value) {
    console.log('RestaurantsPage: Switching to demo mode');
    restaurants.value = fakeRestaurants.value;
    filterRestaurants();
  } else {
    console.log('RestaurantsPage: Switching to live mode');
    loadRestaurants();
  }
};

// Ajouter une fonction pour générer le slug automatiquement
const generateSlug = () => {
  if (restaurantForm.value.name) {
    restaurantForm.value.slug = restaurantForm.value.name
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }
};

// Ajouter un watcher pour le nom du restaurant
watch(() => restaurantForm.value.name, () => {
  if (!isEditMode.value) {
    generateSlug();
  }
});

// Dans le script setup, ajouter la vérification de santé
const checkApiHealth = async () => {
  try {
    const response = await apiService.health.check();
    console.log('État de l\'API:', response.data);
    return true;
  } catch (error) {
    console.error('Erreur de vérification de santé:', error);
    return false;
  }
};

// Fonction de notification
const showNotification = (message, type = 'success') => {
  if (type === 'success') {
    toast.success(message);
  } else if (type === 'error') {
    toast.error(message);
  } else if (type === 'warning') {
    toast.warning(message);
  } else {
    toast.info(message);
  }
};
</script>

<style scoped>
.restaurants-page {
  min-height: 100vh;
  background-color: #f8fafc;
}

.page-header {
  background: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-content {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  font-size: 1.8rem;
  color: #1e293b;
  margin: 0;
  font-weight: 700;
}

.actions {
  display: flex;
  gap: 1rem;
}

.action-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 0.95rem;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  background: #f1f5f9;
  color: #64748b;
}

.action-button:hover {
  background: #e2e8f0;
  transform: translateY(-1px);
}

.action-button.primary {
  background: #3b82f6;
  color: white;
}

.action-button.primary:hover {
  background: #2563eb;
  box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);
}

.action-button.loading {
  pointer-events: none;
}

.action-button.loading svg {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.restaurants-container {
  max-width: 1400px;
  margin: 2rem auto;
  padding: 0 2rem;
}

.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  gap: 1rem;
  background: white;
  padding: 1rem;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.search-box {
  position: relative;
  flex: 1;
}

.search-box input {
  width: 100%;
  padding: 0.75rem 1rem 0.75rem 2.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.search-box input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

.search-box svg {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
}

.filters {
  display: flex;
  gap: 1rem;
}

.filter {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.filter label {
  font-size: 0.85rem;
  color: #64748b;
}

.filter select {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  color: #1e293b;
  min-width: 120px;
}

.restaurants-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.restaurant-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  display: flex;
  flex-direction: column;
}

.restaurant-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
}

.restaurant-card.inactive {
  opacity: 0.7;
}

.restaurant-header {
  padding: 1.5rem;
  position: relative;
  background: #f1f5f9;
  display: flex;
  justify-content: center;
}

.restaurant-logo {
  width: 64px;
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: white;
  font-size: 1.5rem;
  font-weight: 700;
}

.restaurant-status {
  position: absolute;
  top: 1rem;
  right: 1rem;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.restaurant-status.active {
  background: #dcfce7;
  color: #16a34a;
}

.restaurant-status.inactive {
  background: #fee2e2;
  color: #dc2626;
}

.restaurant-body {
  padding: 1.5rem;
  flex: 1;
}

.restaurant-body h3 {
  margin: 0 0 1rem;
  font-size: 1.25rem;
  color: #1e293b;
}

.restaurant-address, .restaurant-contact {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  margin: 0.5rem 0;
  color: #64748b;
  font-size: 0.95rem;
}

.restaurant-address svg, .restaurant-contact svg {
  color: #94a3b8;
  margin-top: 0.25rem;
}

.restaurant-footer {
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.restaurant-action {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  border: none;
  background: white;
  color: #64748b;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.restaurant-action:hover {
  transform: translateY(-2px);
  background: #f1f5f9;
  color: #3b82f6;
}

.restaurant-action.warning:hover {
  background: #fee2e2;
  color: #dc2626;
}

.no-results {
  text-align: center;
  padding: 4rem 2rem;
  color: #64748b;
}

.no-results h3 {
  margin: 1rem 0 0.5rem;
  color: #1e293b;
}

.no-results p {
  margin: 0;
}

/* Style pour la notification de mode démo */
.data-mode-notification {
  position: fixed;
  top: 70px;
  left: 0;
  right: 0;
  background: #e3f2fd;
  color: #1976D2;
  z-index: 100;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all 0.3s ease;
}

.notification-content {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0.75rem 2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.notification-icon {
  font-size: 1.5rem;
}

.notification-content p {
  margin: 0.2rem 0 0 0;
  font-size: 0.85rem;
  opacity: 0.8;
}

.toggle-mode-btn {
  margin-left: auto;
  background: #1976D2;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s ease;
}

.toggle-mode-btn:hover {
  background: #1565C0;
  transform: translateY(-1px);
}

/* Styles pour les modals */
.restaurant-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(3px);
}

.modal-content {
  position: relative;
  background: white;
  width: 90%;
  max-width: 600px;
  border-radius: 16px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  max-height: 90vh;
  z-index: 101;
  animation: modal-in 0.3s ease;
}

.modal-content.confirm-modal {
  max-width: 450px;
}

@keyframes modal-in {
  0% { opacity: 0; transform: translateY(-20px); }
  100% { opacity: 1; transform: translateY(0); }
}

.modal-header {
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  color: #64748b;
  font-size: 1.25rem;
  cursor: pointer;
  transition: color 0.3s ease;
}

.close-btn:hover {
  color: #ef4444;
}

.modal-body {
  padding: 1.5rem;
  overflow-y: auto;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #1e293b;
}

.form-group input, 
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-group input:focus, 
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
}

.modal-footer {
  padding: 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.cancel-btn {
  padding: 0.75rem 1.5rem;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.cancel-btn:hover {
  background: #f8fafc;
  border-color: #cbd5e1;
}

.save-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  background: #3b82f6;
  color: white;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.save-btn:hover:not(:disabled) {
  background: #2563eb;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(37, 99, 235, 0.2);
}

.save-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.delete-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  background: #ef4444;
  color: white;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
}

.delete-btn:hover:not(:disabled) {
  background: #dc2626;
  transform: translateY(-2px);
  box-shadow: 0 4px 6px rgba(239, 68, 68, 0.2);
}

.delete-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.warning-icon {
  font-size: 3rem;
  color: #f59e0b;
  text-align: center;
  margin-bottom: 1rem;
}

.warning-text {
  color: #ef4444;
  font-size: 0.9rem;
}

.opening-hours-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  margin-top: 0.5rem;
}

.opening-hours-day {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.time-inputs {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.time-inputs input {
  flex: 1;
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
}

.time-inputs span {
  color: #64748b;
  font-size: 0.9rem;
}

.slug-input-group {
  display: flex;
  gap: 0.5rem;
}

.slug-input-group input {
  flex: 1;
}

.generate-slug-btn {
  padding: 0.5rem;
  border: 1px solid #e2e8f0;
  background: white;
  color: #64748b;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.generate-slug-btn:hover {
  background: #f1f5f9;
  color: #3b82f6;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .actions {
    width: 100%;
  }
  
  .action-button {
    flex: 1;
    justify-content: center;
  }
  
  .filter-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .notification-content {
    flex-direction: column;
    text-align: center;
    padding: 0.75rem 1rem;
    gap: 0.5rem;
  }
  
  .toggle-mode-btn {
    margin-left: 0;
    width: 100%;
  }
}

@media (max-width: 480px) {
  .page-header {
    padding: 1rem;
  }
  
  .restaurants-container {
    padding: 0 1rem;
  }
}

.new-restaurant {
  border: 2px solid #10b981;
  animation: pulse 2s infinite;
}

.new-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: #10b981;
  color: white;
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 0.75rem;
  font-weight: 600;
}

@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(16, 185, 129, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(16, 185, 129, 0);
  }
}
</style> 