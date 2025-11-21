<template>
  <div class="page-container">
    <header class="page-header">
      <div class="header-content">
        <div class="header-left">
          <h1>Tableau de bord</h1>
          <p class="subtitle">{{ welcomeMessage }}</p>
        </div>
        <div class="time-filter header-actions">
          <button class="btn" :class="{ 'btn-primary': timeFilter === 'day' }" @click="setTimeFilter('day')">Aujourd'hui</button>
          <button class="btn" :class="{ 'btn-primary': timeFilter === 'week' }" @click="setTimeFilter('week')">Cette semaine</button>
          <button class="btn" :class="{ 'btn-primary': timeFilter === 'month' }" @click="setTimeFilter('month')">Ce mois</button>
        </div>
      </div>
      <div class="last-update">
        <i class="fas fa-sync-alt"></i> Dernière mise à jour: {{ lastUpdateTime }}
      </div>
    </header>

    <div class="stats-container">
      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-shopping-cart"></i></div>
        <div class="stat-title">Commandes</div>
        <div class="stat-value">{{ stats.orders }}</div>
        <div class="stat-description">{{ getTimeFilterLabel() }}</div>
        <div class="stat-trend" :class="stats.ordersTrend > 0 ? 'positive' : 'negative'">
          <i :class="stats.ordersTrend > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
          <span>{{ Math.abs(stats.ordersTrend) }}%</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-euro-sign"></i></div>
        <div class="stat-title">Revenus</div>
        <div class="stat-value">{{ formatCurrency(stats.revenue) }}</div>
        <div class="stat-description">{{ getTimeFilterLabel() }}</div>
        <div class="stat-trend" :class="stats.revenueTrend > 0 ? 'positive' : 'negative'">
          <i :class="stats.revenueTrend > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
          <span>{{ Math.abs(stats.revenueTrend) }}%</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-users"></i></div>
        <div class="stat-title">Clients</div>
        <div class="stat-value">{{ stats.customers }}</div>
        <div class="stat-description">{{ getTimeFilterLabel() }}</div>
        <div class="stat-trend" :class="stats.customersTrend > 0 ? 'positive' : 'negative'">
          <i :class="stats.customersTrend > 0 ? 'fas fa-arrow-up' : 'fas fa-arrow-down'"></i>
          <span>{{ Math.abs(stats.customersTrend) }}%</span>
        </div>
      </div>

      <div class="stat-card">
        <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="stat-title">Stock faible</div>
        <div class="stat-value">{{ stats.lowStockItems }}</div>
        <div class="stat-description">produits</div>
        <router-link to="/inventory" class="btn btn-sm btn-primary mt-3">
          Voir l'inventaire
        </router-link>
      </div>
    </div>

    <div class="row">
      <!-- Graphique -->
      <div class="col">
        <div class="card">
          <div class="card-header">
            <h2>Aperçu des ventes</h2>
            <div class="chart-controls">
              <button class="btn btn-sm" :class="{ 'btn-primary': chartView === 'daily', 'btn-secondary': chartView !== 'daily' }" @click="chartView = 'daily'">Journalier</button>
              <button class="btn btn-sm" :class="{ 'btn-primary': chartView === 'weekly', 'btn-secondary': chartView !== 'weekly' }" @click="chartView = 'weekly'">Hebdomadaire</button>
              <button class="btn btn-sm" :class="{ 'btn-primary': chartView === 'monthly', 'btn-secondary': chartView !== 'monthly' }" @click="chartView = 'monthly'">Mensuel</button>
            </div>
          </div>
          <div class="card-body">
            <!-- Mock chart -->
            <div class="mock-chart">
              <div class="chart-bars">
                <div v-for="(value, index) in chartData" :key="index" class="chart-bar">
                  <div class="bar" :style="{ height: `${value}%` }"></div>
                  <div class="bar-label">{{ chartLabels[index] }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="row">
      <!-- Plats populaires -->
      <div class="col">
        <div class="card">
          <div class="card-header">
            <h2>Plats populaires</h2>
          </div>
          <div class="card-body">
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Plat</th>
                    <th>Commandes</th>
                    <th>Prix</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in popularItems" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td>{{ item.name }}</td>
                    <td>{{ item.count }}</td>
                    <td>{{ formatCurrency(item.price) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <!-- Activités récentes -->
      <div class="col">
        <div class="card">
          <div class="card-header">
            <h2>Activités récentes</h2>
          </div>
          <div class="card-body">
            <div class="activities-list">
              <div v-for="(activity, index) in recentActivities" :key="index" class="activity-item d-flex gap-2 p-4 mb-3 rounded shadow">
                <div class="activity-icon"><i :class="activity.icon"></i></div>
                <div class="activity-info">
                  <p class="activity-text">{{ activity.text }}</p>
                  <p class="activity-time text-muted">{{ activity.time }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import pageLifecycle from '@/mixins/page-lifecycle';

// Désactiver l'avertissement eslint pour le nom du composant
/* eslint-disable vue/multi-word-component-names */
export default {
  name: 'Dashboard',
  mixins: [pageLifecycle],
  data() {
    return {
      loading: false,
      stats: {
        orders: 0,
        ordersTrend: 0,
        revenue: 0,
        revenueTrend: 0,
        customers: 0,
        customersTrend: 0,
        lowStockItems: 0
      },
      error: null,
      timeFilter: 'day', // day, week, month
      chartView: 'daily', // daily, weekly, monthly
      chartData: [30, 45, 25, 60, 80, 40, 35],
      chartLabels: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
      popularItems: [
        { name: 'Burger Gourmet', count: 28, price: 14.99 },
        { name: 'Pizza Royale', count: 24, price: 12.50 },
        { name: 'Pâtes Carbonara', count: 20, price: 11.25 },
        { name: 'Salade César', count: 15, price: 9.99 },
        { name: 'Tiramisu', count: 12, price: 6.50 }
      ],
      recentActivities: [
        { icon: 'fas fa-shopping-cart', text: 'Nouvelle commande #1234 - Table 5', time: 'Il y a 10 min' },
        { icon: 'fas fa-user-tie', text: 'Jean Dupont a pris son service', time: 'Il y a 35 min' },
        { icon: 'fas fa-clipboard-list', text: 'Inventaire mis à jour - Tomates: +5kg', time: 'Il y a 1 heure' },
        { icon: 'fas fa-credit-card', text: 'Paiement reçu - Commande #1228', time: 'Il y a 2 heures' },
        { icon: 'fas fa-utensils', text: 'Nouveau plat ajouté - Linguine aux fruits de mer', time: 'Il y a 3 heures' }
      ],
      userName: 'Utilisateur',
      welcomeMessage: 'Voici un aperçu de votre activité',
      lastUpdateTime: new Date().toLocaleString('fr-FR')
    };
  },
  created() {
    console.log('Dashboard component created');
    
    // Récupération du nom d'utilisateur depuis le localStorage
    const userData = JSON.parse(localStorage.getItem('user') || '{}');
    if (userData.name) {
      this.userName = userData.name;
    }
    
    // Génération d'un message de bienvenue contextuel selon l'heure
    const hour = new Date().getHours();
    if (hour < 12) {
      this.welcomeMessage = 'Bonne matinée ! Voici un aperçu de votre activité.';
    } else if (hour < 18) {
      this.welcomeMessage = 'Bon après-midi ! Voici un aperçu de votre activité.';
    } else {
      this.welcomeMessage = 'Bonne soirée ! Voici un aperçu de votre activité.';
    }
  },
  mounted() {
    console.log('Dashboard component mounted');
  },
  methods: {
    // Méthode du mixin pour initialiser les données de la page
    initializePageData() {
      console.log('Dashboard: initializePageData called');
      this.loading = true;
      this.error = null;
      this.fetchDashboardData();
    },
    
    // Simulation de la récupération des données du tableau de bord
    async fetchDashboardData() {
      try {
        // Simuler un temps de chargement pour une meilleure expérience utilisateur
        await this.simulateLoading(() => {}, 600);
        
        // Mise à jour des statistiques selon le filtre de temps actuel
        this.updateStats();
        
        // Simulation de données différentes selon l'heure de la journée
        const hour = new Date().getHours();
        if (hour >= 17) { // Soirée
          this.popularItems = [
            { name: 'Pizza Royale', count: 32, price: 12.50 },
            { name: 'Risotto aux champignons', count: 28, price: 15.99 },
            { name: 'Steak frites', count: 25, price: 18.50 },
            { name: 'Tiramisu', count: 20, price: 6.50 },
            { name: 'Vin rouge maison', count: 18, price: 7.99 }
          ];
        } else if (hour >= 11 && hour < 15) { // Midi
          this.popularItems = [
            { name: 'Menu du jour', count: 45, price: 14.90 },
            { name: 'Salade César', count: 22, price: 9.99 },
            { name: 'Pâtes Carbonara', count: 18, price: 11.25 },
            { name: 'Eau minérale', count: 15, price: 3.50 },
            { name: 'Café gourmand', count: 12, price: 5.90 }
          ];
        }
        
        // Simuler des activités récentes avec des timestamps relatifs
        const now = new Date();
        this.recentActivities = [
          { 
            icon: 'fas fa-shopping-cart', 
            text: 'Nouvelle commande #1234 - Table 5', 
            time: this.formatRelativeTime(new Date(now.getTime() - 10 * 60000)) 
          },
          { 
            icon: 'fas fa-user-tie', 
            text: 'Jean Dupont a pris son service', 
            time: this.formatRelativeTime(new Date(now.getTime() - 35 * 60000)) 
          },
          { 
            icon: 'fas fa-clipboard-list', 
            text: 'Inventaire mis à jour - Tomates: +5kg', 
            time: this.formatRelativeTime(new Date(now.getTime() - 60 * 60000)) 
          },
          { 
            icon: 'fas fa-credit-card', 
            text: 'Paiement reçu - Commande #1228', 
            time: this.formatRelativeTime(new Date(now.getTime() - 2 * 60 * 60000)) 
          },
          { 
            icon: 'fas fa-utensils', 
            text: 'Nouveau plat ajouté - Linguine aux fruits de mer', 
            time: this.formatRelativeTime(new Date(now.getTime() - 3 * 60 * 60000)) 
          }
        ];
        
        this.loading = false;
        this.lastUpdateTime = new Date().toLocaleString('fr-FR');
      } catch (error) {
        console.error('Erreur lors du chargement des données du tableau de bord:', error);
        this.error = 'Impossible de charger les données du tableau de bord. Veuillez réessayer.';
        this.loading = false;
      }
    },
    
    // Formatage des timestamps relatifs
    formatRelativeTime(date) {
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.round(diffMs / 60000);
      
      if (diffMins < 1) return 'À l\'instant';
      if (diffMins < 60) return `Il y a ${diffMins} min`;
      
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `Il y a ${diffHours} heure${diffHours > 1 ? 's' : ''}`;
      
      const diffDays = Math.floor(diffHours / 24);
      return `Il y a ${diffDays} jour${diffDays > 1 ? 's' : ''}`;
    },

    // Changement du filtre de temps
    setTimeFilter(filter) {
      this.timeFilter = filter;
      this.updateStats();
    },

    getTimeFilterLabel() {
      switch (this.timeFilter) {
        case 'day':
          return "aujourd'hui";
        case 'week':
          return 'cette semaine';
        case 'month':
          return 'ce mois-ci';
        default:
          return '';
      }
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(value);
    },
    updateStats() {
      // En mode démonstration, on simule des statistiques différentes selon la période
      if (this.timeFilter === 'day') {
        this.stats = {
          orders: 24,
          ordersTrend: 12,
          revenue: 1850.75,
          revenueTrend: 8,
          customers: 42,
          customersTrend: -3,
          lowStockItems: 5
        };
        this.chartData = [30, 45, 25, 60, 80, 40, 35];
        this.chartLabels = ['10h', '12h', '14h', '16h', '18h', '20h', '22h'];
      } else if (this.timeFilter === 'week') {
        this.stats = {
          orders: 145,
          ordersTrend: 5,
          revenue: 10750.50,
          revenueTrend: 7,
          customers: 320,
          customersTrend: 4,
          lowStockItems: 8
        };
        this.chartData = [40, 60, 50, 75, 65, 90, 85];
        this.chartLabels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
      } else if (this.timeFilter === 'month') {
        this.stats = {
          orders: 620,
          ordersTrend: 15,
          revenue: 48250.75,
          revenueTrend: 12,
          customers: 1450,
          customersTrend: 8,
          lowStockItems: 12
        };
        this.chartData = [30, 40, 60, 70, 65, 80, 85, 90, 75, 60, 50, 40];
        this.chartLabels = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];
      }
    },
    getProgressWidth(value, maxValue) {
      return (value / maxValue) * 100;
    }
  }
};
</script>

<style scoped>
.page-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  background-color: #f8fafc;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.header-content {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.header-left {
  flex: 1;
}

.header-left h1 {
  color: #1a237e;
  font-size: 2rem;
  margin: 0;
  font-weight: bold;
}

.header-left p.subtitle {
  color: #64748b;
  font-size: 0.875rem;
  margin-top: 0.5rem;
}

.time-filter {
  display: flex;
  gap: 0.5rem;
}

.time-filter button {
  padding: 0.5rem 1rem;
  border: 1px solid #e0e0e0;
  background: rgb(67, 148, 235);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
}

.time-filter button:hover {
  background: #077cf1;
  transform: translateY(-2px);
}

.time-filter button.active {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
  box-shadow: 0 4px 8px rgba(25, 118, 210, 0.2);
}

.last-update {
  margin-bottom: 2rem;
  color: #64748b;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  justify-content: flex-end;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.25rem;
}

.orders-icon {
  background: linear-gradient(135deg, #1976d2, #42a5f5);
}

.revenue-icon {
  background: linear-gradient(135deg, #16a34a, #10b981);
}

.customers-icon {
  background: linear-gradient(135deg, #7e22ce, #a855f7);
}

.stock-icon {
  background: linear-gradient(135deg, #ea580c, #f59e0b);
}

.stat-title {
  margin: 0;
  color: #1a237e;
  font-size: 1.25rem;
  font-weight: 600;
}

.stat-value {
  margin: 0.25rem 0 0.5rem;
  color: #1a237e;
  font-size: 1.25rem;
  font-weight: 600;
}

.stat-description {
  margin: 0;
  color: #64748b;
  font-size: 0.875rem;
}

.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 600;
}

.stat-trend.positive {
  background: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.stat-trend.negative {
  background: rgba(239, 68, 68, 0.1);
  color: #ef4444;
}

.view-more {
  margin-top: 0.5rem;
}

.btn-link {
  color: #1976d2;
  text-decoration: none;
  font-size: 0.875rem;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s ease;
}

.btn-link:hover {
  color: #1565c0;
  transform: translateX(4px);
}

.row {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

.col {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.card-header h2 {
  margin: 0;
  color: #1a237e;
  font-size: 1.25rem;
  font-weight: 600;
}

.chart-controls {
  display: flex;
  gap: 0.5rem;
}

.chart-controls button {
  padding: 0.25rem 0.75rem;
  border: 1px solid #e0e0e0;
  background: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.3s ease;
}

.chart-controls button:hover {
  background: #f1f5f9;
}

.chart-controls button.active {
  background: #1976d2;
  color: white;
  border-color: #1976d2;
}

.chart-container {
  height: 300px;
}

.mock-chart {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
}

.chart-bars {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  height: 100%;
}

.chart-bar {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  padding: 0 0.5rem;
}

.bar {
  width: 100%;
  max-width: 30px;
  background: linear-gradient(to top, #1976d2, #42a5f5);
  border-radius: 4px 4px 0 0;
  transition: height 0.5s ease;
}

.bar-label {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: #64748b;
}

.secondary-stats {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.popular-items h2, .recent-activities h2 {
  margin: 0 0 1.5rem;
  color: #1a237e;
  font-size: 1.25rem;
  font-weight: 600;
}

.items-list, .activities-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.list-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  padding: 0.75rem;
  border-radius: 8px;
}

.list-item:hover {
  background: #f1f5f9;
  transform: translateX(5px);
}

.item-rank {
  width: 24px;
  height: 24px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: 0.875rem;
  color: #1a237e;
}

.item-details {
  flex: 1;
}

.item-details h4 {
  margin: 0;
  color: #1e293b;
  font-size: 0.875rem;
  font-weight: 600;
}

.item-details p {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.75rem;
}

.item-price {
  font-weight: 600;
  color: #1a237e;
}

.activity-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  transition: all 0.3s ease;
  padding: 0.75rem;
  border-radius: 8px;
}

.activity-item:hover {
  background: #f1f5f9;
  transform: translateX(5px);
}

.activity-icon {
  width: 32px;
  height: 32px;
  background: #f3f4f6;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #1976d2;
}

.activity-info {
  flex: 1;
}

.activity-text {
  margin: 0;
  color: #1e293b;
  font-size: 0.875rem;
}

.activity-time {
  margin: 0.25rem 0 0;
  color: #64748b;
  font-size: 0.75rem;
}

@media (max-width: 1024px) {
  .row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-container {
    padding: 1rem;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
  
  .stats-container {
    grid-template-columns: 1fr;
  }
}
</style> 