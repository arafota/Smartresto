<template>
  <div class="restaurant-detail-page">
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <button class="back-button" @click="goBack">
            <i class="fas fa-arrow-left"></i>
            <span>Retour</span>
          </button>
          <h1>{{ restaurant ? restaurant.name : 'Détails du restaurant' }}</h1>
        </div>
        <div class="actions">
          <button class="action-button" @click="refreshData" :class="{ 'loading': isLoading }">
            <i class="fas fa-sync"></i>
            <span>Actualiser</span>
          </button>
          <button class="action-button primary" @click="editRestaurant" v-if="restaurant">
            <i class="fas fa-edit"></i>
            <span>Modifier</span>
          </button>
        </div>
      </div>
    </header>

    <div class="restaurant-container" v-if="!isLoading && restaurant">
      <div class="restaurant-card">
        <div class="restaurant-header">
          <div class="restaurant-logo" :style="{ backgroundColor: getRestaurantColor(restaurant.name) }">
            {{ getRestaurantInitials(restaurant.name) }}
          </div>
          <div class="restaurant-status" :class="restaurant.status">
            {{ restaurant.status === 'active' ? 'Actif' : 'Inactif' }}
          </div>
        </div>
        
        <div class="restaurant-body">
          <div class="info-section">
            <h2>Informations générales</h2>
            <div class="info-grid">
              <div class="info-item">
                <label>Nom</label>
                <p>{{ restaurant.name }}</p>
              </div>
              <div class="info-item">
                <label>Adresse</label>
                <p>{{ restaurant.address }}</p>
              </div>
              <div class="info-item">
                <label>Email</label>
                <p>{{ restaurant.email }}</p>
              </div>
              <div class="info-item">
                <label>Téléphone</label>
                <p>{{ restaurant.phone }}</p>
              </div>
              <div class="info-item full-width">
                <label>Description</label>
                <p>{{ restaurant.description || 'Aucune description disponible' }}</p>
              </div>
            </div>
          </div>
          
          <div class="info-section">
            <h2>Statistiques</h2>
            <div class="stats-grid">
              <div class="stat-card">
                <div class="stat-icon blue">
                  <i class="fas fa-utensils"></i>
                </div>
                <div class="stat-content">
                  <p class="stat-value">{{ fakeStats.orders }}</p>
                  <p class="stat-label">Commandes</p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon green">
                  <i class="fas fa-users"></i>
                </div>
                <div class="stat-content">
                  <p class="stat-value">{{ fakeStats.clients }}</p>
                  <p class="stat-label">Clients</p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon orange">
                  <i class="fas fa-chart-line"></i>
                </div>
                <div class="stat-content">
                  <p class="stat-value">{{ fakeStats.revenue }}€</p>
                  <p class="stat-label">Revenu mensuel</p>
                </div>
              </div>
              <div class="stat-card">
                <div class="stat-icon purple">
                  <i class="fas fa-hamburger"></i>
                </div>
                <div class="stat-content">
                  <p class="stat-value">{{ fakeStats.products }}</p>
                  <p class="stat-label">Produits</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="info-section">
            <h2>Paramètres du restaurant</h2>
            <div class="settings-grid">
              <div class="setting-item">
                <label>Heures d'ouverture</label>
                <div class="hours-list">
                  <div v-for="(hours, day) in fakeHours" :key="day" class="hours-item">
                    <span class="day">{{ day }}</span>
                    <span class="hours">{{ hours }}</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="setting-actions">
              <button class="action-button" @click="editHours">
                <i class="fas fa-clock"></i>
                <span>Modifier les horaires</span>
              </button>
              <button class="action-button" @click="editSettings">
                <i class="fas fa-cog"></i>
                <span>Paramètres avancés</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="loading-state" v-else-if="isLoading">
      <div class="spinner">
        <i class="fas fa-circle-notch fa-spin"></i>
      </div>
      <p>Chargement des informations...</p>
    </div>

    <div class="error-state" v-else>
      <div class="error-icon">
        <i class="fas fa-exclamation-triangle"></i>
      </div>
      <h2>Restaurant non trouvé</h2>
      <p>Nous n'avons pas pu trouver le restaurant demandé.</p>
      <button class="action-button" @click="goBack">
        Retour à la liste
      </button>
    </div>

    <!-- Modals pour les éditions (à implémenter selon besoin) -->
  </div>
</template>

<script>
import apiService from '@/services/api';

