<template>
  <div class="reservation-page">
    <!-- Loader -->
    <div class="loader-container" v-if="loading">
      <div class="loader"></div>
      <p>Chargement en cours...</p>
    </div>

    <!-- En-tête de page avec animation subtile -->
    <div class="page-header">
      <div class="header-content">
        <h1><i class="fas fa-calendar-alt"></i> Gestion des Réservations</h1>
        <p class="header-description">Gérez et organisez toutes vos réservations en un seul endroit</p>
      </div>
      <button class="btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> Nouvelle réservation
      </button>
    </div>

    <!-- Notification améliorée avec icônes -->
    <div v-if="notification" :class="['notification', notification.type]">
      <i :class="getNotificationIcon()"></i>
      <span>{{ notification.message }}</span>
      <button @click="notification = null" class="close-notification">&times;</button>
    </div>

    <!-- Message d'erreur amélioré -->
    <div v-if="error" class="error-message">
      <i class="fas fa-exclamation-triangle"></i>
      <p>{{ error }}</p>
      <button @click="loadReservations" class="btn-retry">
        <i class="fas fa-sync-alt"></i> Réessayer
      </button>
    </div>

    <div class="dashboard-content">
      <!-- Statistiques rapides -->
      <div class="stats-cards">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-calendar-check"></i>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ getConfirmedReservations() }}</span>
            <span class="stat-label">Confirmées</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-clock"></i>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ getPendingReservations() }}</span>
            <span class="stat-label">En attente</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-users"></i>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ getTotalGuests() }}</span>
            <span class="stat-label">Couverts prévus</span>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-calendar-day"></i>
          </div>
          <div class="stat-info">
            <span class="stat-value">{{ getTodayReservations() }}</span>
            <span class="stat-label">Aujourd'hui</span>
          </div>
        </div>
      </div>

      <!-- Conteneur à deux colonnes pour un meilleur agencement -->
      <div class="two-column-layout">
        <!-- Colonne de gauche: Vérification de disponibilité -->
        <div class="left-column">
          <div class="card availability-card">
            <div class="card-header">
              <h2><i class="fas fa-search"></i> Vérifier la disponibilité</h2>
            </div>
            <div class="card-body">
              <div class="availability-form">
                <div class="form-group">
                  <label for="reservation-date">
                    <i class="fas fa-calendar"></i> Date
                  </label>
                  <input 
                    type="date" 
                    id="reservation-date" 
                    v-model="availabilityParams.date"
                    class="form-control" 
                  />
                </div>
                
                <div class="form-group">
                  <label for="reservation-time">
                    <i class="fas fa-clock"></i> Heure
                  </label>
                  <input 
                    type="time" 
                    id="reservation-time" 
                    v-model="availabilityParams.time"
                    class="form-control" 
                  />
                </div>
                
                <div class="form-group">
                  <label for="party-size">
                    <i class="fas fa-user-friends"></i> Nombre de personnes
                  </label>
                  <input 
                    type="number" 
                    id="party-size" 
                    v-model="availabilityParams.party_size" 
                    min="1"
                    class="form-control" 
                  />
                </div>
                
                <button @click="checkAvailability" class="btn-check-availability">
                  <i class="fas fa-search"></i> Vérifier
                </button>
              </div>
              
              <!-- Résultat de disponibilité amélioré avec animation -->
              <div v-if="availabilityResult !== null" class="availability-result">
                <div :class="['result-card', availabilityResult ? 'available' : 'unavailable']">
                  <div class="result-icon">
                    <i :class="availabilityResult ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
                  </div>
                  <div class="result-content">
                    <h3>{{ availabilityResult ? 'Disponible' : 'Indisponible' }}</h3>
                    <p v-if="availabilityResult">Vous pouvez réserver à cette date et heure.</p>
                    <p v-else>Désolé, cette plage horaire n'est pas disponible.</p>
                    <button 
                      v-if="availabilityResult" 
                      @click="createFromAvailability" 
                      class="btn-create-from-availability"
                    >
                      <i class="fas fa-plus"></i> Créer une réservation
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Filtres de recherche pour les réservations -->
          <div class="card filter-card">
            <div class="card-header">
              <h2><i class="fas fa-filter"></i> Filtres</h2>
            </div>
            <div class="card-body">
              <div class="filter-form">
                <div class="form-group">
                  <label for="filter-date">Date</label>
                  <input 
                    type="date" 
                    id="filter-date" 
                    v-model="filters.date"
                    class="form-control" 
                    @change="applyFilters"
                  />
                </div>
                
                <div class="form-group">
                  <label for="filter-status">Statut</label>
                  <select 
                    id="filter-status" 
                    v-model="filters.status"
                    class="form-control"
                    @change="applyFilters"
                  >
                    <option value="">Tous</option>
                    <option value="pending">En attente</option>
                    <option value="confirmed">Confirmées</option>
                    <option value="canceled">Annulées</option>
                    <option value="completed">Terminées</option>
                  </select>
                </div>
                
                <button @click="resetFilters" class="btn-reset-filters">
                  <i class="fas fa-undo"></i> Réinitialiser
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Colonne de droite: Liste des réservations -->
        <div class="right-column">
          <div class="card reservations-card">
            <div class="card-header">
              <h2><i class="fas fa-list"></i> Liste des réservations</h2>
            </div>
            <div class="card-body">
              <!-- Tableau amélioré avec design moderne -->
              <div class="table-container">
                <table v-if="filteredReservations.length > 0" class="reservations-table">
                  <thead>
                    <tr>
                      <th @click="sortBy('id')">
                        ID
                        <i v-if="sortKey === 'id'" :class="sortIconClass('id')"></i>
                      </th>
                      <th @click="sortBy('client_name')">
                        Client
                        <i v-if="sortKey === 'client_name'" :class="sortIconClass('client_name')"></i>
                      </th>
                      <th @click="sortBy('date')">
                        Date
                        <i v-if="sortKey === 'date'" :class="sortIconClass('date')"></i>
                      </th>
                      <th @click="sortBy('time')">
                        Heure
                        <i v-if="sortKey === 'time'" :class="sortIconClass('time')"></i>
                      </th>
                      <th @click="sortBy('party_size')">
                        Personnes
                        <i v-if="sortKey === 'party_size'" :class="sortIconClass('party_size')"></i>
                      </th>
                      <th @click="sortBy('status')">
                        Statut
                        <i v-if="sortKey === 'status'" :class="sortIconClass('status')"></i>
                      </th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="reservation in paginatedReservations" :key="reservation.id" :class="getRowClass(reservation)">
                      <td>{{ reservation.id }}</td>
                      <td>
                        <div class="client-info">
                          <span class="client-name">{{ reservation.client_name }}</span>
                          <span class="client-contact">{{ reservation.phone }}</span>
                        </div>
                      </td>
                      <td>{{ formatDate(reservation.date) }}</td>
                      <td>{{ formatTime(reservation.time) }}</td>
                      <td class="party-size-cell">
                        <i class="fas fa-users"></i> {{ reservation.party_size }}
                      </td>
                      <td>
                        <span :class="['status-badge', reservation.status]">
                          <i :class="getStatusIcon(reservation.status)"></i>
                          {{ getStatusText(reservation.status) }}
                        </span>
                      </td>
                      <td class="actions">
                        <button @click="editReservation(reservation)" class="btn-icon edit" title="Modifier">
                          <i class="fas fa-edit"></i>
                        </button>
                        <button 
                          @click="confirmReservationAction(reservation.id)" 
                          class="btn-icon confirm" 
                          title="Confirmer"
                          :disabled="reservation.status === 'confirmed' || reservation.status === 'completed'"
                        >
                          <i class="fas fa-check"></i>
                        </button>
                        <button @click="showStatusModal(reservation)" class="btn-icon status" title="Changer le statut">
                          <i class="fas fa-exchange-alt"></i>
                        </button>
                        <button @click="showDeleteModal(reservation)" class="btn-icon delete" title="Supprimer">
                          <i class="fas fa-trash"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
                
                <!-- État vide amélioré avec illustration -->
                <div v-else-if="!loading" class="empty-state">
                  <div class="empty-icon">
                    <i class="fas fa-calendar-times"></i>
                  </div>
                  <p>Aucune réservation trouvée</p>
                  <button @click="handleNewReservation" class="btn-primary">
                    <i class="fas fa-plus"></i> Créer une réservation
                  </button>
                </div>
              </div>
              
              <!-- Pagination pour les résultats -->
              <div v-if="totalPages > 1" class="pagination">
                <button 
                  @click="changePage(currentPage - 1)" 
                  :disabled="currentPage === 1"
                  class="pagination-btn"
                >
                  <i class="fas fa-chevron-left"></i>
                </button>
                
                <template v-for="page in paginationRange" :key="page">
                  <button 
                    @click="changePage(page)" 
                    :class="['pagination-btn', currentPage === page ? 'active' : '']"
                  >
                    {{ page }}
                  </button>
                </template>
                
                <button 
                  @click="changePage(currentPage + 1)" 
                  :disabled="currentPage === totalPages"
                  class="pagination-btn"
                >
                  <i class="fas fa-chevron-right"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modaux améliorées avec animations et design moderne -->
    <!-- Create/Edit Reservation Modal -->
    <div v-if="showCreateModal" class="modal-wrapper">
      <div class="modal-backdrop" @click="closeModals"></div>
      <div class="modal-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <h2>
              <i class="fas fa-plus-circle"></i>
              Nouvelle réservation
            </h2>
            <button @click="closeModals" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleCreateReservation">
              <div class="form-grid">
                <div class="form-group">
                  <label for="client-name">
                    <i class="fas fa-user"></i> Nom du client
                  </label>
                  <input 
                    type="text" 
                    id="client-name" 
                    v-model="reservationForm.client_name"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="client-email">
                    <i class="fas fa-envelope"></i> Email
                  </label>
                  <input 
                    type="email" 
                    id="client-email" 
                    v-model="reservationForm.client_email"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="client-phone">
                    <i class="fas fa-phone"></i> Téléphone
                  </label>
                  <input 
                    type="tel" 
                    id="client-phone" 
                    v-model="reservationForm.client_phone"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="restaurant-id">
                    <i class="fas fa-store"></i> Restaurant
                  </label>
                  <select 
                    id="restaurant-id" 
                    v-model="reservationForm.restaurant_id"
                    class="form-control"
                    required
                  >
                    <option v-for="restaurant in restaurants" :key="restaurant.id" :value="restaurant.id">
                      {{ restaurant.name }}
                    </option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="table-id">
                    <i class="fas fa-chair"></i> Table
                  </label>
                  <select 
                    id="table-id" 
                    v-model="reservationForm.table_id"
                    class="form-control"
                    required
                  >
                    <option v-for="table in filteredTables" :key="table.id" :value="table.id">
                      Table {{ table.number }} ({{ table.capacity }} personnes)
                    </option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="res-date">
                    <i class="fas fa-calendar"></i> Date
                  </label>
                  <input 
                    type="date" 
                    id="res-date" 
                    v-model="reservationForm.reservation_date"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="res-time">
                    <i class="fas fa-clock"></i> Heure
                  </label>
                  <input 
                    type="time" 
                    id="res-time" 
                    v-model="reservationForm.reservation_time"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="res-party-size">
                    <i class="fas fa-users"></i> Nombre de personnes
                  </label>
                  <input 
                    type="number" 
                    id="res-party-size" 
                    v-model="reservationForm.guest_count"
                    class="form-control"
                    min="1" 
                    required 
                  />
                </div>
              </div>
              
              <div class="form-group wide">
                <label for="res-notes">
                  <i class="fas fa-sticky-note"></i> Notes spéciales
                </label>
                <textarea 
                  id="res-notes" 
                  v-model="reservationForm.notes"
                  class="form-control"
                  rows="4"
                ></textarea>
              </div>
              
              <div class="modal-footer">
                <button type="button" @click="closeModals" class="btn-cancel">
                  <i class="fas fa-times"></i> Annuler
                </button>
                <button type="submit" class="btn-submit">
                  <i class="fas fa-plus"></i>
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Reservation Modal -->
    <div v-show="showEditModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-container">
        <div class="modal-content">
          <div class="modal-header">
            <h2>
              <i class="fas fa-edit"></i>
              Modifier la réservation
            </h2>
            <button @click="closeModals" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="updateReservation">
              <div class="form-grid">
                <div class="form-group">
                  <label for="client-name">
                    <i class="fas fa-user"></i> Nom du client
                  </label>
                  <input 
                    type="text" 
                    id="client-name" 
                    v-model="reservationForm.client_name"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="client-email">
                    <i class="fas fa-envelope"></i> Email
                  </label>
                  <input 
                    type="email" 
                    id="client-email" 
                    v-model="reservationForm.client_email"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="client-phone">
                    <i class="fas fa-phone"></i> Téléphone
                  </label>
                  <input 
                    type="tel" 
                    id="client-phone" 
                    v-model="reservationForm.client_phone"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="restaurant-id">
                    <i class="fas fa-store"></i> Restaurant
                  </label>
                  <select 
                    id="restaurant-id" 
                    v-model="reservationForm.restaurant_id"
                    class="form-control"
                    required
                  >
                    <option v-for="restaurant in restaurants" :key="restaurant.id" :value="restaurant.id">
                      {{ restaurant.name }}
                    </option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="table-id">
                    <i class="fas fa-chair"></i> Table
                  </label>
                  <select 
                    id="table-id" 
                    v-model="reservationForm.table_id"
                    class="form-control"
                    required
                  >
                    <option v-for="table in filteredTables" :key="table.id" :value="table.id">
                      Table {{ table.number }} ({{ table.capacity }} personnes)
                    </option>
                  </select>
                </div>
                
                <div class="form-group">
                  <label for="res-date">
                    <i class="fas fa-calendar"></i> Date
                  </label>
                  <input 
                    type="date" 
                    id="res-date" 
                    v-model="reservationForm.reservation_date"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="res-time">
                    <i class="fas fa-clock"></i> Heure
                  </label>
                  <input 
                    type="time" 
                    id="res-time" 
                    v-model="reservationForm.reservation_time"
                    class="form-control"
                    required 
                  />
                </div>
                
                <div class="form-group">
                  <label for="res-party-size">
                    <i class="fas fa-users"></i> Nombre de personnes
                  </label>
                  <input 
                    type="number" 
                    id="res-party-size" 
                    v-model="reservationForm.guest_count"
                    class="form-control"
                    min="1" 
                    required 
                  />
                </div>
              </div>
              
              <div class="form-group wide">
                <label for="res-notes">
                  <i class="fas fa-sticky-note"></i> Notes spéciales
                </label>
                <textarea 
                  id="res-notes" 
                  v-model="reservationForm.notes"
                  class="form-control"
                  rows="4"
                ></textarea>
              </div>
              
              <div class="modal-footer">
                <button type="button" @click="closeModals" class="btn-cancel">
                  <i class="fas fa-times"></i> Annuler
                </button>
                <button type="submit" class="btn-submit">
                  <i class="fas fa-save"></i>
                  Mettre à jour
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>

    <!-- Status Modal -->
    <div v-if="showStatusUpdateModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-container">
        <div class="modal-content">
          <div class="modal-header">
            <h2><i class="fas fa-exchange-alt"></i> Mettre à jour le statut</h2>
            <button @click="closeModals" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="status-options">
              <div 
                v-for="status in ['pending', 'confirmed', 'canceled', 'completed']" 
                :key="status"
                :class="['status-option', statusData.status === status ? 'selected' : '']"
                @click="statusData.status = status"
              >
                <div class="status-icon">
                  <i :class="getStatusIcon(status)"></i>
                </div>
                <div class="status-label">{{ getStatusText(status) }}</div>
              </div>
            </div>
            
            <div class="modal-footer">
              <button @click="closeModals" class="btn-cancel">
                <i class="fas fa-times"></i> Annuler
              </button>
              <button @click="updateReservationStatus" class="btn-submit">
                <i class="fas fa-save"></i> Mettre à jour
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteReservationModal" class="modal-overlay" @click.self="closeModals">
      <div class="modal-container">
        <div class="modal-content">
          <div class="modal-header">
            <h2><i class="fas fa-trash"></i> Confirmer la suppression</h2>
            <button @click="closeModals" class="close-btn">&times;</button>
          </div>
          <div class="modal-body">
            <div class="delete-confirmation">
              <div class="warning-icon">
                <i class="fas fa-exclamation-triangle"></i>
              </div>
              <p>Êtes-vous sûr de vouloir supprimer cette réservation ?</p>
              <p class="warning-text">Cette action est irréversible.</p>
            </div>
            
            <div class="modal-footer">
              <button @click="closeModals" class="btn-cancel">
                <i class="fas fa-times"></i> Annuler
              </button>
              <button @click="deleteReservation" class="btn-danger">
                <i class="fas fa-trash"></i> Supprimer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch, nextTick } from 'vue';
