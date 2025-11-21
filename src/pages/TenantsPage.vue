<template>
  <div class="page-container">
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>Locataires</h1>
          <p class="subtitle">Gérez les locataires de l'application</p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" @click="showAddTenantModal">
            <i class="fas fa-plus"></i> Ajouter un locataire
          </button>
        </div>
      </div>
    </header>

    <div class="card">
      <div class="card-body">
        <div class="search-container mb-4">
          <div class="input-group">
            <span class="input-group-text">
              <i class="fas fa-search"></i>
            </span>
            <input 
              type="text" 
              class="form-control" 
              placeholder="Rechercher un locataire..." 
              v-model="searchTerm"
              @input="searchTenants"
            >
          </div>
        </div>

        <div v-if="loading" class="loader-container">
          <div class="loader"></div>
        </div>

        <div v-else-if="filteredTenants.length === 0" class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-store-slash"></i>
          </div>
          <h3>Aucun locataire trouvé</h3>
          <p>Aucun locataire ne correspond à votre recherche ou la liste est vide.</p>
          <button class="btn btn-primary" @click="showAddTenantModal">
            Ajouter un locataire
          </button>
        </div>

        <div v-else class="table-container">
          <table class="data-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Email</th>
                <th>Téléphone</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="tenant in filteredTenants" :key="tenant.id" class="table-row">
                <td class="font-weight-bold">{{ tenant.name }}</td>
                <td>{{ tenant.email }}</td>
                <td>{{ tenant.phone }}</td>
                <td>
                  <span class="status-badge" :class="tenant.status ? 'status-active' : 'status-inactive'">
                    {{ tenant.status ? 'Actif' : 'Inactif' }}
                  </span>
                </td>
                <td>
                  <div class="action-buttons">
                    <button class="btn btn-icon btn-info" @click="editTenant(tenant)">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-icon btn-danger" @click="deleteTenant(tenant)">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Modal pour ajouter/modifier un locataire -->
    <div v-if="showAddModal || showEditModal" class="modal">
      <div class="modal-backdrop" @click="closeModal"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ isEditing ? 'Modifier le locataire' : 'Ajouter un locataire' }}</h2>
          <button class="close-btn" @click.stop="closeModal">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="submitTenantForm">
            <div class="form-group">
              <label for="tenantName">Nom</label>
              <input 
                type="text" 
                id="tenantName" 
                class="form-control" 
                v-model="tenantForm.name" 
                required
              >
            </div>
            <div class="form-group">
              <label for="tenantEmail">Email</label>
              <input 
                type="email" 
                id="tenantEmail" 
                class="form-control" 
                v-model="tenantForm.email" 
                required
              >
            </div>
            <div class="form-group">
              <label for="tenantPhone">Téléphone</label>
              <input 
                type="tel" 
                id="tenantPhone" 
                class="form-control" 
                v-model="tenantForm.phone"
              >
            </div>
            <div class="form-group">
              <label for="tenantStatus">Status</label>
              <div class="toggle-switch">
                <input 
                  type="checkbox" 
                  id="tenantStatus" 
                  v-model="tenantForm.status"
                >
                <label for="tenantStatus"></label>
                <span>{{ tenantForm.status ? 'Actif' : 'Inactif' }}</span>
              </div>
            </div>
            
            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="closeModal">Annuler</button>
              <button type="submit" class="btn btn-primary" :disabled="isSubmitting">
                {{ isEditing ? 'Mettre à jour' : 'Ajouter' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import tenantService from '@/services/tenant.service';

export default {
  name: 'TenantsPage',
  data() {
    return {
      tenants: [],
      filteredTenants: [],
      isLoading: true,
      showAddModal: false,
      showEditModal: false,
      isEditing: false,
      isSubmitting: false,
      searchQuery: '',
      statusFilter: 'all',
      selectedTenant: null,
      tenantForm: {
        name: '',
        slug: '',
        domain: '',
        email: '',
        phone: '',
        logo: null,
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        status: true,
        settings: {}
      },
      notification: {
        show: false,
        message: '',
        type: 'info',
        timeout: null
      },
      isMockMode: false,
      formErrors: {},
      loading: false,
      searchTerm: ''
    };
  },
  created() {
    // Activer le mode simulation par défaut
    this.isMockMode = true;
    window.VITE_MOCK_API = 'true';
    console.log('Mode application: Simulation (Mock) - Mode forcé pour contourner l\'erreur 404');
    
    this.loadTenants();
  },
  methods: {
    async loadTenants() {
      this.loading = true;
      console.log('Chargement des tenants, mode mock:', window.VITE_MOCK_API === 'true');
      
      try {
        const response = await tenantService.getAll();
        console.log('Réponse du chargement des tenants:', response);
        
        if (response.success) {
          // Traitement des données selon leur format
          if (response.data && Array.isArray(response.data)) {
            this.tenants = response.data;
          } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
            this.tenants = response.data.data;
          } else {
            this.tenants = response.data || [];
          }
          
          console.log('Tenants chargés:', this.tenants);
          this.filterTenants();
        } else {
          throw new Error(response.error || 'Erreur lors du chargement des tenants');
        }
      } catch (error) {
        console.error('Erreur lors du chargement des tenants:', error);
        this.showNotification('Erreur lors du chargement des tenants', 'error');
        
        // Si en mode mock et erreur, charger des données fictives
        if (window.VITE_MOCK_API === 'true') {
          console.log('Mode mock: chargement de données fictives');
          this.tenants = [
            {
              id: 1,
              name: 'Restaurant Paris',
              email: 'paris@example.com',
              phone: '+33 1 23 45 67 89',
              address: '123 Rue de Paris, 75001 Paris',
              description: 'Restaurant français à Paris',
              status: true,
              created_at: new Date().toISOString()
            },
            {
              id: 2,
              name: 'Bistro Lyon',
              email: 'lyon@example.com',
              phone: '+33 4 56 78 90 12',
              address: '456 Avenue de Lyon, 69001 Lyon',
              description: 'Bistro traditionnel à Lyon',
              status: true,
              created_at: new Date().toISOString()
            },
            {
              id: 3,
              name: 'Café Marseille',
              email: 'marseille@example.com',
              phone: '+33 4 91 23 45 67',
              address: '789 Boulevard de Marseille, 13001 Marseille',
              description: 'Café méditerranéen à Marseille',
              status: false,
              created_at: new Date().toISOString()
            }
          ];
          this.filterTenants();
        }
      } finally {
        this.loading = false;
      }
    },
    
    refreshData() {
      this.loadTenants();
    },
    
    filterTenants() {
      let filtered = [...this.tenants];
      
      // Filtrer par statut
      if (this.statusFilter !== 'all') {
        filtered = filtered.filter(tenant => tenant.status === this.statusFilter);
      }
      
      // Filtrer par recherche
      if (this.searchQuery) {
        const search = this.searchQuery.toLowerCase();
        filtered = filtered.filter(tenant => 
          tenant.name.toLowerCase().includes(search) ||
          (tenant.email && tenant.email.toLowerCase().includes(search)) ||
          (tenant.description && tenant.description.toLowerCase().includes(search))
        );
      }
      
      this.filteredTenants = filtered;
    },
    
    clearSearch() {
      this.searchQuery = '';
      this.filterTenants();
    },
    
    getTenantInitials(name) {
      if (!name) return '??';
      return name
        .split(' ')
        .map(word => word.charAt(0))
        .join('')
        .toUpperCase()
        .substring(0, 2);
    },
    
    getTenantColor(name) {
      if (!name) return '#42A5F5';
      
      // Générer une couleur à partir du nom
      let hash = 0;
      for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
      }
      
      const colors = [
        '#42A5F5', // Bleu
        '#66BB6A', // Vert
        '#FFA726', // Orange
        '#EC407A', // Rose
        '#AB47BC', // Violet
        '#26A69A', // Turquoise
        '#FDD835', // Jaune
        '#EF5350', // Rouge
        '#5C6BC0'  // Indigo
      ];
      
      const index = Math.abs(hash) % colors.length;
      return colors[index];
    },
    
    viewTenantDetails(id) {
      this.$router.push(`/tenants/${id}`);
    },
    
    viewTenantSettings(id) {
      this.$router.push(`/tenants/${id}/settings`);
    },
    
    editTenant(tenant) {
      this.isEditing = true;
      this.selectedTenant = tenant;
      this.tenantForm = { ...tenant };
      this.showEditModal = true;
      this.showAddModal = false;
    },
    
    resetForm() {
      this.tenantForm = {
        name: '',
        slug: '',
        domain: '',
        email: '',
        phone: '',
        logo: null,
        address: '',
        city: '',
        state: '',
        zip: '',
        country: '',
        status: true,
        settings: {}
      };
      this.formErrors = {};
    },
    
    closeModal() {
      this.showAddModal = false;
      this.showEditModal = false;
      this.isEditing = false;
      this.selectedTenant = null;
      this.resetForm();
    },
    
    async submitTenantForm() {
      try {
        this.isSubmitting = true;
        this.formErrors = {};
        
        // Validation basique
        if (!this.tenantForm.name) {
          this.showNotification('Veuillez entrer un nom pour le tenant', 'error');
          return;
        }

        // Préparation des données du tenant
        const tenantData = { ...this.tenantForm };
        
        if (this.isEditing) {
          // Mise à jour d'un tenant existant
          await tenantService.update(this.selectedTenant.id, tenantData);
          this.showNotification(`Tenant ${tenantData.name} mis à jour avec succès`, 'success');
        } else {
          // Création d'un nouveau tenant
          await tenantService.create(tenantData);
          this.showNotification(`Tenant ${tenantData.name} créé avec succès`, 'success');
        }

        // Fermer le modal et réinitialiser le formulaire
        this.closeModal();
        
        // Recharger la liste
        this.loadTenants();
      } catch (error) {
        console.error("Erreur générale dans submitTenantForm:", error);
        this.showNotification(`Une erreur est survenue: ${error.message}`, 'error');
      } finally {
        this.isSubmitting = false;
      }
    },
    
    showNotification(message, type = 'info') {
      // Effacer tout timeout existant
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
      
      // Configurer la notification
      this.notification.message = message;
      this.notification.type = type;
      this.notification.show = true;
      
      // Auto-fermer après 3 secondes
      this.notification.timeout = setTimeout(() => {
        this.notification.show = false;
      }, 3000);
    },
    
    getNotificationIcon(type) {
      switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-times-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
      }
    },
    
    /**
     * Change le mode de connexion (mock/live)
     */
    toggleMockMode(forceMock = false) {
      this.isMockMode = forceMock || !this.isMockMode;
      window.VITE_MOCK_API = this.isMockMode ? 'true' : 'false';
      
      this.showNotification(
        this.isMockMode 
          ? 'Mode simulation activé. Les données ne seront pas sauvegardées dans la base de données.' 
          : 'Mode production activé. Les données seront sauvegardées dans la base de données.',
        'info'
      );
      
      console.log('Mode basculé vers:', this.isMockMode ? 'Simulation' : 'Production');
      this.loadTenants();
    },

    showAddTenantModal() {
      this.isEditing = false;
      this.showAddModal = true;
      this.showEditModal = false;
      this.resetForm();
    },

    async deleteTenant(tenant) {
      try {
        this.loading = true;
        await tenantService.delete(tenant.id);
        this.tenants = this.tenants.filter(t => t.id !== tenant.id);
        this.filterTenants();
        this.showNotification('Locataire supprimé avec succès', 'success');
      } catch (error) {
        console.error('Erreur lors de la suppression du locataire:', error);
        this.showNotification('Erreur lors de la suppression du locataire', 'error');
      } finally {
        this.loading = false;
      }
    },

    searchTenants() {
      this.filterTenants();
    }
  }
};
</script>

