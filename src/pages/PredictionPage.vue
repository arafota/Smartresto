<template>
  <div class="prediction-page">
    <div class="page-header">
      <div class="header-content">
        <h1><font-awesome-icon icon="chart-line" /> Prédictions et Analyses</h1>
        <div class="header-actions">
          <button class="btn btn-primary" @click="refreshData">
            <font-awesome-icon icon="sync" /> Actualiser
          </button>
          <button class="btn btn-secondary">
            <font-awesome-icon icon="file-export" /> Exporter
          </button>
          <button class="btn btn-info">
            <font-awesome-icon icon="cog" /> Paramètres
          </button>
        </div>
      </div>
    </div>

    <!-- Cartes de résumé -->
    <div class="prediction-summary">
      <div class="summary-card revenue">
        <div class="card-icon">
          <font-awesome-icon icon="euro-sign" />
        </div>
        <div class="card-content">
          <h2>{{ formatCurrency(predictedRevenue) }}</h2>
          <p>Revenu prévu (30j)</p>
          <div class="trend-indicator" :class="revenueTrend > 0 ? 'up' : 'down'">
            <font-awesome-icon :icon="revenueTrend > 0 ? 'arrow-up' : 'arrow-down'" />
            {{ Math.abs(revenueTrend) }}%
          </div>
        </div>
      </div>
      <div class="summary-card orders">
        <div class="card-icon">
          <font-awesome-icon icon="shopping-cart" />
        </div>
        <div class="card-content">
          <h2>{{ predictedOrders }}</h2>
          <p>Commandes prévues (30j)</p>
          <div class="trend-indicator" :class="ordersTrend > 0 ? 'up' : 'down'">
            <font-awesome-icon :icon="ordersTrend > 0 ? 'arrow-up' : 'arrow-down'" />
            {{ Math.abs(ordersTrend) }}%
          </div>
        </div>
      </div>
      <div class="summary-card products">
        <div class="card-icon">
          <font-awesome-icon icon="utensils" />
        </div>
        <div class="card-content">
          <h2>{{ topSellingProducts.length }}</h2>
          <p>Produits tendance</p>
        </div>
      </div>
      <div class="summary-card inventory">
        <div class="card-icon">
          <font-awesome-icon icon="box" />
        </div>
        <div class="card-content">
          <h2>{{ stockAlerts }}</h2>
          <p>Alertes stock à prévoir</p>
        </div>
      </div>
    </div>

    <!-- Période et filtres -->
    <div class="filter-container">
      <div class="time-range">
        <span class="range-label">Période d'analyse :</span>
        <div class="range-buttons">
          <button 
            v-for="period in periods" 
            :key="period.value" 
            @click="selectedPeriod = period.value"
            :class="['range-btn', { active: selectedPeriod === period.value }]"
          >
            {{ period.label }}
          </button>
        </div>
      </div>
      <div class="filter-options">
        <select v-model="categoryFilter" class="filter-select">
          <option value="">Toutes les catégories</option>
          <option value="plats">Plats</option>
          <option value="boissons">Boissons</option>
          <option value="desserts">Desserts</option>
        </select>
      </div>
    </div>

    <!-- Loading indicator -->
    <div v-if="loading" class="loading-container">
      <div class="spinner">
        <font-awesome-icon icon="circle-notch" spin />
      </div>
      <p>Calcul des prédictions en cours...</p>
    </div>

    <!-- Main content -->
    <div v-else class="prediction-content">
      <!-- Charts section -->
      <div class="charts-container">
        <div class="chart-card sales-trend">
          <div class="chart-header">
            <h3>Tendance des ventes</h3>
            <div class="chart-actions">
              <button class="chart-action-btn">
                <font-awesome-icon icon="calendar-alt" />
              </button>
              <button class="chart-action-btn">
                <font-awesome-icon icon="ellipsis-v" />
              </button>
            </div>
          </div>
          <div class="chart-body">
            <div class="chart-placeholder">
              <!-- Placeholder for actual chart component -->
              <div class="mock-chart sales-chart">
                <div class="mock-bar" v-for="(value, index) in salesData" :key="index"
                     :style="{ height: (value / Math.max(...salesData) * 100) + '%' }"></div>
              </div>
              <div class="chart-x-labels">
                <span v-for="(month, index) in months" :key="index">{{ month }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div class="chart-card category-distribution">
          <div class="chart-header">
            <h3>Répartition par catégorie</h3>
            <div class="chart-actions">
              <button class="chart-action-btn">
                <font-awesome-icon icon="filter" />
              </button>
              <button class="chart-action-btn">
                <font-awesome-icon icon="ellipsis-v" />
              </button>
            </div>
          </div>
          <div class="chart-body">
            <div class="chart-placeholder">
              <!-- Placeholder for pie chart -->
              <div class="mock-pie-chart">
                <div class="pie-segment segment1"></div>
                <div class="pie-segment segment2"></div>
                <div class="pie-segment segment3"></div>
              </div>
              <div class="pie-legend">
                <div class="legend-item">
                  <span class="color-dot plats"></span>
                  <span class="category-name">Plats (45%)</span>
                </div>
                <div class="legend-item">
                  <span class="color-dot boissons"></span>
                  <span class="category-name">Boissons (30%)</span>
                </div>
                <div class="legend-item">
                  <span class="color-dot desserts"></span>
                  <span class="category-name">Desserts (25%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top products and recommendations -->
      <div class="analytics-section">
        <div class="analytics-card top-products">
          <div class="card-header">
            <h3>Produits les plus populaires</h3>
            <button class="view-all-btn">
              Voir tout <font-awesome-icon icon="chevron-right" />
            </button>
          </div>
          <div class="card-body">
            <table class="products-table">
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Ventes</th>
                  <th>Tendance</th>
                  <th>Popularité</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in topSellingProducts" :key="product.id">
                  <td class="product-name">
                    <div class="product-icon" :class="product.category">
                      <font-awesome-icon :icon="getCategoryIcon(product.category)" />
                    </div>
                    {{ product.name }}
                  </td>
                  <td>{{ product.sales }}</td>
                  <td>
                    <div class="trend-pill" :class="product.trend > 0 ? 'up' : 'down'">
                      <font-awesome-icon :icon="product.trend > 0 ? 'arrow-up' : 'arrow-down'" />
                      {{ Math.abs(product.trend) }}%
                    </div>
                  </td>
                  <td>
                    <div class="popularity-bar">
                      <div class="popularity-progress" :style="{ width: product.popularity + '%' }"></div>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="analytics-card recommendations">
          <div class="card-header">
            <h3>Recommandations</h3>
          </div>
          <div class="card-body">
            <div class="recommendation-list">
              <div v-for="(recommendation, index) in recommendations" :key="index" 
                   class="recommendation-item" :class="recommendation.type">
                <div class="recommendation-icon">
                  <font-awesome-icon :icon="getRecommendationIcon(recommendation.type)" />
                </div>
                <div class="recommendation-content">
                  <h4>{{ recommendation.title }}</h4>
                  <p>{{ recommendation.description }}</p>
                </div>
                <button class="action-btn">
                  <font-awesome-icon icon="chevron-right" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Prediction table -->
      <div class="forecast-section">
        <div class="section-header">
          <h3>Prévisions détaillées</h3>
          <div class="section-actions">
            <button class="btn btn-outline">
              <font-awesome-icon icon="sliders-h" /> Filtres
            </button>
            <button class="btn btn-outline">
              <font-awesome-icon icon="print" /> Imprimer
            </button>
          </div>
        </div>
        <div class="forecast-table-container">
          <table class="forecast-table">
            <thead>
              <tr>
                <th>Produit</th>
                <th>Catégorie</th>
                <th>Ventes actuelles</th>
                <th>Prédiction ({{ selectedPeriod }}j)</th>
                <th>Stock actuel</th>
                <th>Stock recommandé</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in forecastData" :key="item.id">
                <td>{{ item.name }}</td>
                <td>{{ item.category }}</td>
                <td>{{ item.currentSales }}</td>
                <td>
                  <span class="predicted-value">{{ item.predictedSales }}</span>
                  <span :class="['prediction-change', item.change > 0 ? 'positive' : 'negative']">
                    {{ item.change > 0 ? '+' : '' }}{{ item.change }}%
                  </span>
                </td>
                <td>{{ item.currentStock }}</td>
                <td>{{ item.recommendedStock }}</td>
                <td>
                  <button class="action-btn" :class="item.currentStock < item.recommendedStock ? 'warning' : ''">
                    {{ item.currentStock < item.recommendedStock ? 'Commander' : 'Détails' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      predictedRevenue: 12500,
      revenueTrend: 12.5,
      predictedOrders: 230,
      ordersTrend: 8.2,
      stockAlerts: 5,
      selectedPeriod: 30,
      categoryFilter: '',
      periods: [
        { label: '7j', value: 7 },
        { label: '30j', value: 30 },
        { label: '90j', value: 90 }
      ],
      salesData: [35, 45, 30, 62, 50, 68, 60, 75],
      months: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Jui', 'Jul', 'Aoû'],
      topSellingProducts: [
        { id: 1, name: 'Pizza Margherita', category: 'plats', sales: 125, trend: 12, popularity: 90 },
        { id: 2, name: 'Tiramisu', category: 'desserts', sales: 98, trend: 5, popularity: 75 },
        { id: 3, name: 'Coca Cola', category: 'boissons', sales: 87, trend: -3, popularity: 65 },
        { id: 4, name: 'Salade César', category: 'plats', sales: 72, trend: 20, popularity: 60 },
        { id: 5, name: 'Mojito', category: 'boissons', sales: 65, trend: 15, popularity: 55 }
      ],
      recommendations: [
        { type: 'inventory', title: 'Augmenter le stock de Pizza Margherita', description: 'Les ventes devraient augmenter de 15% dans les 30 prochains jours.' },
        { type: 'price', title: 'Opportunité d\'ajuster les prix', description: 'Augmenter le prix des Mojitos de 5% pourrait augmenter la rentabilité sans affecter les ventes.' },
        { type: 'promotion', title: 'Promotion recommandée', description: 'Une promotion sur les desserts pourrait augmenter les ventes par client de 20%.' }
      ],
      forecastData: [
        { id: 1, name: 'Pizza Margherita', category: 'Plats', currentSales: 125, predictedSales: 143, change: 15, currentStock: 20, recommendedStock: 45 },
        { id: 2, name: 'Tiramisu', category: 'Desserts', currentSales: 98, predictedSales: 102, change: 5, currentStock: 15, recommendedStock: 25 },
        { id: 3, name: 'Coca Cola', category: 'Boissons', currentSales: 87, predictedSales: 84, change: -3, currentStock: 50, recommendedStock: 35 },
        { id: 4, name: 'Salade César', category: 'Plats', currentSales: 72, predictedSales: 86, change: 20, currentStock: 10, recommendedStock: 25 },
        { id: 5, name: 'Mojito', category: 'Boissons', currentSales: 65, predictedSales: 75, change: 15, currentStock: 30, recommendedStock: 22 },
        { id: 6, name: 'Pâtes Carbonara', category: 'Plats', currentSales: 62, predictedSales: 70, change: 12, currentStock: 15, recommendedStock: 20 },
        { id: 7, name: 'Mousse au Chocolat', category: 'Desserts', currentSales: 58, predictedSales: 60, change: 3, currentStock: 12, recommendedStock: 15 }
      ]
    };
  },
  methods: {
    refreshData() {
      this.loading = true;
      // Simuler un chargement
      setTimeout(() => {
        this.loading = false;
      }, 1500);
    },
    formatCurrency(value) {
      return new Intl.NumberFormat('fr-FR', {
        style: 'currency',
        currency: 'EUR',
        maximumFractionDigits: 0
      }).format(value);
    },
    getCategoryIcon(category) {
      switch(category) {
        case 'plats': return 'utensils';
        case 'boissons': return 'glass-martini-alt';
        case 'desserts': return 'ice-cream';
        default: return 'question';
      }
    },
    getRecommendationIcon(type) {
      switch(type) {
        case 'inventory': return 'boxes';
        case 'price': return 'tag';
        case 'promotion': return 'bullhorn';
        default: return 'lightbulb';
      }
    }
  },
  mounted() {
    // Simuler un chargement initial
    this.loading = true;
    setTimeout(() => {
      this.loading = false;
    }, 1500);
  }
};
</script>

<style scoped>
.prediction-page {
  padding: 20px;
  background-color: #f8fafc;
  min-height: 100vh;
}

.page-header {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
}

.header-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-content h1 {
  font-size: 1.8rem;
  color: #1e293b;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-secondary {
  background-color: #f1f5f9;
  color: #334155;
}

.btn-secondary:hover {
  background-color: #e2e8f0;
}

.btn-info {
  background-color: #0ea5e9;
  color: white;
}

.btn-info:hover {
  background-color: #0284c7;
}

.btn-outline {
  background-color: transparent;
  border: 1px solid #e2e8f0;
  color: #64748b;
}

.btn-outline:hover {
  background-color: #f8fafc;
  color: #334155;
}

/* Summary Cards */
.prediction-summary {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.summary-card {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  gap: 15px;
  transition: transform 0.2s;
}

.summary-card:hover {
  transform: translateY(-5px);
}

.card-icon {
  width: 50px;
  height: 50px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
}

.summary-card.revenue .card-icon {
  background-color: #dcfce7;
  color: #16a34a;
}

.summary-card.orders .card-icon {
  background-color: #dbeafe;
  color: #3b82f6;
}

.summary-card.products .card-icon {
  background-color: #f3e8ff;
  color: #9333ea;
}

.summary-card.inventory .card-icon {
  background-color: #fef3c7;
  color: #f59e0b;
}

.card-content h2 {
  font-size: 1.8rem;
  margin: 0;
  color: #1e293b;
}

.card-content p {
  margin: 5px 0;
  color: #64748b;
}

.trend-indicator {
  font-size: 0.8rem;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 3px;
}

.trend-indicator.up {
  color: #16a34a;
}

.trend-indicator.down {
  color: #dc2626;
}

/* Filter Container */
.filter-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 20px;
  flex-wrap: wrap;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 10px;
}

.range-label {
  color: #64748b;
  font-weight: 500;
}

.range-buttons {
  display: flex;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
}

.range-btn {
  padding: 8px 16px;
  background-color: white;
  border: none;
  cursor: pointer;
  color: #64748b;
  transition: all 0.2s;
  border-right: 1px solid #e2e8f0;
}

.range-btn:last-child {
  border-right: none;
}

.range-btn.active {
  background-color: #3b82f6;
  color: white;
}

.filter-options {
  display: flex;
  gap: 10px;
}

.filter-select {
  background-color: white;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 10px 15px;
  color: #334155;
  font-size: 1rem;
  cursor: pointer;
  outline: none;
}

/* Loading Container */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 0;
  color: #64748b;
}

