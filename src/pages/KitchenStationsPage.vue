<template>
  <div class="kitchen-stations-page">
    <div class="page-header">
      <h1>Stations de Cuisine</h1>
      <button class="btn btn-primary" @click="openCreateModal">
        <i class="fas fa-plus"></i> Nouvelle Station
      </button>
    </div>

    <div class="search-filter-container">
      <div class="search-box">
        <i class="fas fa-search"></i>
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Rechercher une station..."
          @input="filterStations"
        />
      </div>
    </div>

    <div class="stations-container">
      <div v-if="loading" class="loading-spinner">
        <i class="fas fa-spinner fa-spin"></i>
        <span>Chargement des stations...</span>
      </div>
      
      <div v-else-if="filteredStations.length === 0" class="no-stations">
        <i class="fas fa-exclamation-circle"></i>
        <p>Aucune station de cuisine trouvée</p>
      </div>
      
      <div v-else class="stations-grid">
        <div 
          v-for="station in filteredStations" 
          :key="station.id" 
          class="station-card"
        >
          <div class="station-header">
            <h3>{{ station.name }}</h3>
            <div class="station-actions">
              <button class="action-btn edit-btn" @click="openEditModal(station)">
                <i class="fas fa-edit"></i>
              </button>
              <button class="action-btn delete-btn" @click="openDeleteModal(station)">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="station-body">
            <p><i class="fas fa-info-circle"></i> {{ station.description || 'Aucune description' }}</p>
            <p><i class="fas fa-map-marker-alt"></i> {{ station.location || 'Emplacement non spécifié' }}</p>
            <p>
              <i class="fas fa-toggle-on" v-if="station.active"></i>
              <i class="fas fa-toggle-off" v-else></i>
              {{ station.active ? 'Active' : 'Inactive' }}
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal de création -->
    <div class="modal" v-if="showCreateModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Nouvelle Station de Cuisine</h2>
          <button class="close-btn" @click="showCreateModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="name">Nom*</label>
            <input id="name" type="text" v-model="newStation.name" required />
            <p class="error-message" v-if="errors.name">{{ errors.name[0] }}</p>
          </div>
          <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" v-model="newStation.description"></textarea>
            <p class="error-message" v-if="errors.description">{{ errors.description[0] }}</p>
          </div>
          <div class="form-group">
            <label for="location">Emplacement</label>
            <input id="location" type="text" v-model="newStation.location" />
            <p class="error-message" v-if="errors.location">{{ errors.location[0] }}</p>
          </div>
          <div class="form-group">
            <label for="restaurant_id">Restaurant ID*</label>
            <input id="restaurant_id" type="number" v-model.number="newStation.restaurant_id" required />
            <p class="error-message" v-if="errors.restaurant_id">{{ errors.restaurant_id[0] }}</p>
          </div>
          <div class="form-group">
            <label for="maximum_load">Capacité maximale*</label>
            <input id="maximum_load" type="number" v-model.number="newStation.maximum_load" required />
            <p class="error-message" v-if="errors.maximum_load">{{ errors.maximum_load[0] }}</p>
          </div>
          <div class="form-group">
            <label for="average_preparation_time">Temps moyen de préparation (minutes)*</label>
            <input id="average_preparation_time" type="number" v-model.number="newStation.average_preparation_time" required />
            <p class="error-message" v-if="errors.average_preparation_time">{{ errors.average_preparation_time[0] }}</p>
          </div>
          <div class="form-group">
            <label for="preparation_items">Éléments de préparation*</label>
            <textarea 
              id="preparation_items" 
              v-model="preparationItemsString" 
              placeholder="Entrer les éléments séparés par des virgules"
              @input="newStation.preparation_items = stringToPreparationItems($event.target.value)"
            ></textarea>
            <p class="error-message" v-if="errors.preparation_items">{{ errors.preparation_items[0] }}</p>
          </div>
          <div class="form-group">
            <label class="checkbox-container">
              <input type="checkbox" v-model="newStation.active" />
              <span class="checkmark"></span>
              Active
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCreateModal = false">Annuler</button>
          <button class="btn btn-primary" @click="createStation" :disabled="isSubmitting">
            <i class="fas fa-spinner fa-spin" v-if="isSubmitting"></i>
            Créer
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de modification -->
    <div class="modal" v-if="showEditModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Modifier Station de Cuisine</h2>
          <button class="close-btn" @click="showEditModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="edit-name">Nom*</label>
            <input id="edit-name" type="text" v-model="editingStation.name" required />
            <p class="error-message" v-if="errors.name">{{ errors.name[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-description">Description</label>
            <textarea id="edit-description" v-model="editingStation.description"></textarea>
            <p class="error-message" v-if="errors.description">{{ errors.description[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-location">Emplacement</label>
            <input id="edit-location" type="text" v-model="editingStation.location" />
            <p class="error-message" v-if="errors.location">{{ errors.location[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-restaurant_id">Restaurant ID*</label>
            <input id="edit-restaurant_id" type="number" v-model.number="editingStation.restaurant_id" required />
            <p class="error-message" v-if="errors.restaurant_id">{{ errors.restaurant_id[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-maximum_load">Capacité maximale*</label>
            <input id="edit-maximum_load" type="number" v-model.number="editingStation.maximum_load" required />
            <p class="error-message" v-if="errors.maximum_load">{{ errors.maximum_load[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-average_preparation_time">Temps moyen de préparation (minutes)*</label>
            <input id="edit-average_preparation_time" type="number" v-model.number="editingStation.average_preparation_time" required />
            <p class="error-message" v-if="errors.average_preparation_time">{{ errors.average_preparation_time[0] }}</p>
          </div>
          <div class="form-group">
            <label for="edit-preparation_items">Éléments de préparation*</label>
            <textarea 
              id="edit-preparation_items" 
              v-model="editPreparationItemsString" 
              placeholder="Entrer les éléments séparés par des virgules"
              @input="editingStation.preparation_items = stringToPreparationItems($event.target.value)"
            ></textarea>
            <p class="error-message" v-if="errors.preparation_items">{{ errors.preparation_items[0] }}</p>
          </div>
          <div class="form-group">
            <label class="checkbox-container">
              <input type="checkbox" v-model="editingStation.active" />
              <span class="checkmark"></span>
              Active
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showEditModal = false">Annuler</button>
          <button class="btn btn-primary" @click="updateStation" :disabled="isSubmitting">
            <i class="fas fa-spinner fa-spin" v-if="isSubmitting"></i>
            Mettre à Jour
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de suppression -->
    <div class="modal" v-if="showDeleteModal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Supprimer Station de Cuisine</h2>
          <button class="close-btn" @click="showDeleteModal = false">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <p>Êtes-vous sûr de vouloir supprimer la station <strong>{{ stationToDelete?.name }}</strong> ?</p>
          <p class="warning"><i class="fas fa-exclamation-triangle"></i> Cette action est irréversible.</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showDeleteModal = false">Annuler</button>
          <button class="btn btn-danger" @click="deleteStation" :disabled="isSubmitting">
            <i class="fas fa-spinner fa-spin" v-if="isSubmitting"></i>
            Supprimer
          </button>
        </div>
      </div>
    </div>

    <!-- Notification -->
    <div v-if="notification.show" :class="['notification', notification.type]">
      <i :class="['fas', notification.icon]"></i>
      <span>{{ notification.message }}</span>
      <button class="close-notification" @click="closeNotification">
        <i class="fas fa-times"></i>
      </button>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { ref, reactive, onMounted } from 'vue';

export default {
  name: 'KitchenStationsPage',
  setup() {
    const stations = ref([]);
    const filteredStations = ref([]);
    const loading = ref(true);
    const searchQuery = ref('');
    const isSubmitting = ref(false);
    const errors = ref({});

    // Refs pour les items de préparation textareas
    const preparationItemsString = ref('');
    const editPreparationItemsString = ref('');

    // Modals state
    const showCreateModal = ref(false);
    const showEditModal = ref(false);
    const showDeleteModal = ref(false);

    // Form data
    const newStation = reactive({
      name: '',
      description: '',
      location: '',
      active: true,
      restaurant_id: 1,
      preparation_items: [],
      maximum_load: 10,
      average_preparation_time: 15
    });

    const editingStation = reactive({
      id: null,
      name: '',
      description: '',
      location: '',
      active: true,
      restaurant_id: 1,
      preparation_items: [],
      maximum_load: 10,
      average_preparation_time: 15
    });

    const stationToDelete = ref(null);

    // Notification
    const notification = reactive({
      show: false,
      message: '',
      type: 'success',
      icon: 'fa-check-circle',
      timeout: null
    });

    // Helpers pour gérer preparation_items
    const preparationItemsToString = (items) => {
      return Array.isArray(items) ? items.join(', ') : '';
    };

    const stringToPreparationItems = (str) => {
      return str.split(',').map(item => item.trim()).filter(item => item);
    };

    // Fetch all kitchen stations
    const fetchStations = async () => {
      loading.value = true;
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:8000/api/v1/kitchen-stations', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true,
          maxContentLength: 5000,
          maxBodyLength: 5000
        });
        stations.value = response.data;
        filteredStations.value = [...stations.value];
      } catch (error) {
        console.error('Erreur lors du chargement des stations de cuisine:', error);
        showNotification('Erreur lors du chargement des stations de cuisine', 'error', 'fa-exclamation-circle');
      } finally {
        loading.value = false;
      }
    };

    // Filter stations by search query
    const filterStations = () => {
      if (!searchQuery.value) {
        filteredStations.value = [...stations.value];
        return;
      }

      const query = searchQuery.value.toLowerCase();
      filteredStations.value = stations.value.filter(station => 
        station.name.toLowerCase().includes(query) || 
        (station.description && station.description.toLowerCase().includes(query)) ||
        (station.location && station.location.toLowerCase().includes(query))
      );
    };

    // Create a new kitchen station
    const createStation = async () => {
      isSubmitting.value = true;
      errors.value = {};

      // S'assurer que preparation_items est un tableau avant l'envoi
      if (typeof preparationItemsString.value === 'string') {
        newStation.preparation_items = stringToPreparationItems(preparationItemsString.value);
      }

      try {
        const token = localStorage.getItem('token');
        const response = await axios.post('http://localhost:8000/api/v1/kitchen-stations', newStation, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true,
          maxContentLength: 5000,
          maxBodyLength: 5000
        });
        stations.value.push(response.data);
        filteredStations.value = [...stations.value];
        resetNewStationForm();
        showCreateModal.value = false;
        showNotification('Station de cuisine créée avec succès', 'success', 'fa-check-circle');
      } catch (error) {
        console.error('Erreur lors de la création de la station:', error);
        
        if (error.response && error.response.data && error.response.data.errors) {
          errors.value = error.response.data.errors;
        }
        
        showNotification('Erreur lors de la création de la station', 'error', 'fa-exclamation-circle');
      } finally {
        isSubmitting.value = false;
      }
    };

    // Update a kitchen station
    const updateStation = async () => {
      isSubmitting.value = true;
      errors.value = {};

      // S'assurer que preparation_items est un tableau avant l'envoi
      if (typeof editPreparationItemsString.value === 'string') {
        editingStation.preparation_items = stringToPreparationItems(editPreparationItemsString.value);
      }

      try {
        const token = localStorage.getItem('token');
        const response = await axios.put(`http://localhost:8000/api/v1/kitchen-stations/${editingStation.id}`, {
          name: editingStation.name,
          description: editingStation.description,
          location: editingStation.location,
          active: editingStation.active,
          restaurant_id: editingStation.restaurant_id,
          preparation_items: editingStation.preparation_items,
          maximum_load: editingStation.maximum_load,
          average_preparation_time: editingStation.average_preparation_time
        }, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true,
          maxContentLength: 5000,
          maxBodyLength: 5000
        });

        const index = stations.value.findIndex(s => s.id === editingStation.id);
        if (index !== -1) {
          stations.value[index] = response.data;
          filteredStations.value = [...stations.value];
        }

        showEditModal.value = false;
        showNotification('Station de cuisine mise à jour avec succès', 'success', 'fa-check-circle');
      } catch (error) {
        console.error('Erreur lors de la mise à jour de la station:', error);
        
        if (error.response && error.response.data && error.response.data.errors) {
          errors.value = error.response.data.errors;
        }
        
        showNotification('Erreur lors de la mise à jour de la station', 'error', 'fa-exclamation-circle');
      } finally {
        isSubmitting.value = false;
      }
    };

    // Delete a kitchen station
    const deleteStation = async () => {
      if (!stationToDelete.value) return;
      
      isSubmitting.value = true;
      
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:8000/api/v1/kitchen-stations/${stationToDelete.value.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          withCredentials: true,
          maxContentLength: 5000,
          maxBodyLength: 5000
        });
        
        stations.value = stations.value.filter(s => s.id !== stationToDelete.value.id);
        filteredStations.value = filteredStations.value.filter(s => s.id !== stationToDelete.value.id);
        
        showDeleteModal.value = false;
        stationToDelete.value = null;
        
        showNotification('Station de cuisine supprimée avec succès', 'success', 'fa-check-circle');
      } catch (error) {
        console.error('Erreur lors de la suppression de la station:', error);
        showNotification('Erreur lors de la suppression de la station', 'error', 'fa-exclamation-circle');
      } finally {
        isSubmitting.value = false;
      }
    };

    // Modal handlers
    const openCreateModal = () => {
      resetNewStationForm();
      preparationItemsString.value = '';
      errors.value = {};
      showCreateModal.value = true;
    };

    const openEditModal = (station) => {
      editingStation.id = station.id;
      editingStation.name = station.name;
      editingStation.description = station.description || '';
      editingStation.location = station.location || '';
      editingStation.active = !!station.active;
      editingStation.restaurant_id = station.restaurant_id || 1;
      editingStation.preparation_items = station.preparation_items || [];
      editingStation.maximum_load = station.maximum_load || 10;
      editingStation.average_preparation_time = station.average_preparation_time || 15;
      
      // Initialiser la chaîne de caractères pour l'affichage
      editPreparationItemsString.value = preparationItemsToString(editingStation.preparation_items);
      
      errors.value = {};
      showEditModal.value = true;
    };

    const openDeleteModal = (station) => {
      stationToDelete.value = station;
      showDeleteModal.value = true;
    };

    // Reset form
    const resetNewStationForm = () => {
      newStation.name = '';
      newStation.description = '';
      newStation.location = '';
      newStation.active = true;
      newStation.restaurant_id = 1;
      newStation.preparation_items = [];
      newStation.maximum_load = 10;
      newStation.average_preparation_time = 15;
    };

    // Notification handler
    const showNotification = (message, type = 'success', icon = 'fa-check-circle') => {
      if (notification.timeout) {
        clearTimeout(notification.timeout);
      }
      
      notification.show = true;
      notification.message = message;
      notification.type = type;
      notification.icon = icon;
      
      notification.timeout = setTimeout(() => {
        notification.show = false;
      }, 5000);
    };

    const closeNotification = () => {
      notification.show = false;
      if (notification.timeout) {
        clearTimeout(notification.timeout);
      }
    };

    onMounted(() => {
      fetchStations();
    });

    return {
      stations,
      filteredStations,
      loading,
      searchQuery,
      isSubmitting,
      errors,
      showCreateModal,
      showEditModal,
      showDeleteModal,
      newStation,
      editingStation,
      stationToDelete,
      notification,
      preparationItemsString,
      editPreparationItemsString,
      preparationItemsToString,
      stringToPreparationItems,
      fetchStations,
      filterStations,
      createStation,
      updateStation,
      deleteStation,
      openCreateModal,
      openEditModal,
      openDeleteModal,
      closeNotification
    };
  }
};
</script>

<style scoped>
.kitchen-stations-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  font-size: 1.8rem;
  color: #333;
}

.search-filter-container {
  margin-bottom: 20px;
}

.search-box {
  position: relative;
  max-width: 400px;
}

.search-box input {
  width: 100%;
  padding: 10px 10px 10px 35px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.search-box i {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: #888;
}

.stations-container {
  min-height: 300px;
}

.loading-spinner {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 300px;
  color: #666;
}

.loading-spinner i {
  font-size: 2rem;
  margin-bottom: 10px;
}

.no-stations {
  text-align: center;
  padding: 50px 0;
  color: #666;
}

.no-stations i {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #999;
}

.stations-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.station-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
  background-color: #fff;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.station-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.station-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background-color: #f8f9fa;
  border-bottom: 1px solid #eee;
}

.station-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: #333;
}

.station-actions {
  display: flex;
  gap: 5px;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  width: 30px;
  height: 30px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s;
}

.edit-btn {
  color: #007bff;
}

.edit-btn:hover {
  background-color: rgba(0, 123, 255, 0.1);
}

.delete-btn {
  color: #dc3545;
}

.delete-btn:hover {
  background-color: rgba(220, 53, 69, 0.1);
}

.station-body {
  padding: 15px;
}

.station-body p {
  margin: 0 0 10px;
  color: #666;
  display: flex;
  align-items: center;
}

.station-body i {
  width: 20px;
  margin-right: 8px;
  color: #888;
}

.station-body i.fa-toggle-on {
  color: #28a745;
}

.station-body i.fa-toggle-off {
  color: #dc3545;
}

/* Modal styles */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background-color: #fff;
  border-radius: 8px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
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
  font-size: 1.4rem;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.2rem;
  cursor: pointer;
  color: #666;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 15px 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #333;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-group textarea {
  min-height: 100px;
  resize: vertical;
}

.checkbox-container {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.checkbox-container input {
  margin-right: 8px;
  width: auto;
}

.error-message {
  color: #dc3545;
  font-size: 0.85rem;
  margin-top: 5px;
}

.warning {
  color: #dc3545;
  font-weight: 500;
}

.warning i {
  margin-right: 5px;
}

/* Button styles */
.btn {
  padding: 8px 15px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.btn i {
  margin-right: 5px;
}

.btn-primary {
  background-color: #007bff;
  color: white;
}

.btn-primary:hover {
  background-color: #0069d9;
}

.btn-secondary {
  background-color: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background-color: #5a6268;
}

.btn-danger {
  background-color: #dc3545;
  color: white;
}

.btn-danger:hover {
  background-color: #c82333;
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

/* Notification */
.notification {
  position: fixed;
  bottom: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  max-width: 350px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  z-index: 1100;
  animation: slideIn 0.3s ease-out forwards;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.notification.success {
  background-color: #d4edda;
  color: #155724;
  border-left: 4px solid #28a745;
}

.notification.error {
  background-color: #f8d7da;
  color: #721c24;
  border-left: 4px solid #dc3545;
}

.notification i {
  margin-right: 10px;
  font-size: 1.1rem;
}

.close-notification {
  background: none;
  border: none;
  color: inherit;
  margin-left: 15px;
  cursor: pointer;
  font-size: 0.9rem;
}

/* Responsive styles */
@media (max-width: 768px) {
  .stations-grid {
    grid-template-columns: 1fr;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .modal-content {
    width: 90%;
  }
}

@media (max-width: 480px) {
  .modal-content {
    width: 95%;
  }
}
</style> 