// Ces services sont importés mais non utilisés actuellement dans ce composant
// Nous les gardons commentés pour une utilisation future
// import restaurantService from '@/services/restaurant.service';
// import tableService from '@/services/table.service';
// import customerService from '@/services/customer.service';
// import tenantService from '@/services/tenant.service';
import reservationService from '@/services/reservation.service';
import { useToast } from 'vue-toastification';

// Toast notifications
const toast = useToast();

// État général
const loading = ref(false);
const error = ref(null);
const notification = ref(null);
const reservations = ref([]);
const restaurants = ref([
  { id: 1, name: 'Restaurant Principal' },
  { id: 2, name: 'Succursale Centre-Ville' },
  { id: 3, name: 'Succursale Banlieue' }
]);
const tables = ref([
  { id: 1, restaurant_id: 1, number: '1', capacity: 2 },
  { id: 2, restaurant_id: 1, number: '2', capacity: 4 },
  { id: 3, restaurant_id: 1, number: '3', capacity: 6 },
  { id: 4, restaurant_id: 1, number: '4', capacity: 8 },
  { id: 5, restaurant_id: 2, number: '1', capacity: 2 },
  { id: 6, restaurant_id: 2, number: '2', capacity: 4 },
  { id: 7, restaurant_id: 3, number: '1', capacity: 2 },
  { id: 8, restaurant_id: 3, number: '2', capacity: 6 }
]);