.spinner {
  font-size: 2rem;
  color: #3b82f6;
  margin-bottom: 15px;
}

/* Charts Container */
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.chart-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.chart-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.chart-actions {
  display: flex;
  gap: 5px;
}

.chart-action-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  border: none;
  background-color: #f8fafc;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.chart-action-btn:hover {
  background-color: #e2e8f0;
  color: #334155;
}

.chart-body {
  padding: 20px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  width: 100%;
  height: 100%;
  position: relative;
}

/* Mock charts for visual placeholder */
.mock-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  height: 220px;
  width: 100%;
  padding-bottom: 30px;
}

.mock-bar {
  background-color: #3b82f6;
  width: 25px;
  border-radius: 4px 4px 0 0;
  margin: 0 5px;
  transition: height 0.5s;
}

.chart-x-labels {
  display: flex;
  justify-content: space-between;
  padding: 0 5px;
}

.chart-x-labels span {
  color: #64748b;
  font-size: 0.8rem;
  text-align: center;
  width: 35px;
}

.mock-pie-chart {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background-color: #e2e8f0;
  position: relative;
  margin: 0 auto 20px;
  overflow: hidden;
}

.pie-segment {
  position: absolute;
  width: 100%;
  height: 100%;
}

.segment1 {
  background-color: #3b82f6;
  clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 50% 100%);
}