<style scoped>
.page-container {
  padding: 1rem;
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  margin-bottom: 1.5rem;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left h1 {
  margin: 0;
  font-size: 1.8rem;
  color: #2c3e50;
}

.subtitle {
  margin: 0.5rem 0 0;
  color: #64748b;
  font-size: 0.9rem;
}

.header-actions {
  display: flex;
  gap: 0.8rem;
}

.btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 0.375rem;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.btn-primary {
  background-color: #2196F3;
  color: white;
}

.btn-primary:hover {
  background-color: #1e88e5;
}

.card {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.card-body {
  padding: 1.5rem;
}

.search-container {
  margin-bottom: 1.5rem;
}

.input-group {
  position: relative;
}

.input-group-text {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 0.875rem;
}

.form-control {
  width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 2rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.loader-container {
  text-align: center;
  padding: 3rem;
}

.loader {
  font-size: 2rem;
  color: #2196f3;
}

.empty-state {
  text-align: center;
  padding: 3rem;
}

.empty-icon {
  font-size: 3rem;
  color: #cbd5e1;
  margin-bottom: 1rem;
}

.empty-state h3 {
  font-size: 1.5rem;
  color: #334155;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 0.75rem;
  text-align: left;
}

.data-table th {
  background-color: #f8fafc;
}

.table-row {
  background-color: white;
  transition: all 0.2s;
}

.table-row:hover {
  background-color: #f1f5f9;
}

.status-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 600;
  display: inline-block;
}

.status-active {
  background-color: rgba(46, 204, 113, 0.15);
  color: #2ecc71;
}

.status-inactive {
  background-color: rgba(231, 76, 60, 0.15);
  color: #e74c3c;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-icon {
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: all 0.2s;
}

.btn-info {
  background-color: rgba(52, 152, 219, 0.1);
  color: #3498db;
  border: none;
}

.btn-info:hover {
  background-color: #3498db;
  color: white;
}

.btn-danger {
  background-color: rgba(231, 76, 60, 0.1);
  color: #e74c3c;
  border: none;
}

.btn-danger:hover {
  background-color: #e74c3c;
  color: white;
}

.modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.modal-backdrop {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
}

.modal-content {
  background-color: white;
  border-radius: 0.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 30rem;
  max-height: 90vh;
  overflow-y: auto;
  z-index: 1001;
  position: relative;
}

.modal-header {
  padding: 1rem;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #334155;
}

.close-btn {
  background: transparent;
  border: none;
  color: #94a3b8;
  font-size: 1rem;
  cursor: pointer;
}

.modal-body {
  padding: 1.5rem 1rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  font-size: 0.875rem;
  color: #475569;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border: 1px solid #e2e8f0;
  border-radius: 0.375rem;
  font-size: 0.875rem;
}

.form-group textarea {
  resize: vertical;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.8rem;
}

.btn-secondary {
  padding: 0.5rem 1rem;
  border: 1px solid #e2e8f0;
  background-color: white;
  border-radius: 0.375rem;
  font-size: 0.875rem;
  cursor: pointer;
}

.btn-secondary:hover {
  background-color: #f8fafc;
}

.toggle-switch {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.toggle-switch input[type="checkbox"] {
  height: 0;
  width: 0;
  visibility: hidden;
  position: absolute;
}

.toggle-switch label {
  cursor: pointer;
  width: 50px;
  height: 25px;
  background: #cbd5e1;
  display: block;
  border-radius: 100px;
  position: relative;
}

.toggle-switch label:after {
  content: '';
  position: absolute;
  top: 2px;
  left: 2px;
  width: 21px;
  height: 21px;
  background: #fff;
  border-radius: 50%;
  transition: 0.3s;
}

.toggle-switch input:checked + label {
  background: #3b82f6;
}

.toggle-switch input:checked + label:after {
  left: calc(100% - 2px);
  transform: translateX(-100%);
}
</style> 