export default {
  name: 'TenantDetailPage',
  props: {
    id: {
      type: [Number, String],
      required: true
    }
  },
  data() {
    return {
      restaurant: null,
      isLoading: true,
      error: null,
      // Statistiques factices pour la démonstration
      fakeStats: {
        orders: 152,
        clients: 87,
        revenue: 3245.50,
        products: 24
      },
      // Horaires factices
      fakeHours: {
        'Lundi': '10:00 - 22:00',
        'Mardi': '10:00 - 22:00',
        'Mercredi': '10:00 - 22:00',
        'Jeudi': '10:00 - 23:00',
        'Vendredi': '10:00 - 23:00',
        'Samedi': '11:00 - 23:00',
        'Dimanche': '11:00 - 22:00'
      },
      useRealData: false // Pour utiliser des données factices
    };
  },
  created() {
    this.fetchRestaurantDetails();
  },
  methods: {
    async fetchRestaurantDetails() {
      this.isLoading = true;
      
      if (!this.useRealData) {
        // Utiliser des données factices
        setTimeout(() => {
          this.restaurant = {
            id: this.id,
            name: `Restaurant #${this.id}`,
            address: '123 Rue de Paris, 75001 Paris',
            email: `restaurant${this.id}@example.com`,
            phone: '+33 1 23 45 67 89',
            status: 'active',
            description: 'Un restaurant français traditionnel proposant une cuisine raffinée dans un cadre élégant et chaleureux.'
          };
          this.isLoading = false;
        }, 800);
        return;
      }
      
      try {
        const response = await apiService.tenants.getById(this.id);
        this.restaurant = response.data.data || response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des détails du restaurant:', error);
        this.error = error;
        // En cas d'erreur, on utilise quand même des données fictives
        this.restaurant = {
          id: this.id,
          name: `Restaurant #${this.id}`,
          address: '123 Rue de Paris, 75001 Paris',
          email: `restaurant${this.id}@example.com`,
          phone: '+33 1 23 45 67 89',
          status: 'active',
          description: 'Un restaurant français traditionnel proposant une cuisine raffinée dans un cadre élégant et chaleureux.'
        };
      } finally {
        this.isLoading = false;
      }
    },
    
    goBack() {
      this.$router.push('/restaurants');
    },
    
    refreshData() {
      this.fetchRestaurantDetails();
    },
    
    editRestaurant() {
      // À implémenter: ouvrir un modal d'édition
      alert('Fonctionnalité d\'édition à venir');
    },
    
    editHours() {
      // À implémenter: ouvrir un modal d'édition des horaires
      alert('Fonctionnalité d\'édition des horaires à venir');
    },
    
    editSettings() {
      // À implémenter: ouvrir un modal de paramètres
      alert('Fonctionnalité de paramètres avancés à venir');
    },
    
    // Pour l'affichage des initiales dans le logo du restaurant
    getRestaurantInitials(name) {
      if (!name) return '??';
      return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .substring(0, 2);
    },
    
    // Génère une couleur basée sur le nom
    getRestaurantColor(name) {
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
    }
  }
};
</script>

<style scoped>
.restaurant-detail-page {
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

.header-left {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: none;
  border: none;
  color: #64748b;
  font-size: 0.9rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 6px;
  transition: all 0.2s ease;
}

.back-button:hover {
  background: #f1f5f9;
  color: #3b82f6;
}

.header-content h1 {
  font-size: 1.6rem;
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
  padding: 0.75rem 1.2rem;
  border-radius: 8px;
  font-weight: 500;
  font-size: 0.9rem;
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

.restaurant-container {
  max-width: 1000px;
  margin: 2rem auto;
  padding: 0 2rem;
}

.restaurant-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
}

.restaurant-header {
  padding: 2rem;
  position: relative;
  background: #f8fafc;
  display: flex;
  justify-content: center;
}

.restaurant-logo {
  width: 90px;
  height: 90px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: white;
  font-size: 2rem;
  font-weight: 700;
}

.restaurant-status {
  position: absolute;
  top: 1.5rem;
  right: 1.5rem;
  padding: 0.4rem 1rem;
  border-radius: 999px;
  font-size: 0.8rem;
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
  padding: 0;
}

.info-section {
  padding: 1.5rem 2rem;
  border-bottom: 1px solid #e2e8f0;
}

.info-section:last-child {
  border-bottom: none;
}

.info-section h2 {
  margin: 0 0 1.5rem;
  font-size: 1.4rem;
  color: #1e293b;
  font-weight: 600;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem 2rem;
}

.info-item.full-width {
  grid-column: 1 / -1;
}

.info-item label {
  display: block;
  font-size: 0.85rem;
  color: #64748b;
  margin-bottom: 0.3rem;
}

.info-item p {
  color: #1e293b;
  font-weight: 500;
  margin: 0;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.2rem;
  background: #f8fafc;
  border-radius: 12px;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.3rem;
}

.stat-icon.blue {
  background: #3b82f6;
}

.stat-icon.green {
  background: #10b981;
}

.stat-icon.orange {
  background: #f59e0b;
}

.stat-icon.purple {
  background: #8b5cf6;
}

.stat-content {
  display: flex;
  flex-direction: column;
}

.stat-value {
  font-size: 1.5rem;
  font-weight: 700;
  margin: 0;
  line-height: 1.2;
}

.stat-label {
  font-size: 0.85rem;
  color: #64748b;
  margin: 0;
}

.hours-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 0.8rem;
}

.hours-item {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0.8rem;
  background: #f8fafc;
  border-radius: 6px;
}

.day {
  font-weight: 500;
  color: #334155;
}

.hours {
  color: #64748b;
}

.setting-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.loading-state,
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 4rem 2rem;
  text-align: center;
}

.spinner {
  font-size: 3rem;
  color: #3b82f6;
  margin-bottom: 1.5rem;
}

.error-icon {
  font-size: 3rem;
  color: #ef4444;
  margin-bottom: 1.5rem;
}

.error-state h2 {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1e293b;
  margin: 0 0 0.5rem;
}

.error-state p {
  color: #64748b;
  margin: 0 0 1.5rem;
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }
  
  .actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .restaurant-container {
    padding: 0 1rem;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .setting-actions {
    flex-direction: column;
  }
  
  .action-button {
    width: 100%;
    justify-content: center;
  }
}
</style> 