// Variables pour les filtres
const filterDate = ref('');
const filterStatus = ref('');
const filterRestaurant = ref('');

// États des modales
const showCreateModal = ref(false);
const showEditModal = ref(false);
const showStatusUpdateModal = ref(false);
const showDeleteReservationModal = ref(false);

// Formulaire de réservation
const reservationForm = ref({
  client_name: '',
  client_email: '',
  client_phone: '',
  reservation_date: '',
  reservation_time: '',
  guest_count: 1,
  notes: '',
  status: 'pending',
  restaurant_id: 1,
  table_id: 1
});

// ID de la réservation sélectionnée
const selectedReservationId = ref(null);

// Données de statut
const statusData = ref({
  status: 'pending'
});

// Paramètres de disponibilité
const availabilityParams = ref({
  date: '',
  time: '',
  party_size: 1
});
const availabilityResult = ref(null);

// Nouveaux états pour le filtrage, le tri et la pagination
const filters = ref({
  date: '',
  status: ''
});

const sortKey = ref('date');
const sortOrder = ref('desc');
const currentPage = ref(1);
const itemsPerPage = ref(10);

// Filtrer les tables en fonction du restaurant sélectionné
const filteredTables = computed(() => {
  return tables.value.filter(table => table.restaurant_id === reservationForm.value.restaurant_id);
});

