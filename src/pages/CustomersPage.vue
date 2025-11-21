<template>
  <div>
  <div class="customers-page">
    <h1 class="page-title">Gestion des Clients</h1>

    <!-- Barre d'actions -->
    <div class="action-bar">
      <div class="search-filter">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Rechercher un client..."
          class="search-input"
        />
        <select v-model="statusFilter" class="filter-select">
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Inactifs</option>
        </select>
      </div>
      <button @click="createNewCustomer()" class="btn btn-primary">
        <i class="fas fa-plus"></i> Nouveau Client
      </button>
    </div>

    <!-- Notifications -->
    <div v-if="notification.show" :class="['notification', notification.type]">
      {{ notification.message }}
    </div>

    <!-- Chargement -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des clients...</p>
    </div>

    <!-- État vide -->
    <div v-else-if="filteredCustomers.length === 0" class="empty-state">
      <i class="fas fa-users empty-icon"></i>
      <p>Aucun client trouvé. Ajoutez-en un nouveau!</p>
    </div>

    <!-- Liste des clients -->
    <div v-else class="customers-list">
      <div v-for="customer in filteredCustomers" :key="customer.id" class="customer-card">
        <div class="customer-header">
          <div class="customer-avatar">
            <img :src="customer.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(customer.name) + '&background=random'" :alt="customer.name">
          </div>
          <div class="customer-info">
            <h3>{{ customer.name }}</h3>
            <div class="status-badge" :class="customer.active ? 'active' : 'inactive'">
              {{ customer.active ? 'Actif' : 'Inactif' }}
            </div>
          </div>
          <div class="loyalty-points">
            <span class="points-badge">{{ customer.loyalty_points || 0 }} points</span>
          </div>
        </div>
        
        <div class="customer-body">
          <div class="info-row" v-if="customer.email">
            <i class="fas fa-envelope"></i>
            <span>{{ customer.email }}</span>
          </div>
          <div class="info-row" v-if="customer.phone">
            <i class="fas fa-phone"></i>
            <span>{{ customer.phone }}</span>
          </div>
          <div class="info-row" v-if="customer.address">
            <i class="fas fa-map-marker-alt"></i>
            <span>{{ customer.address }}</span>
          </div>
          <div class="info-row">
            <i class="fas fa-calendar-alt"></i>
            <span>Client depuis {{ formatDate(customer.created_at) }}</span>
          </div>
        </div>
        
        <div class="customer-actions">
          <button @click="editCustomer(customer)" class="btn btn-edit" title="Modifier">
            <i class="fas fa-edit"></i>
          </button>
          <button @click="viewOrders(customer)" class="btn btn-orders" title="Commandes">
            <i class="fas fa-shopping-cart"></i>
          </button>
          <button @click="showLoyaltyPointsForm(customer)" class="btn btn-loyalty" title="Points fidélité">
            <i class="fas fa-star"></i>
          </button>
          <button @click="confirmDelete(customer)" class="btn btn-delete" title="Supprimer">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal de création/édition de client -->
  <div v-if="showForm" class="modal-overlay">
    <div class="modal-container">
      <div class="modal-header">
        <h2>{{ editingCustomer ? 'Modifier le client' : 'Ajouter un nouveau client' }}</h2>
        <button @click="showForm = false" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="form-group">
          <label for="name">Nom complet</label>
          <input 
            id="name" 
            type="text" 
            v-model="newCustomer.name" 
            class="form-control"
            placeholder="Nom et prénom"
            required
          />
        </div>
        
        <div class="form-group">
          <label for="email">Email</label>
          <input 
            id="email" 
            type="email" 
            v-model="newCustomer.email" 
            class="form-control"
            placeholder="email@example.com"
          />
        </div>
        
        <div class="form-group">
          <label for="phone">Téléphone</label>
          <input 
            id="phone" 
            type="tel" 
            v-model="newCustomer.phone" 
            class="form-control"
            placeholder="0123456789"
          />
        </div>
        
        <div class="form-group">
          <label for="address">Adresse</label>
          <textarea 
            id="address" 
            v-model="newCustomer.address" 
            class="form-control"
            placeholder="Adresse complète"
            rows="2"
          ></textarea>
        </div>
        
        <div class="form-group form-checkbox">
          <input 
            id="active" 
            type="checkbox" 
            v-model="newCustomer.active" 
          />
          <label for="active">Client actif</label>
        </div>
      </div>
      
      <div class="modal-footer">
        <button @click="showForm = false" class="btn-cancel">Annuler</button>
        <button @click="saveCustomer()" class="btn-save">Enregistrer</button>
      </div>
    </div>
  </div>
  
  <!-- Modal pour ajouter des points de fidélité -->
  <div v-if="showLoyaltyForm" class="modal-overlay">
    <div class="modal-container">
      <div class="modal-header">
        <h2>Points de fidélité - {{ selectedCustomer?.name }}</h2>
        <button @click="showLoyaltyForm = false" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <div class="loyalty-summary">
          <div class="loyalty-balance">
            <div class="loyalty-icon">
              <i class="fas fa-star"></i>
            </div>
            <div class="balance-info">
              <h3>Points actuels</h3>
              <span class="balance-value">{{ selectedCustomer?.loyalty_points || 0 }}</span>
            </div>
          </div>
        </div>
        
        <div class="loyalty-form">
          <h3>Ajouter des points</h3>
          
          <div class="form-group">
            <label for="points">Nombre de points</label>
            <input 
              id="points" 
              type="number" 
              v-model="loyaltyData.points" 
              class="form-control"
              min="0"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="reason">Raison</label>
            <select 
              id="reason" 
              v-model="loyaltyData.reason" 
              class="form-control"
            >
              <option value="purchase">Achat</option>
              <option value="referral">Parrainage</option>
              <option value="birthday">Anniversaire</option>
              <option value="promotion">Promotion</option>
              <option value="compensation">Compensation</option>
              <option value="other">Autre</option>
            </select>
          </div>
          
          <div class="form-group" v-if="loyaltyData.reason === 'other'">
            <label for="custom_reason">Précisez</label>
            <input 
              id="custom_reason" 
              type="text" 
              v-model="loyaltyData.custom_reason" 
              class="form-control"
              placeholder="Précisez la raison"
            />
          </div>
        </div>
      </div>
      
      <div class="modal-footer">
        <button @click="showLoyaltyForm = false" class="btn-cancel">Annuler</button>
        <button @click="addLoyaltyPoints()" class="btn-save">Ajouter les points</button>
      </div>
    </div>
  </div>
  
  <!-- Modal pour afficher les commandes du client -->
  <div v-if="showOrdersModal" class="modal-overlay">
    <div class="modal-container orders-modal">
      <div class="modal-header">
        <h2>Commandes de {{ selectedCustomer?.name }}</h2>
        <button @click="showOrdersModal = false" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>
      
      <div class="modal-body">
        <div v-if="customerOrders.length === 0" class="empty-orders">
          <i class="fas fa-shopping-cart empty-icon"></i>
          <p>Aucune commande trouvée pour ce client.</p>
        </div>
        
        <table v-else class="orders-table">
          <thead>
            <tr>
              <th>N° Commande</th>
              <th>Date</th>
              <th>Montant</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="order in customerOrders" :key="order.id">
              <td>{{ order.order_number }}</td>
              <td>{{ formatDate(order.date) }}</td>
              <td>{{ formatPrice(order.total) }}</td>
              <td>
                <span :class="['status-pill', order.status]">{{ getOrderStatusLabel(order.status) }}</span>
              </td>
              <td>
                <button class="btn-link" @click="viewOrderDetails(order)">
                  <i class="fas fa-eye"></i> Détails
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <div class="modal-footer">
        <button @click="showOrdersModal = false" class="btn-close">Fermer</button>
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
          Êtes-vous sûr de vouloir supprimer le client <strong>{{ selectedCustomer?.name }}</strong> ?
        </p>
        <p class="warning-text">
          Cette action est irréversible et supprimera toutes les données associées à ce client.
        </p>
      </div>
      
      <div class="modal-footer">
        <button @click="showDeleteConfirm = false" class="btn-cancel">Annuler</button>
        <button @click="deleteCustomer()" class="btn-delete">Supprimer</button>
      </div>
    </div>
  </div>