.segment2 {
  background-color: #f59e0b;
  clip-path: polygon(50% 50%, 50% 0%, 0% 0%, 0% 60%, 50% 60%);
}

.segment3 {
  background-color: #8b5cf6;
  clip-path: polygon(50% 50%, 50% 60%, 0% 60%, 0% 100%, 50% 100%);
}

.pie-legend {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 10px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.color-dot.plats {
  background-color: #3b82f6;
}

.color-dot.boissons {
  background-color: #f59e0b;
}

.color-dot.desserts {
  background-color: #8b5cf6;
}

.category-name {
  color: #64748b;
  font-size: 0.9rem;
}

/* Analytics Section */
.analytics-section {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.analytics-card {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.card-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.view-all-btn {
  background: none;
  border: none;
  color: #3b82f6;
  font-size: 0.9rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
}

.card-body {
  padding: 0;
}

/* Top Products Table */
.products-table {
  width: 100%;
  border-collapse: collapse;
}

.products-table th {
  text-align: left;
  padding: 12px 15px;
  color: #64748b;
  font-weight: 500;
  font-size: 0.9rem;
  border-bottom: 1px solid #e2e8f0;
}

.products-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.products-table tr:last-child td {
  border-bottom: none;
}

.product-name {
  display: flex;
  align-items: center;
  gap: 10px;
}

.product-icon {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.product-icon.plats {
  background-color: #3b82f6;
}

.product-icon.desserts {
  background-color: #8b5cf6;
}

.product-icon.boissons {
  background-color: #f59e0b;
}

.trend-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 0.8rem;
  gap: 5px;
}

.trend-pill.up {
  background-color: #dcfce7;
  color: #16a34a;
}

.trend-pill.down {
  background-color: #fee2e2;
  color: #dc2626;
}

.popularity-bar {
  width: 100%;
  height: 6px;
  background-color: #e2e8f0;
  border-radius: 3px;
  overflow: hidden;
}

.popularity-progress {
  height: 100%;
  background-color: #3b82f6;
  border-radius: 3px;
}

/* Recommendations */
.recommendation-list {
  display: flex;
  flex-direction: column;
}

.recommendation-item {
  display: flex;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  transition: background-color 0.2s;
}

.recommendation-item:last-child {
  border-bottom: none;
}

.recommendation-item:hover {
  background-color: #f8fafc;
}

.recommendation-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
  color: white;
}

.recommendation-item.inventory .recommendation-icon {
  background-color: #f59e0b;
}

.recommendation-item.price .recommendation-icon {
  background-color: #3b82f6;
}

.recommendation-item.promotion .recommendation-icon {
  background-color: #8b5cf6;
}

.recommendation-content {
  flex: 1;
}

.recommendation-content h4 {
  margin: 0 0 5px 0;
  color: #1e293b;
  font-size: 1rem;
}

.recommendation-content p {
  margin: 0;
  color: #64748b;
  font-size: 0.9rem;
}

.action-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: #f1f5f9;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: #e2e8f0;
  color: #334155;
}

.action-btn.warning {
  background-color: #fef3c7;
  color: #d97706;
}

.action-btn.warning:hover {
  background-color: #fde68a;
  color: #b45309;
}

/* Forecast Section */
.forecast-section {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  margin-bottom: 20px;
  overflow: hidden;
}

.section-header {
  padding: 15px 20px;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.section-header h3 {
  margin: 0;
  color: #1e293b;
  font-size: 1.1rem;
}

.section-actions {
  display: flex;
  gap: 10px;
}

.forecast-table-container {
  overflow-x: auto;
}

.forecast-table {
  width: 100%;
  border-collapse: collapse;
}

.forecast-table th {
  position: sticky;
  top: 0;
  background-color: #f8fafc;
  padding: 12px 15px;
  text-align: left;
  color: #64748b;
  font-weight: 500;
  border-bottom: 1px solid #e2e8f0;
}

.forecast-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.forecast-table tr:hover td {
  background-color: #f8fafc;
}

.predicted-value {
  font-weight: 600;
  margin-right: 5px;
}

.prediction-change {
  font-size: 0.8rem;
  padding: 2px 6px;
  border-radius: 4px;
}

.prediction-change.positive {
  background-color: #dcfce7;
  color: #16a34a;
}

.prediction-change.negative {
  background-color: #fee2e2;
  color: #dc2626;
}

/* Responsive */
@media (max-width: 1024px) {
  .charts-container,
  .analytics-section {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: flex-start;
  }
  
  .filter-container {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .section-actions {
    width: 100%;
  }
  
  .forecast-table th:nth-child(2),
  .forecast-table td:nth-child(2),
  .forecast-table th:nth-child(5),
  .forecast-table td:nth-child(5) {
    display: none;
  }
  
  .mock-chart {
    height: 180px;
  }
  
  .mock-bar {
    width: 20px;
  }
}
</style>
  