// Charger les réservations
const loadReservations = async () => {
  loading.value = true;
  error.value = null;
  try {
    const filters = {};
    if (filterDate.value) filters.date = filterDate.value;
    if (filterStatus.value) filters.status = filterStatus.value;
    if (filterRestaurant.value) filters.restaurant_id = filterRestaurant.value;
    
    console.log('Chargement des réservations avec filtres:', filters);
    
    const response = await reservationService.getAll(filters);
    console.log('Réponse du service:', response);
    
    // S'assurer que response.data est un tableau
    if (response && Array.isArray(response.data)) {
      reservations.value = response.data;
      console.log('Réservations chargées:', reservations.value);
    } else {
      console.warn('Format de données inattendu, initialisation avec tableau vide');
      reservations.value = [];
    }
  } catch (err) {
    console.error('Erreur lors du chargement des réservations:', err);
    reservations.value = [];
    error.value = 'Erreur lors du chargement des réservations. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
};

// Méthodes de filtrage et tri
const filteredReservations = computed(() => {
  if (!Array.isArray(reservations.value)) return [];
  
  let result = [...reservations.value];
  
  // Appliquer les filtres
  if (filters.value.date) {
    result = result.filter(r => r && (r.date === filters.value.date || r.reservation_date === filters.value.date));
  }
  
  if (filters.value.status) {
    result = result.filter(r => r && r.status === filters.value.status);
  }
  
  // Appliquer le tri
  result.sort((a, b) => {
    if (!a || !b) return 0;
    
    let modifier = sortOrder.value === 'asc' ? 1 : -1;
    let aValue = a[sortKey.value];
    let bValue = b[sortKey.value];
    
    // Si les valeurs sont undefined ou null, mettre à la fin
    if (aValue === undefined || aValue === null) return 1 * modifier;
    if (bValue === undefined || bValue === null) return -1 * modifier;
    
    // Gestion spéciale pour les dates
    if (sortKey.value === 'date') {
      return new Date(aValue) > new Date(bValue) ? modifier : -modifier;
    }
    
    // Tri alphabétique pour les chaînes
    if (typeof aValue === 'string') {
      return aValue.localeCompare(bValue) * modifier;
    }
    
    // Tri numérique pour les nombres
    return (aValue - bValue) * modifier;
  });
  
  return result;
});

// Pagination
const paginatedReservations = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  return filteredReservations.value.slice(startIndex, startIndex + itemsPerPage.value);
});

const totalPages = computed(() => {
  return Math.ceil(filteredReservations.value.length / itemsPerPage.value);
});

const paginationRange = computed(() => {
  const range = [];
  const maxVisiblePages = 5;
  let startPage = Math.max(1, currentPage.value - Math.floor(maxVisiblePages / 2));
  let endPage = Math.min(totalPages.value, startPage + maxVisiblePages - 1);
  
  // Ajuster le début si nécessaire
  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1);
  }
  
  for (let i = startPage; i <= endPage; i++) {
    range.push(i);
  }
  
  return range;
});

