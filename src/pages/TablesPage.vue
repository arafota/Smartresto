<template>
  <div>
  <div class="tables-page">
    <h1 class="page-title">Gestion des Tables</h1>

    <!-- Barre d'actions -->
    <div class="action-bar">
      <div class="search-filter">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Rechercher une table..."
          class="search-input"
        />
        <select v-model="statusFilter" class="filter-select">
          <option value="all">Toutes les tables</option>
          <option value="available">Disponibles</option>
          <option value="occupied">Occupées</option>
          <option value="reserved">Réservées</option>
        </select>
      </div>
      <button @click="createNewTable()" class="btn btn-primary">
        <i class="fas fa-plus"></i> Nouvelle Table
      </button>
    </div>

    <!-- Notifications -->
    <div v-if="notification.show" :class="['notification', notification.type]">
      {{ notification.message }}
    </div>

    <!-- Chargement -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des tables...</p>
    </div>

    <!-- État vide -->
    <div v-else-if="filteredTables.length === 0" class="empty-state">
      <i class="fas fa-chair empty-icon"></i>
      <p>Aucune table trouvée. Ajoutez-en une nouvelle!</p>
    </div>

    <!-- Grille de tables -->
    <div v-else class="tables-grid">
      <div v-for="table in filteredTables" :key="table.id" 
           class="table-card" 
           :class="{ 'available': table.status === 'available', 'occupied': table.status === 'occupied', 'reserved': table.status === 'reserved' }">
        <div class="table-header">
          <h3>Table #{{ table.number }}</h3>
          <div class="status-badge" :class="table.status">
            {{ getStatusLabel(table.status) }}
          </div>
        </div>
        
        <div class="table-body">
          <div class="table-info">
            <div class="info-row">
              <i class="fas fa-users"></i>
              <span>{{ table.capacity }} personne{{ table.capacity > 1 ? 's' : '' }}</span>
            </div>
            <div class="info-row" v-if="table.location">
              <i class="fas fa-map-marker-alt"></i>
              <span>{{ table.location }}</span>
            </div>
            <div class="info-row" v-if="table.status === 'occupied'">
              <i class="fas fa-clock"></i>
              <span>Occupée depuis {{ formatTime(table.occupied_at) }}</span>
            </div>
            <div class="info-row" v-if="table.status === 'reserved'">
              <i class="fas fa-calendar-alt"></i>
              <span>Réservée pour {{ formatTime(table.reserved_at) }}</span>
            </div>
          </div>
        </div>
        
        <div class="table-actions">
          <button @click="editTable(table)" class="btn btn-edit" title="Modifier">
            <i class="fas fa-edit"></i>
          </button>
          <button @click="changeStatus(table, 'available')" class="btn btn-available" title="Marquer comme disponible" v-if="table.status !== 'available'">
            <i class="fas fa-check-circle"></i>
          </button>
          <button @click="changeStatus(table, 'occupied')" class="btn btn-occupied" title="Marquer comme occupée" v-if="table.status !== 'occupied'">
            <i class="fas fa-utensils"></i>
          </button>
          <button @click="changeStatus(table, 'reserved')" class="btn btn-reserved" title="Marquer comme réservée" v-if="table.status !== 'reserved'">
            <i class="fas fa-calendar-check"></i>
          </button>
          <button @click="confirmDelete(table)" class="btn btn-delete" title="Supprimer">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de création/édition de table -->
    <div v-if="showForm" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <h2>{{ editingTable ? 'Modifier la table' : 'Ajouter une nouvelle table' }}</h2>
          <button @click="showForm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="number">Numéro de la table</label>
            <input 
              id="number" 
              type="text" 
              v-model="newTable.number" 
              class="form-control"
              placeholder="Ex: 1"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="name">Nom de la table</label>
            <input 
              id="name" 
              type="text" 
              v-model="newTable.name" 
              class="form-control"
              placeholder="Ex: Table du coin"
            />
            <small class="form-text text-muted">Si vide, "Table + numéro" sera utilisé</small>
          </div>
          
          <div class="form-group">
            <label for="capacity">Capacité</label>
            <input 
              id="capacity" 
              type="number" 
              v-model="newTable.capacity" 
              class="form-control"
              min="1"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="restaurant_id">Restaurant</label>
            <select 
              id="restaurant_id" 
              v-model="newTable.restaurant_id" 
              class="form-control"
              required
            >
              <option v-for="restaurant in restaurants" :key="restaurant.id" :value="restaurant.id">
                {{ restaurant.name || 'Restaurant principal' }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="location">Emplacement</label>
            <select 
              id="location" 
              v-model="newTable.location" 
              class="form-control"
            >
              <option value="">-- Sélectionner un emplacement --</option>
              <option value="Intérieur">Intérieur</option>
              <option value="Terrasse">Terrasse</option>
              <option value="Étage">Étage</option>
              <option value="VIP">Espace VIP</option>
              <option value="Bar">Bar</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="status">Statut</label>
            <select 
              id="status" 
              v-model="newTable.status" 
              class="form-control"
            >
              <option value="available">Disponible</option>
              <option value="occupied">Occupée</option>
              <option value="reserved">Réservée</option>
            </select>
          </div>
          
          <div v-if="newTable.status === 'reserved'" class="form-group">
            <label for="reserved_at">Date et heure de réservation</label>
            <input 
              id="reserved_at" 
              type="datetime-local" 
              v-model="newTable.reserved_at" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="description">Notes / Description</label>
            <textarea 
              id="description" 
              v-model="newTable.description" 
              class="form-control"
              placeholder="Notes supplémentaires à propos de cette table"
              rows="3"
            ></textarea>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="showForm = false" class="btn-cancel">Annuler</button>
          <button @click="saveTable()" class="btn-save">Enregistrer</button>
        </div>
      </div>
    </div>
    
    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteConfirm" class="modal-overlay">
      <div class="modal-container delete-modal">
        <div class="modal-header">
          <h2>Confirmation de suppression</h2>
          <button @click="showDeleteConfirm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="warning-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <p>
            Êtes-vous sûr de vouloir supprimer la table #{{ selectedTable?.number }} ?
          </p>
          <p class="warning-text">
            Cette action est irréversible.
          </p>
        </div>
        
        <div class="modal-footer">
          <button @click="showDeleteConfirm = false" class="btn-cancel">Annuler</button>
          <button @click="deleteTable()" class="btn-delete">Supprimer</button>
        </div>
      </div>
    </div>
  </div>
</div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'TablesPage',
  data() {
    return {
      tables: [],
      restaurants: [],
      loading: true,
      searchQuery: '',
      statusFilter: 'all',
      showForm: false,
      showDeleteConfirm: false,
      editingTable: null,
      selectedTable: null,
      newTable: {
        number: '',
        capacity: 4,
        location: '',
        status: 'available',
        description: '',
        reserved_at: null,
        occupied_at: null,
        restaurant_id: 1,
        name: ''
      },
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      }
    };
  },
  computed: {
    filteredTables() {
      if (!this.searchQuery && this.statusFilter === 'all') return this.tables;
      
      return this.tables.filter(table => {
        // Filtre par recherche
        const matchesSearch = !this.searchQuery || 
          table.number.toString().includes(this.searchQuery) || 
          (table.location && table.location.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
          (table.description && table.description.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        // Filtre par statut
        const matchesStatus = this.statusFilter === 'all' || table.status === this.statusFilter;
        
        return matchesSearch && matchesStatus;
      });
    }
  },
  created() {
    this.fetchTables();
    this.fetchRestaurants();
  },
  methods: {
    async fetchRestaurants() {
      try {
        const response = await apiService.restaurants.getAll();
        this.restaurants = response.data;
        
        // Si aucun restaurant n'est retourné, ajouter un restaurant par défaut
        if (!this.restaurants || this.restaurants.length === 0) {
          this.restaurants = [{ id: 1, name: 'Restaurant Principal' }];
        }
        
        // Définir le restaurant_id par défaut avec le premier restaurant de la liste
        if (this.restaurants && this.restaurants.length > 0) {
          this.newTable.restaurant_id = this.restaurants[0].id;
        }
      } catch (error) {
        console.error('Erreur lors du chargement des restaurants:', error);
        // Utiliser un restaurant par défaut en cas d'erreur
        this.restaurants = [{ id: 1, name: 'Restaurant Principal' }];
        this.newTable.restaurant_id = 1;
      }
    },
    
    async fetchTables() {
      this.loading = true;
      try {
        const response = await apiService.tables.getAll();
        this.tables = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des tables:', error);
        this.showNotification('Erreur lors du chargement des tables', 'error');
        
        // Ajouter des données de test en développement
        if (process.env.NODE_ENV === 'development') {
          this.addMockTables();
        }
      } finally {
        this.loading = false;
      }
    },
    
    addMockTables() {
      this.tables = [
        {
          id: 1,
          number: '1',
          capacity: 4,
          location: 'Intérieur',
          status: 'available',
          description: 'Près de la fenêtre',
          restaurant_id: 1,
          name: 'Table 1'
        },
        {
          id: 2,
          number: '2',
          capacity: 2,
          location: 'Terrasse',
          status: 'occupied',
          occupied_at: new Date(Date.now() - 45 * 60000).toISOString(),
          description: 'Vue sur la rue',
          restaurant_id: 1,
          name: 'Table 2'
        },
        {
          id: 3,
          number: '3',
          capacity: 6,
          location: 'Intérieur',
          status: 'reserved',
          reserved_at: new Date(Date.now() + 120 * 60000).toISOString(),
          description: 'Coin tranquille',
          restaurant_id: 1,
          name: 'Table 3'
        },
        {
          id: 4,
          number: '4',
          capacity: 8,
          location: 'VIP',
          status: 'available',
          description: 'Grande table pour groupes',
          restaurant_id: 1,
          name: 'Table 4'
        }
      ];
    },
    
    getStatusLabel(status) {
      switch (status) {
        case 'available':
          return 'Disponible';
        case 'occupied':
          return 'Occupée';
        case 'reserved':
          return 'Réservée';
        default:
          return status;
      }
    },
    
    formatTime(dateString) {
      if (!dateString) return '';
      
      const date = new Date(dateString);
      
      // Si la date est pour aujourd'hui, afficher seulement l'heure
      const today = new Date();
      const isToday = date.getDate() === today.getDate() && 
                      date.getMonth() === today.getMonth() && 
                      date.getFullYear() === today.getFullYear();
      
      if (isToday) {
        return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
      }
      
      // Sinon, afficher la date et l'heure
      return date.toLocaleString('fr-FR', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    },
    
    createNewTable() {
      // Réinitialiser le formulaire avec des valeurs par défaut
      this.newTable = {
        number: '',
        capacity: 4,
        location: '',
        status: 'available',
        description: '',
        reserved_at: null,
        occupied_at: null,
        restaurant_id: this.restaurants && this.restaurants.length > 0 ? this.restaurants[0].id : 1,
        name: ''
      };
      
      // Indiquer qu'on crée une nouvelle table (pas d'édition)
      this.editingTable = null;
      
      // Afficher le formulaire
      this.showForm = true;
    },
    
    editTable(table) {
      this.editingTable = table;
      // Créer une copie des données pour éviter les modifications directes
      this.newTable = {
        number: table.number,
        capacity: table.capacity,
        location: table.location || '',
        status: table.status,
        description: table.description || '',
        reserved_at: table.reserved_at ? new Date(table.reserved_at).toISOString().slice(0, 16) : null,
        occupied_at: table.occupied_at,
        restaurant_id: table.restaurant_id,
        name: table.name
      };
      // Afficher le formulaire d'édition
      this.showForm = true;
      // Message console pour le débogage
      console.log('Édition de la table', table.id, this.newTable);
    },
    
    async changeStatus(table, newStatus) {
      try {
        const updateData = {
          status: newStatus
        };
        
        // Ajouter les horodatages en fonction du statut
        if (newStatus === 'occupied') {
          updateData.occupied_at = new Date().toISOString();
        } else if (newStatus === 'reserved') {
          // Pour la réservation, on ne change pas la date si elle est déjà définie
          if (!table.reserved_at) {
            // Par défaut, réserver pour dans 1 heure
            const reservedTime = new Date();
            reservedTime.setHours(reservedTime.getHours() + 1);
            updateData.reserved_at = reservedTime.toISOString();
          }
        }
        
        // Log pour le débogage
        console.log(`Changement de statut de la table #${table.number} à ${newStatus}`, updateData);
        
        if (process.env.NODE_ENV !== 'development') {
          // En production, appel API réel
          await apiService.tables.update(table.id, updateData);
        } else {
          // En développement, simuler un délai
          await new Promise(resolve => setTimeout(resolve, 300));
        }
        
        // Mise à jour locale
        const index = this.tables.findIndex(t => t.id === table.id);
        if (index !== -1) {
          this.tables[index] = {
            ...this.tables[index],
            ...updateData
          };
        }
        
        this.showNotification(`La table #${table.number} est maintenant ${this.getStatusLabel(newStatus).toLowerCase()}`, 'success');
      } catch (error) {
        console.error('Erreur lors du changement de statut:', error);
        
        if (process.env.NODE_ENV === 'development') {
          // En développement, on met quand même à jour localement malgré l'erreur
          const index = this.tables.findIndex(t => t.id === table.id);
          if (index !== -1) {
            const updateData = { status: newStatus };
            if (newStatus === 'occupied') updateData.occupied_at = new Date().toISOString();
            if (newStatus === 'reserved' && !table.reserved_at) {
              const reservedTime = new Date();
              reservedTime.setHours(reservedTime.getHours() + 1);
              updateData.reserved_at = reservedTime.toISOString();
            }
            
            this.tables[index] = {
              ...this.tables[index],
              ...updateData
            };
            
            this.showNotification(`[Mode dev] La table #${table.number} est maintenant ${this.getStatusLabel(newStatus).toLowerCase()}`, 'success');
          }
        } else {
          this.showNotification('Erreur lors du changement de statut', 'error');
        }
      }
    },
    
    confirmDelete(table) {
      this.selectedTable = table;
      this.showDeleteConfirm = true;
    },
    
    async saveTable() {
      if (!this.newTable.number || !this.newTable.capacity) {
        this.showNotification('Veuillez remplir tous les champs obligatoires', 'error');
        return;
      }
      
      // S'assurer que le numéro est une chaîne de caractères
      const tableData = {
        ...this.newTable,
        number: String(this.newTable.number),
        name: this.newTable.name || `Table ${this.newTable.number}`,
        restaurant_id: this.newTable.restaurant_id || 1
      };
      
      // Vérification des champs obligatoires
      if (!tableData.restaurant_id) {
        this.showNotification('Le restaurant est requis', 'error');
        return;
      }
      
      try {
        if (this.editingTable) {
          // Mise à jour d'une table existante
          await apiService.tables.update(this.editingTable.id, tableData);
          
          // Mise à jour locale
          const index = this.tables.findIndex(t => t.id === this.editingTable.id);
          if (index !== -1) {
            this.tables[index] = {
              ...this.tables[index],
              ...tableData
            };
          }
          
          this.showNotification(`La table #${tableData.number} a été mise à jour`, 'success');
        } else {
          // Création d'une nouvelle table
          let newTableData;
          
          try {
            // Essayer d'appeler l'API
            const apiResponse = await apiService.tables.create(tableData);
            newTableData = apiResponse?.data;
          } catch (apiError) {
            console.error('Erreur API lors de la création de la table:', apiError);
            // En mode développement, on continue malgré l'erreur API
            if (process.env.NODE_ENV !== 'development') {
              throw apiError; // Relancer l'erreur en production
            }
          }
          
          // En mode développement, on simule une réponse si nécessaire
          if (!newTableData && process.env.NODE_ENV === 'development') {
            // Générer un ID fictif si l'API ne le fait pas
            newTableData = {
              ...tableData,
              id: Math.floor(Math.random() * 1000) + 10, // ID aléatoire entre 10 et 1010
              created_at: new Date().toISOString()
            };
            console.log('Mode développement: Table fictive créée', newTableData);
          }
          
          // Ajout local (seulement si nous avons des données valides)
          if (newTableData) {
            this.tables.push(newTableData);
            this.showNotification(`La table #${tableData.number} a été créée`, 'success');
          } else {
            throw new Error('Aucune donnée reçue de l\'API');
          }
        }
        
        this.showForm = false;
        this.editingTable = null;
      } catch (error) {
        console.error('Erreur lors de l\'enregistrement de la table:', error);
        
        // Afficher les erreurs de validation s'il y en a
        if (error.response && error.response.data && error.response.data.errors) {
          const errors = Object.values(error.response.data.errors).flat().join(', ');
          this.showNotification(`Erreur de validation: ${errors}`, 'error');
        } else {
          this.showNotification('Erreur lors de l\'enregistrement de la table', 'error');
        }
      }
    },
    
    async deleteTable() {
      if (!this.selectedTable) {
        this.showNotification('Erreur: Aucune table sélectionnée', 'error');
        return;
      }
      
      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('Mode développement: Simulation de suppression de la table', this.selectedTable.id);
          // En développement, on peut simuler la suppression
          await new Promise(resolve => setTimeout(resolve, 500)); // Simuler un délai réseau
        } else {
          // En production, appel API réel
          await apiService.tables.delete(this.selectedTable.id);
        }
        
        // Suppression locale
        this.tables = this.tables.filter(t => t.id !== this.selectedTable.id);
        
        this.showNotification(`La table #${this.selectedTable.number} a été supprimée`, 'success');
        this.showDeleteConfirm = false;
        this.selectedTable = null;
      } catch (error) {
        console.error('Erreur lors de la suppression de la table:', error);
        
        if (process.env.NODE_ENV === 'development') {
          // En mode développement, on supprime quand même de la liste locale
          this.tables = this.tables.filter(t => t.id !== this.selectedTable.id);
          this.showNotification(`[Mode dev] La table #${this.selectedTable.number} a été supprimée localement`, 'success');
          this.showDeleteConfirm = false;
          this.selectedTable = null;
        } else {
          this.showNotification('Erreur lors de la suppression de la table', 'error');
        }
      }
    },
    
    showNotification(message, type = 'success') {
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
      
      this.notification = {
        show: true,
        message,
        type,
        timeout: setTimeout(() => {
          this.notification.show = false;
        }, 3000)
      };
    }
  }
};
</script>