</div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'CustomersPage',
  data() {
    return {
      customers: [],
      loading: true,
      searchQuery: '',
      statusFilter: 'all',
      selectedCustomer: null,
      editingCustomer: null,
      showForm: false,
      showLoyaltyForm: false,
      showOrdersModal: false,
      showDeleteConfirm: false,
      customerOrders: [],
      newCustomer: {
        name: '',
        email: '',
        phone: '',
        address: '',
        active: true
      },
      loyaltyData: {
        points: 0,
        reason: ''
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
    filteredCustomers() {
      if (!this.searchQuery && this.statusFilter === 'all') return this.customers;
      
      return this.customers.filter(customer => {
        // Filtre par recherche
        const matchesSearch = !this.searchQuery || 
          customer.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          (customer.email && customer.email.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
          (customer.phone && customer.phone.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
          (customer.address && customer.address.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        // Filtre par statut
        const matchesStatus = this.statusFilter === 'all' || 
          (this.statusFilter === 'active' && customer.active) ||
          (this.statusFilter === 'inactive' && !customer.active);
        
        return matchesSearch && matchesStatus;
      });
    }
  },
  created() {
    this.fetchCustomers();
  },
  methods: {
    async fetchCustomers() {
      this.loading = true;
      try {
        const response = await apiService.customers.getAll();
        this.customers = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des clients:', error);
        this.showNotification('Erreur lors du chargement des clients', 'error');
        
        // Ajouter des données de test en développement
        if (process.env.NODE_ENV === 'development') {
          this.addMockCustomers();
        }
      } finally {
        this.loading = false;
      }
    },
    
    addMockCustomers() {
      this.customers = [
        {
          id: 1,
          name: 'Marie Dupont',
          email: 'marie.dupont@example.com',
          phone: '0123456789',
          address: '15 Rue de Paris, 75001 Paris',
          active: true,
          loyalty_points: 120,
          created_at: '2021-03-15'
        },
        {
          id: 2,
          name: 'Jean Martin',
          email: 'jean.martin@example.com',
          phone: '0987654321',
          address: '8 Avenue Victor Hugo, 75016 Paris',
          active: true,
          loyalty_points: 45,
          created_at: '2022-01-10'
        },
        {
          id: 3,
          name: 'Sophie Lambert',
          email: 'sophie.lambert@example.com',
          phone: '0654789123',
          address: '23 Boulevard Saint-Michel, 75005 Paris',
          active: false,
          loyalty_points: 80,
          created_at: '2020-11-22'
        }
      ];
    },
    
    formatDate(dateString) {
      if (!dateString) return 'Date non définie';
      
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    },
    
    createNewCustomer() {
      // Réinitialiser le formulaire avec des valeurs par défaut
      this.newCustomer = {
        name: '',
        email: '',
        phone: '',
        address: '',
        active: true
      };
      
      // Indiquer qu'on crée un nouveau client (pas d'édition)
      this.editingCustomer = null;
      
      // Afficher le formulaire
      this.showForm = true;
      
      console.log('Création d\'un nouveau client');
    },
    
    editCustomer(customer) {
      this.editingCustomer = customer;
      // Créer une copie des données pour éviter les modifications directes
      this.newCustomer = {
        name: customer.name,
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        active: customer.active
      };
      // Afficher le formulaire d'édition
      this.showForm = true;
      
      console.log('Édition du client', customer.id, this.newCustomer);
    },
    
    async viewOrders(customer) {
      this.selectedCustomer = customer;
      this.loading = true;
      
      try {
        const response = await apiService.customers.getOrders(customer.id);
        this.customerOrders = response.data;
        this.showOrdersModal = true;
      } catch (error) {
        console.error('Erreur lors du chargement des commandes:', error);
        this.showNotification('Erreur lors du chargement des commandes du client', 'error');
        
        // Données de test en développement
        if (process.env.NODE_ENV === 'development') {
          this.customerOrders = [
            {
              id: 101,
              order_number: 'CMD-2023-101',
              date: '2023-05-15',
              total: 45.90,
              status: 'completed'
            },
            {
              id: 102,
              order_number: 'CMD-2023-102',
              date: '2023-06-22',
              total: 32.50,
              status: 'completed'
            }
          ];
          this.showOrdersModal = true;
        }
      } finally {
        this.loading = false;
      }
    },
    
    showLoyaltyPointsForm(customer) {
      this.selectedCustomer = customer;
      this.loyaltyData = {
        points: 0,
        reason: ''
      };
      this.showLoyaltyForm = true;
    },
    
    confirmDelete(customer) {
      this.selectedCustomer = customer;
      this.showDeleteConfirm = true;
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
    },
    
    async saveCustomer() {
      if (!this.newCustomer.name) {
        this.showNotification("Le nom du client est requis", 'error');
        return;
      }
      
      try {
        let newCustomerData;
        
        if (this.editingCustomer) {
          // Mise à jour d'un client existant
          if (process.env.NODE_ENV !== 'development') {
            const response = await apiService.customers.update(this.editingCustomer.id, this.newCustomer);
            newCustomerData = response.data;
          } else {
            // En développement, simuler un délai
            await new Promise(resolve => setTimeout(resolve, 300));
            newCustomerData = { ...this.editingCustomer, ...this.newCustomer };
            console.log('Mode développement: Client mis à jour localement', newCustomerData);
          }
          
          // Mise à jour locale
          const index = this.customers.findIndex(c => c.id === this.editingCustomer.id);
          if (index !== -1) {
            this.customers[index] = {
              ...this.customers[index],
              ...this.newCustomer
            };
          }
          
          this.showNotification(`Le client ${this.newCustomer.name} a été mis à jour`, 'success');
        } else {
          // Création d'un nouveau client
          if (process.env.NODE_ENV !== 'development') {
            const response = await apiService.customers.create(this.newCustomer);
            newCustomerData = response.data;
          } else {
            // En développement, créer un client fictif
            newCustomerData = {
              ...this.newCustomer,
              id: Math.floor(Math.random() * 1000) + 10,
              created_at: new Date().toISOString(),
              loyalty_points: 0
            };
            console.log('Mode développement: Client fictif créé', newCustomerData);
          }
          
          // Ajout local
          if (newCustomerData) {
            this.customers.push(newCustomerData);
            this.showNotification(`Le client ${this.newCustomer.name} a été créé`, 'success');
          } else {
            throw new Error('Aucune donnée reçue');
          }
        }
        
        this.showForm = false;
        this.editingCustomer = null;
      } catch (error) {
        console.error("Erreur lors de l'enregistrement du client:", error);
        
        if (process.env.NODE_ENV === 'development' && !this.editingCustomer) {
          // En mode développement, on ajoute quand même le client malgré l'erreur API
          const mockCustomer = {
            ...this.newCustomer,
            id: Math.floor(Math.random() * 1000) + 10,
            created_at: new Date().toISOString(),
            loyalty_points: 0
          };
          
          this.customers.push(mockCustomer);
          this.showNotification(`[Mode dev] Le client ${this.newCustomer.name} a été créé localement`, 'success');
          this.showForm = false;
        } else {
          this.showNotification("Erreur lors de l'enregistrement du client", 'error');
        }
      }
    },
    
    async deleteCustomer() {
      if (!this.selectedCustomer) {
        this.showNotification('Erreur: Aucun client sélectionné', 'error');
        return;
      }
      
      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('Mode développement: Simulation de suppression du client', this.selectedCustomer.id);
          // En développement, on peut simuler la suppression
          await new Promise(resolve => setTimeout(resolve, 500)); // Simuler un délai réseau
        } else {
          // En production, appel API réel
          await apiService.customers.delete(this.selectedCustomer.id);
        }
        
        // Suppression locale
        this.customers = this.customers.filter(c => c.id !== this.selectedCustomer.id);
        
        this.showNotification(`Le client ${this.selectedCustomer.name} a été supprimé`, 'success');
        this.showDeleteConfirm = false;
        this.selectedCustomer = null;
      } catch (error) {
        console.error("Erreur lors de la suppression du client:", error);
        
        if (process.env.NODE_ENV === 'development') {
          // En mode développement, on supprime quand même de la liste locale
          this.customers = this.customers.filter(c => c.id !== this.selectedCustomer.id);
          this.showNotification(`[Mode dev] Le client ${this.selectedCustomer.name} a été supprimé localement`, 'success');
          this.showDeleteConfirm = false;
          this.selectedCustomer = null;
        } else {
          this.showNotification("Erreur lors de la suppression du client", 'error');
        }
      }
    },
    
    async addLoyaltyPoints() {
      if (!this.selectedCustomer) {
        this.showNotification('Erreur: Aucun client sélectionné', 'error');
        return;
      }
      
      if (!this.loyaltyData.points || this.loyaltyData.points <= 0) {
        this.showNotification('Veuillez entrer un nombre de points valide', 'error');
        return;
      }
      
      const pointsData = {
        points: parseInt(this.loyaltyData.points),
        reason: this.loyaltyData.reason === 'other' ? this.loyaltyData.custom_reason : this.loyaltyData.reason
      };
      
      try {
        let updatedPoints;
        
        if (process.env.NODE_ENV !== 'development') {
          const response = await apiService.customers.addLoyaltyPoints(this.selectedCustomer.id, pointsData);
          updatedPoints = response.data.loyalty_points;
        } else {
          // En développement, simuler l'ajout de points
          await new Promise(resolve => setTimeout(resolve, 300));
          updatedPoints = (this.selectedCustomer.loyalty_points || 0) + pointsData.points;
          console.log('Mode développement: Points ajoutés localement', pointsData);
        }
        
        // Mise à jour locale
        const index = this.customers.findIndex(c => c.id === this.selectedCustomer.id);
        if (index !== -1) {
          this.customers[index].loyalty_points = updatedPoints;
        }
        
        this.showNotification(`${pointsData.points} points ont été ajoutés au compte de ${this.selectedCustomer.name}`, 'success');
        this.showLoyaltyForm = false;
      } catch (error) {
        console.error("Erreur lors de l'ajout de points de fidélité:", error);
        
        if (process.env.NODE_ENV === 'development') {
          // En mode développement, on ajoute quand même les points localement
          const index = this.customers.findIndex(c => c.id === this.selectedCustomer.id);
          if (index !== -1) {
            this.customers[index].loyalty_points = (this.customers[index].loyalty_points || 0) + pointsData.points;
          }
          
          this.showNotification(`[Mode dev] ${pointsData.points} points ont été ajoutés localement au compte de ${this.selectedCustomer.name}`, 'success');
          this.showLoyaltyForm = false;
        } else {
          this.showNotification("Erreur lors de l'ajout de points de fidélité", 'error');
        }
      }
    },
    
    viewOrderDetails(order) {
      // Rediriger vers la page de détails de commande
      this.$router.push(`/orders/${order.id}`);
    },
    
    formatPrice(price) {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(price);
    },
    
    getOrderStatusLabel(status) {
      switch (status) {
        case 'pending': return 'En attente';
        case 'processing': return 'En préparation';
        case 'completed': return 'Terminée';
        case 'cancelled': return 'Annulée';
        default: return status;
      }
    },
  }
};
</script>

<style scoped>
.customers-page {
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

.customers-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.customer-card {
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
  border: 1px solid #e0e0e0;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.customer-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.customer-header {
  display: flex;
  align-items: center;
  padding: 1.2rem;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.customer-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 1rem;
  border: 2px solid white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.customer-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.customer-info {
  flex: 1;
}

.customer-info h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.2rem;
  color: #333;
}

.status-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-badge.active {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-badge.inactive {
  background-color: #f5f5f5;
  color: #616161;
}

.loyalty-points {
  margin-left: auto;
}

.points-badge {
  background-color: #fff8e1;
  color: #ff8f00;
  padding: 0.3rem 0.6rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 600;
}

.customer-body {
  padding: 1.2rem;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.8rem;
}

.info-row i {
  width: 20px;
  color: #666;
  margin-right: 0.8rem;
}

.customer-actions {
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

.btn-orders {
  background-color: #e0f7fa;
  color: #0097a7;
}

.btn-orders:hover {
  background-color: #b2ebf2;
}

.btn-loyalty {
  background-color: #fff8e1;
  color: #ff8f00;
}

.btn-loyalty:hover {
  background-color: #ffecb3;
}

.btn-delete {
  background-color: #ffebee;
  color: #c62828;
}

.btn-delete:hover {
  background-color: #ffcdd2;
}

@media (max-width: 768px) {
  .customers-list {
    grid-template-columns: 1fr;
  }
  
  .search-filter {
    flex-direction: column;
    gap: 0.5rem;
  }
}

/* Styles pour les modals */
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

.orders-modal {
  max-width: 800px;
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

.form-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-checkbox label {
  margin-bottom: 0;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-cancel, .btn-close {
  background-color: #f5f5f5;
  color: #616161;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-cancel:hover, .btn-close:hover {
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

/* Styles pour la modal de points de fidélité */
.loyalty-summary {
  margin-bottom: 1.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid #eee;
}

.loyalty-balance {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.loyalty-icon {
  width: 50px;
  height: 50px;
  background-color: #fff8e1;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ff8f00;
  font-size: 1.5rem;
}

.balance-info h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1rem;
  color: #666;
}

.balance-value {
  font-size: 1.75rem;
  font-weight: 600;
  color: #ff8f00;
}

.loyalty-form h3 {
  margin-top: 0;
  font-size: 1.1rem;
  color: #333;
  margin-bottom: 1rem;
}

/* Styles pour la table des commandes */
.orders-table {
  width: 100%;
  border-collapse: collapse;
}

.orders-table th,
.orders-table td {
  padding: 0.75rem;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.orders-table th {
  font-weight: 600;
  color: #333;
  background-color: #f5f5f5;
}

.status-pill {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-pill.pending {
  background-color: #fff8e1;
  color: #ff8f00;
}

.status-pill.processing {
  background-color: #e0f7fa;
  color: #0097a7;
}

.status-pill.completed {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-pill.cancelled {
  background-color: #f5f5f5;
  color: #616161;
}

.btn-link {
  background: none;
  border: none;
  color: #1976d2;
  cursor: pointer;
  padding: 0;
  font-size: 0.85rem;
  text-decoration: underline;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.btn-link:hover {
  color: #0d47a1;
}

.empty-orders {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #9e9e9e;
  text-align: center;
}

.empty-orders .empty-icon {
  font-size: 2.5rem;
  margin-bottom: 1rem;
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
</style> 