// Méthodes pour les statistiques
const getConfirmedReservations = () => {
  // Vérifier que reservations.value est un tableau avant d'appeler filter
  return Array.isArray(reservations.value) 
    ? reservations.value.filter(r => r.status === 'confirmed').length 
    : 0;
};

const getPendingReservations = () => {
  // Vérifier que reservations.value est un tableau avant d'appeler filter
  return Array.isArray(reservations.value) 
    ? reservations.value.filter(r => r.status === 'pending').length 
    : 0;
};

const getTotalGuests = () => {
  // Vérifier que reservations.value est un tableau avant d'appeler filter
  return Array.isArray(reservations.value)
    ? reservations.value
        .filter(r => r.status !== 'canceled')
        .reduce((total, r) => total + (r.guest_count || r.party_size || 0), 0)
    : 0;
};

const getTodayReservations = () => {
  // Vérifier que reservations.value est un tableau avant d'appeler filter
  if (!Array.isArray(reservations.value)) return 0;
  
  const today = new Date().toISOString().split('T')[0];
  return reservations.value.filter(r => r.date === today || r.reservation_date === today).length;
};

// Fonction pour afficher les notifications
const showNotification = (message, type = 'info') => {
  notification.value = { message, type };
  
  // Utiliser le système de toast
  if (type === 'success') {
    toast.success(message);
  } else if (type === 'error') {
    toast.error(message);
  } else if (type === 'warning') {
    toast.warning(message);
  } else {
    toast.info(message);
  }
  
  // Effacer la notification après 5 secondes
  setTimeout(() => {
    notification.value = null;
  }, 5000);
};

const getNotificationIcon = () => {
  if (!notification.value) return '';
  
  switch (notification.value.type) {
    case 'success': return 'fas fa-check-circle';
    case 'error': return 'fas fa-exclamation-circle';
    case 'warning': return 'fas fa-exclamation-triangle';
    default: return 'fas fa-info-circle';
  }
};

// Méthodes de formatage
const formatDate = (dateStr) => {
  if (!dateStr) return '';
  
  const options = { day: '2-digit', month: '2-digit', year: 'numeric' };
  return new Date(dateStr).toLocaleDateString('fr-FR', options);
};

const formatTime = (timeStr) => {
  if (!timeStr) return '';
  return timeStr.substring(0, 5);
};

// Icônes pour les statuts
const getStatusIcon = (status) => {
  switch (status) {
    case 'confirmed': return 'fas fa-check-circle';
    case 'pending': return 'fas fa-clock';
    case 'canceled': return 'fas fa-ban';
    case 'completed': return 'fas fa-flag-checkered';
    default: return 'fas fa-question-circle';
  }
};

const getStatusText = (status) => {
  switch (status) {
    case 'confirmed': return 'Confirmée';
    case 'pending': return 'En attente';
    case 'canceled': return 'Annulée';
    case 'completed': return 'Terminée';
    default: return 'Inconnu';
  }
};

// Classe pour les lignes du tableau
const getRowClass = (reservation) => {
  switch (reservation.status) {
    case 'confirmed': return 'confirmed-row';
    case 'pending': return 'pending-row';
    case 'canceled': return 'canceled-row';
    case 'completed': return 'completed-row';
    default: return '';
  }
};

// Méthodes de tri
const sortBy = (key) => {
  if (sortKey.value === key) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortKey.value = key;
    sortOrder.value = 'asc';
  }
};

const sortIconClass = (key) => {
  if (sortKey.value !== key) return '';
  return sortOrder.value === 'asc' ? 'fas fa-sort-up' : 'fas fa-sort-down';
};

// Méthodes de pagination
const changePage = (page) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
};

// Méthodes de filtrage
const applyFilters = () => {
  currentPage.value = 1; // Retour à la première page après filtrage
};

const resetFilters = () => {
  filters.value.date = '';
  filters.value.status = '';
  currentPage.value = 1;
};

// Vérification de disponibilité
const checkAvailability = async () => {
  if (!availabilityParams.value.date || !availabilityParams.value.time || availabilityParams.value.party_size < 1) {
    showNotification('Veuillez remplir tous les champs', 'warning');
    return;
  }
  
  loading.value = true;
  try {
    const result = await reservationService.checkAvailability(availabilityParams.value);
    availabilityResult.value = result.available;
    
    if (!result.available) {
      showNotification('Cette plage horaire n\'est pas disponible', 'warning');
    }
  } catch (err) {
    console.error('Erreur lors de la vérification de disponibilité:', err.response?.data || err);
    showNotification('Erreur lors de la vérification de disponibilité', 'error');
    availabilityResult.value = false;
  } finally {
    loading.value = false;
  }
};

// Création d'une réservation à partir des données de disponibilité
const createFromAvailability = () => {
  reservationForm.value.reservation_date = availabilityParams.value.date;
  reservationForm.value.reservation_time = availabilityParams.value.time;
  reservationForm.value.guest_count = availabilityParams.value.party_size;
  
  showCreateModal.value = true;
};

// Fonction pour ouvrir la modale de création
const openCreateModal = () => {
  console.log('Début de l\'ouverture de la modale de création');
  
  // D'abord, fermer toutes les autres modales
  showEditModal.value = false;
  showStatusUpdateModal.value = false;
  showDeleteReservationModal.value = false;
  
  // Réinitialiser le formulaire
  resetForm();
  console.log('Formulaire réinitialisé');
  
  // Enfin, ouvrir la modale de création
  showCreateModal.value = true;
  console.log('État de showCreateModal après ouverture:', showCreateModal.value);
  
  // Forcer une mise à jour du DOM
  nextTick(() => {
    console.log('Modal devrait être visible maintenant');
    // Vérifier si le modal est réellement dans le DOM
    const modal = document.querySelector('.modal-wrapper');
    console.log('Modal présent dans le DOM:', !!modal);
  });
};