<style scoped>
.tables-page {
  padding: 1.5rem;
}

.page-title {
  margin-bottom: 1.5rem;
  color: #333;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.search-filter {
  display: flex;
  gap: 1rem;
  flex: 1;
  max-width: 600px;
}

.search-input {
  flex: 1;
  padding: 0.6rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.filter-select {
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  min-width: 150px;
}

.btn-primary {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover {
  background-color: #388e3c;
}

.notification {
  padding: 1rem 1.5rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  font-weight: 500;
}

.notification.success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #2e7d32;
}

.notification.error {
  background-color: #ffebee;
  color: #c62828;
  border-left: 4px solid #c62828;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #666;
}

.loading-spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #4caf50;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #9e9e9e;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.tables-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.table-card {
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
  border-width: 2px;
  border-style: solid;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  position: relative;
}

.table-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.table-card.available {
  border-color: #4caf50;
}

.table-card.occupied {
  border-color: #f44336;
}

.table-card.reserved {
  border-color: #ff9800;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.table-header h3 {
  margin: 0;
  font-size: 1.2rem;
  color: #333;
}

.status-badge {
  padding: 0.3rem 0.6rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-badge.available {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-badge.occupied {
  background-color: #ffebee;
  color: #c62828;
}

.status-badge.reserved {
  background-color: #fff8e1;
  color: #ff8f00;
}

.table-body {
  padding: 1rem;
}

.table-info {
  margin-bottom: 1rem;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.5rem;
}

.info-row i {
  width: 20px;
  color: #666;
  margin-right: 0.8rem;
}

.table-actions {
  display: flex;
  padding: 0.8rem;
  background-color: #fafafa;
  border-top: 1px solid #e0e0e0;
  justify-content: space-around;
}

.btn {
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  min-width: 35px;
  min-height: 35px;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.btn-edit {
  background-color: #e3f2fd;
  color: #1976d2;
}

.btn-edit:hover {
  background-color: #bbdefb;
}

.btn-available {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.btn-available:hover {
  background-color: #c8e6c9;
}

.btn-occupied {
  background-color: #ffebee;
  color: #c62828;
}

.btn-occupied:hover {
  background-color: #ffcdd2;
}

.btn-reserved {
  background-color: #fff8e1;
  color: #ff8f00;
}

.btn-reserved:hover {
  background-color: #ffecb3;
}

.btn-delete {
  background-color: #ffebee;
  color: #c62828;
}

.btn-delete:hover {
  background-color: #ffcdd2;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.delete-modal {
  max-width: 450px;
}

.modal-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.3rem;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  color: #666;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
}

.form-control {
  width: 100%;
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #616161;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-save {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-save:hover {
  background-color: #388e3c;
}

.btn-delete {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-delete:hover {
  background-color: #d32f2f;
}

.warning-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}

.warning-icon i {
  font-size: 3rem;
  color: #f44336;
}

.delete-modal .modal-body p {
  text-align: center;
  margin-bottom: 1rem;
}

.warning-text {
  color: #d32f2f;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .tables-grid {
    grid-template-columns: 1fr;
  }
  
  .search-filter {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style> 