// Fonction pour fermer les modales
const closeModals = () => {
  console.log('Fermeture des modales');
  showCreateModal.value = false;
  showEditModal.value = false;
  showStatusUpdateModal.value = false;
  showDeleteReservationModal.value = false;
  selectedReservationId.value = null;
};

// Réinitialisation du formulaire
const resetForm = () => {
  console.log('Réinitialisation du formulaire');
  reservationForm.value = {
    client_name: '',
    client_email: '',
    client_phone: '',
    reservation_date: '',
    reservation_time: '',
    guest_count: 1,
    notes: '',
    status: 'pending',
    restaurant_id: 1,
    table_id: 1
  };
};

// Fonction pour gérer la création de réservation
const handleCreateReservation = async () => {
  console.log('Début de la création de réservation');
  loading.value = true;
  
  try {
    // Vérifier que tous les champs requis sont remplis
    if (!reservationForm.value.client_name || 
        !reservationForm.value.client_email || 
        !reservationForm.value.restaurant_id || 
        !reservationForm.value.table_id || 
        !reservationForm.value.reservation_date || 
        !reservationForm.value.reservation_time || 
        !reservationForm.value.guest_count) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      loading.value = false;
      return;
    }

    console.log('Données du formulaire:', reservationForm.value);

    // Générer un numéro de réservation unique
    const reservationNumber = `RES-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Calculer l'heure de fin (2 heures après l'heure de début)
    const startTime = new Date(`2000-01-01T${reservationForm.value.reservation_time}`);
    const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);
    const formattedEndTime = endTime.toTimeString().slice(0, 5);

    // Générer un code de confirmation
    const confirmationCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    // Préparer les données pour la création de la réservation
    const reservationData = {
      restaurant_id: parseInt(reservationForm.value.restaurant_id),
      table_id: parseInt(reservationForm.value.table_id),
      reservation_number: reservationNumber,
      reservation_date: reservationForm.value.reservation_date,
      reservation_time: reservationForm.value.reservation_time,
      end_time: formattedEndTime,
      party_size: parseInt(reservationForm.value.guest_count),
      status: 'pending',
      notes: reservationForm.value.notes || '',
      confirmation_code: confirmationCode
    };

    // Préparer les données du client
    const customerData = {
      name: reservationForm.value.client_name,
      email: reservationForm.value.client_email,
      phone: reservationForm.value.client_phone || ''
    };

    console.log('Données de réservation à envoyer:', { reservationData, customerData });
    
    // Créer la réservation
    const result = await reservationService.create(reservationData, customerData);
    console.log('Réservation créée avec succès:', result);
    
    // Recharger la liste des réservations
    await loadReservations();
    
    // Afficher un message de succès
    toast.success('Réservation créée avec succès');
    
    // Fermer le modal et réinitialiser le formulaire
    showCreateModal.value = false;
    resetForm();
    
  } catch (error) {
    console.error('Erreur lors de la création de la réservation:', error);
    
    if (error.response?.status === 422) {
      const validationErrors = error.response.data.errors;
      Object.keys(validationErrors).forEach(field => {
        toast.error(`${field}: ${validationErrors[field].join(', ')}`);
      });
    } else {
      toast.error(error.response?.data?.message || 'Erreur lors de la création de la réservation');
    }
  } finally {
    loading.value = false;
  }
};

// Édition d'une réservation
const editReservation = (reservation) => {
  selectedReservationId.value = reservation.id;
  
  // Préparer les données du formulaire à partir de la réservation existante
  reservationForm.value = {
    client_name: reservation.client_name || '',
    client_email: reservation.client_email || '',
    client_phone: reservation.client_phone || '',
    reservation_date: reservation.reservation_date || reservation.date || '',
    reservation_time: reservation.reservation_time || reservation.time || '',
    guest_count: reservation.guest_count || reservation.party_size || 1,
    notes: reservation.notes || '',
    status: reservation.status || 'pending',
    restaurant_id: reservation.restaurant_id || 1,
    table_id: reservation.table_id || 1
  };
  
  // Ouvrir la modale d'édition
  showEditModal.value = true;
};

// Mettre à jour une réservation existante
const updateReservation = async () => {
  if (!selectedReservationId.value) return;
  
  loading.value = true;
  try {
    // Préparer les données du formulaire
    const formData = {
      restaurant_id: reservationForm.value.restaurant_id,
      table_id: reservationForm.value.table_id,
      reservation_date: reservationForm.value.reservation_date,
      reservation_time: reservationForm.value.reservation_time,
      guest_count: reservationForm.value.guest_count,
      status: reservationForm.value.status,
      notes: reservationForm.value.notes
    };
    
    // Créer l'objet avec les données du client
    const customerData = {
      name: reservationForm.value.client_name,
      email: reservationForm.value.client_email,
      phone: reservationForm.value.client_phone || ''
    };
    
    // Mettre à jour la réservation
    await reservationService.update(selectedReservationId.value, formData, customerData);
    
    // Recharger les réservations et afficher une notification
    await loadReservations();
    showNotification('Réservation mise à jour avec succès', 'success');
    closeModals();
  } catch (err) {
    console.error('Erreur lors de la mise à jour de la réservation:', err);
    error.value = 'Erreur lors de la mise à jour de la réservation';
  } finally {
    loading.value = false;
  }
};

// Mise à jour du statut
const showStatusModal = (reservation) => {
  selectedReservationId.value = reservation.id;
  statusData.value.status = reservation.status;
  showStatusUpdateModal.value = true;
};

const updateReservationStatus = async () => {
  if (!selectedReservationId.value) return;
  
  loading.value = true;
  try {
    await reservationService.updateStatus(selectedReservationId.value, statusData.value);
    showNotification('Statut mis à jour avec succès', 'success');
    closeModals();
    await loadReservations();
  } catch (err) {
    console.error('Erreur lors de la mise à jour du statut:', err);
    showNotification('Erreur lors de la mise à jour du statut', 'error');
  } finally {
    loading.value = false;
  }
};

// Confirmation d'une réservation
const confirmReservationAction = async (id) => {
  loading.value = true;
  try {
    await reservationService.confirmReservation(id);
    showNotification('Réservation confirmée avec succès', 'success');
    await loadReservations();
  } catch (err) {
    console.error('Erreur lors de la confirmation:', err);
    showNotification('Erreur lors de la confirmation de la réservation', 'error');
  } finally {
    loading.value = false;
  }
};

// Suppression d'une réservation
const showDeleteModal = (reservation) => {
  selectedReservationId.value = reservation.id;
  showDeleteReservationModal.value = true;
};

const deleteReservation = async () => {
  if (!selectedReservationId.value) return;
  
  loading.value = true;
  try {
    await reservationService.delete(selectedReservationId.value);
    showNotification('Réservation supprimée avec succès', 'success');
    closeModals();
    await loadReservations();
  } catch (err) {
    console.error('Erreur lors de la suppression:', err);
    showNotification('Erreur lors de la suppression de la réservation', 'error');
  } finally {
    loading.value = false;
  }
};

// Initialisation des données au chargement
onMounted(async () => {
  try {
    // Définir loading à true pour montrer le chargement
    loading.value = true;
    
    // Charger les réservations avant tout
    await loadReservations();
    
    // Initialiser la date du jour pour la vérification de disponibilité
    const today = new Date().toISOString().split('T')[0];
    availabilityParams.value.date = today;
  } catch (err) {
    console.error('Erreur lors de l\'initialisation:', err);
    error.value = 'Erreur lors du chargement des données. Veuillez rafraîchir la page.';
  } finally {
    loading.value = false;
  }
});

// Observer les changements de filtres pour mettre à jour la pagination
watch(
  () => [filters.value.date, filters.value.status],
  () => {
    currentPage.value = 1;
  }
);
</script>

<style scoped>
/* Styles généraux de la page */
.reservation-page {
  padding: 1.5rem;
  min-height: 100vh;
  background-color: #f8f9fa;
  color: #333;
  font-family: 'Roboto', Arial, sans-serif;
}

/* En-tête de page avec animation */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #e0e0e0;
  animation: fadeInDown 0.5s ease-out;
}

.header-content h1 {
  margin: 0;
  color: #1976D2;
  font-size: 2rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-description {
  color: #666;
  margin: 0.5rem 0 0;
  font-size: 1rem;
  max-width: 600px;
}

/* Boutons */
.btn-primary {
  background-color: #1976D2;
  color: white;
  border: none;
  padding: 0.7rem 1.2rem;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.btn-primary:hover {
  background-color: #1565C0;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

/* Layout à deux colonnes */
.dashboard-content {
  margin-top: 2rem;
}

.two-column-layout {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 1.5rem;
  margin-top: 1.5rem;
}

@media (max-width: 1200px) {
  .two-column-layout {
    grid-template-columns: 1fr;
  }
}

/* Cartes de statistiques */
.stats-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  background-color: #e3f2fd;
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 1rem;
  color: #1976D2;
}

.stat-info {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 600;
  color: #333;
  line-height: 1;
}

.stat-label {
  font-size: 0.9rem;
  color: #666;
  margin-top: 0.3rem;
}

/* Cartes de contenu */
.card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 1.5rem;
  overflow: hidden;
  transition: box-shadow 0.3s ease;
}

.card:hover {
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card-header {
  padding: 1.2rem 1.5rem;
  border-bottom: 1px solid #eee;
  background-color: #f8f9fa;
}

.card-header h2 {
  margin: 0;
  font-size: 1.3rem;
  font-weight: 500;
  color: #333;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-header h2 i {
  color: #1976D2;
}

.card-body {
  padding: 1.5rem;
}

/* Formulaires */
.form-group {
  margin-bottom: 1.2rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.form-group label i {
  color: #1976D2;
}

.form-control {
  width: 100%;
  padding: 0.7rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-control:focus {
  border-color: #1976D2;
  outline: none;
  box-shadow: 0 0 0 3px rgba(25, 118, 210, 0.1);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.wide {
  grid-column: span 2;
}

/* Formulaire de disponibilité */
.availability-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  align-items: end;
}

.btn-check-availability {
  background-color: #1976D2;
  color: white;
  border: none;
  padding: 0.7rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-check-availability:hover {
  background-color: #1565C0;
}

/* Résultat de disponibilité */
.availability-result {
  margin-top: 1.5rem;
  animation: fadeIn 0.5s ease-out;
}

.result-card {
  padding: 1.5rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.result-card.available {
  background-color: #e8f5e9;
  border: 1px solid #c8e6c9;
}

.result-card.unavailable {
  background-color: #ffebee;
  border: 1px solid #ffcdd2;
}

.result-icon {
  font-size: 2rem;
  margin-right: 1rem;
}

.result-card.available .result-icon {
  color: #4caf50;
}

.result-card.unavailable .result-icon {
  color: #f44336;
}

.result-content h3 {
  margin: 0 0 0.5rem;
  font-size: 1.2rem;
  font-weight: 500;
}

.result-content p {
  margin: 0 0 1rem;
  color: #555;
}

.btn-create-from-availability {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.6rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-create-from-availability:hover {
  background-color: #388e3c;
}

/* Filtres */
.filter-form {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
  align-items: end;
}

.btn-reset-filters {
  background-color: #f5f5f5;
  color: #555;
  border: 1px solid #ddd;
  padding: 0.7rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-reset-filters:hover {
  background-color: #e0e0e0;
}

/* Tableau des réservations */
.table-container {
  overflow-x: auto;
  margin-bottom: 1rem;
}

.reservations-table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
}

.reservations-table th {
  background-color: #f5f5f5;
  padding: 0.8rem 1rem;
  text-align: left;
  font-weight: 500;
  color: #555;
  border-bottom: 2px solid #ddd;
  cursor: pointer;
  transition: background-color 0.2s ease;
  position: relative;
}

.reservations-table th:hover {
  background-color: #e0e0e0;
}

.reservations-table th i {
  margin-left: 0.3rem;
  font-size: 0.8rem;
}

.reservations-table td {
  padding: 1rem;
  border-bottom: 1px solid #eee;
  vertical-align: middle;
}

.reservations-table tr {
  transition: background-color 0.2s ease;
}

.reservations-table tr:hover {
  background-color: #f9f9f9;
}

/* Classes pour les statuts des lignes */
.confirmed-row {
  background-color: rgba(200, 230, 201, 0.2);
}

.pending-row {
  background-color: rgba(255, 249, 196, 0.2);
}

.canceled-row {
  background-color: rgba(255, 205, 210, 0.2);
  color: #999;
}

.completed-row {
  background-color: rgba(225, 245, 254, 0.2);
}

/* Badges de statut */
.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.3rem 0.6rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 500;
  gap: 0.3rem;
}

.status-badge.confirmed {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-badge.pending {
  background-color: #fff9c4;
  color: #f57f17;
}

.status-badge.canceled {
  background-color: #ffebee;
  color: #c62828;
}

.status-badge.completed {
  background-color: #e1f5fe;
  color: #0277bd;
}

/* Cellules spéciales du tableau */
.client-info {
  display: flex;
  flex-direction: column;
}

.client-name {
  font-weight: 500;
}

.client-contact {
  font-size: 0.8rem;
  color: #666;
  margin-top: 0.2rem;
}

.party-size-cell {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Boutons d'action dans le tableau */
.actions {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 0.9rem;
}

.btn-icon.edit {
  background-color: #e3f2fd;
  color: #1976D2;
}

.btn-icon.edit:hover {
  background-color: #bbdefb;
}

.btn-icon.confirm {
  background-color: #e8f5e9;
  color: #4caf50;
}

.btn-icon.confirm:hover {
  background-color: #c8e6c9;
}

.btn-icon.status {
  background-color: #fff8e1;
  color: #ff9800;
}

.btn-icon.status:hover {
  background-color: #ffe0b2;
}

.btn-icon.delete {
  background-color: #ffebee;
  color: #f44336;
}

.btn-icon.delete:hover {
  background-color: #ffcdd2;
}

.btn-icon:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Pagination */
.pagination {
  display: flex;
  justify-content: center;
  gap: 0.3rem;
  margin-top: 1.5rem;
}

.pagination-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-btn.active {
  background-color: #1976D2;
  color: white;
  border-color: #1976D2;
}

.pagination-btn:hover:not(.active):not(:disabled) {
  background-color: #f5f5f5;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* État vide */
.empty-state {
  text-align: center;
  padding: 3rem 1rem;
  color: #666;
}

.empty-icon {
  font-size: 3rem;
  color: #ccc;
  margin-bottom: 1rem;
}

/* Notifications */
.notification {
  position: fixed;
  top: 1rem;
  right: 1rem;
  padding: 1rem;
  border-radius: 4px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  max-width: 350px;
  animation: slideInRight 0.3s ease-out;
}

.notification.success {
  background-color: #e8f5e9;
  border-left: 4px solid #4caf50;
  color: #2e7d32;
}

.notification.error {
  background-color: #ffebee;
  border-left: 4px solid #f44336;
  color: #c62828;
}

.notification.warning {
  background-color: #fff8e1;
  border-left: 4px solid #ffc107;
  color: #f57f17;
}

.notification.info {
  background-color: #e3f2fd;
  border-left: 4px solid #2196f3;
  color: #0d47a1;
}

.close-notification {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: inherit;
  margin-left: auto;
}

/* Message d'erreur */
.error-message {
  background-color: #ffebee;
  padding:.75rem 1rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.error-message i {
  color: #f44336;
  font-size: 1.2rem;
}

.btn-retry {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  transition: background-color 0.2s ease;
}

.btn-retry:hover {
  background-color: #e53935;
}

/* Modaux */
.modal-wrapper {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 9998;
}

.modal-dialog {
  position: relative;
  width: 90%;
  max-width: 600px;
  max-height: 90vh;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 5px 20px rgba(0, 0, 0, 0.15);
  z-index: 9999;
  overflow-y: auto;
}

.modal-content {
  padding: 20px;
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
  font-size: 1.3rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.modal-body {
  padding: 20px;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
}

.close-btn:hover {
  color: #f44336;
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes slideInRight {
  from {
    opacity: 0;
    transform: translateX(30px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* Adaptations responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .btn-primary {
    margin-top: 1rem;
  }
  
  .stats-cards {
    grid-template-columns: 1fr 1fr;
  }
  
  .availability-form,
  .filter-form {
    grid-template-columns: 1fr;
  }
  
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .status-options {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .stats-cards {
    grid-template-columns: 1fr;
  }
  
  .reservations-table th,
  .reservations-table td {
    padding: 0.6rem;
  }
  
  .actions {
    flex-wrap: wrap;
  }
}
</style> 