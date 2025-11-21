<template>
  <div class="system-health">
    <div class="header">
      <div class="title-section">
        <h1><i class="fas fa-heartbeat"></i> État du Système</h1>
        <p class="subtitle">Surveillance en temps réel de la santé du système</p>
      </div>
      <div class="actions">
        <button @click="checkHealth" :disabled="loading" class="refresh-btn">
          <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
          {{ loading ? 'Vérification en cours...' : 'Actualiser' }}
        </button>
        <button @click="toggleAutoRefresh" class="auto-refresh-btn">
          <i class="fas" :class="autoRefresh ? 'fa-pause' : 'fa-play'"></i>
          {{ autoRefresh ? 'Arrêter' : 'Démarrer' }} l'auto-rafraîchissement
        </button>
      </div>
    </div>

    <div v-if="error" class="error-message">
      <i class="fas fa-exclamation-circle"></i>
      {{ error }}
    </div>

    <div v-if="healthStatus" class="dashboard">
      <!-- Carte d'état général -->
      <div class="status-card" :class="healthStatus.status">
        <div class="card-header">
          <h2><i class="fas fa-chart-line"></i> État Général</h2>
          <span class="last-update">Dernière mise à jour: {{ formatDate(healthStatus.lastCheck) }}</span>
        </div>
        <div class="status-content">
          <div class="status-indicator">
            <i :class="healthStatus.status === 'healthy' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle'"></i>
            <span>{{ healthStatus.status === 'healthy' ? 'Système en bonne santé' : 'Problème détecté' }}</span>
          </div>
          <div class="status-details">
            <div class="detail-item">
              <i class="fas fa-code-branch"></i>
              <div>
                <span class="label">Version</span>
                <span class="value">{{ healthStatus.version }}</span>
              </div>
            </div>
            <div class="detail-item">
              <i class="fas fa-server"></i>
              <div>
                <span class="label">Environnement</span>
                <span class="value">{{ healthStatus.environment }}</span>
              </div>
            </div>
            <div class="detail-item">
              <i class="fas fa-clock"></i>
              <div>
                <span class="label">Temps de réponse</span>
                <span class="value">{{ healthStatus.responseTime }}ms</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Statut des API -->
      <div class="api-status-card">
        <h2><i class="fas fa-plug"></i> Statut des Services</h2>
        <div class="api-grid">
          <div v-for="(status, service) in healthStatus.apiStatus" :key="service" class="api-item" :class="status.status">
            <div class="api-icon">
              <i :class="getServiceIcon(service)"></i>
            </div>
            <div class="api-info">
              <h3>{{ formatServiceName(service) }}</h3>
              <div class="status-badge" :class="status.status">
                {{ status.status === 'up' ? 'Opérationnel' : 'Hors service' }}
              </div>
              <div class="api-metrics">
                <span><i class="fas fa-clock"></i> {{ status.responseTime }}ms</span>
                <span><i class="fas fa-history"></i> {{ formatDate(status.lastCheck) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Historique des vérifications -->
      <div class="history-card">
        <h2><i class="fas fa-history"></i> Historique des vérifications</h2>
        <div class="history-list">
          <div v-for="(check, index) in healthHistory" :key="index" class="history-item" :class="check.status">
            <div class="history-time">
              <i class="fas fa-clock"></i>
              {{ formatDate(check.timestamp) }}
            </div>
            <div class="history-status">
              <i :class="check.status === 'success' ? 'fas fa-check-circle' : 'fas fa-times-circle'"></i>
              {{ check.status === 'success' ? 'Succès' : 'Échec' }}
            </div>
            <div class="history-message">{{ check.message }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useToast } from 'vue-toastification';
import healthService from '@/services/health.service';
import dayjs from 'dayjs';

const toast = useToast();
const loading = ref(false);
const error = ref(null);
const healthStatus = ref(null);
const healthHistory = ref([]);
const autoRefresh = ref(false);
let monitoringInterval = null;

const formatDate = (date) => {
  return dayjs(date).format('DD/MM/YYYY HH:mm:ss');
};

const getServiceIcon = (service) => {
  const icons = {
    database: 'fas fa-database',
    api: 'fas fa-server',
    cache: 'fas fa-memory',
    auth: 'fas fa-user-shield',
    storage: 'fas fa-hdd',
    queue: 'fas fa-tasks'
  };
  return icons[service] || 'fas fa-cube';
};

const formatServiceName = (service) => {
  return service.charAt(0).toUpperCase() + service.slice(1).replace(/([A-Z])/g, ' $1');
};

const checkHealth = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    const result = await healthService.check();
    if (result.success) {
      healthStatus.value = result.data;
      healthHistory.value.unshift({
        timestamp: new Date(),
        status: 'success',
        message: 'Vérification de santé réussie'
      });
      toast.success('Système vérifié avec succès');
    } else {
      throw new Error(result.message || 'Erreur lors de la vérification');
    }
  } catch (err) {
    error.value = err.message;
    healthHistory.value.unshift({
      timestamp: new Date(),
      status: 'error',
      message: err.message
    });
    toast.error('Erreur lors de la vérification du système');
  } finally {
    loading.value = false;
  }
};

const toggleAutoRefresh = () => {
  autoRefresh.value = !autoRefresh.value;
  if (autoRefresh.value) {
    monitoringInterval = setInterval(checkHealth, 100000); // Rafraîchir toutes les 30 secondes
  } else {
    clearInterval(monitoringInterval);
  }
};

onMounted(() => {
  // Vérification initiale
  checkHealth();
  
  // Démarrer la surveillance périodique
  monitoringInterval = healthService.startMonitoring(300000, (data) => {
    if (data) {
      healthStatus.value = data;
      healthHistory.value.unshift({
        timestamp: new Date(),
        status: 'success',
        message: 'Vérification de santé réussie'
      });
      toast.success('Système vérifié avec succès');
    }
  });
});

onUnmounted(() => {
  if (monitoringInterval) {
    clearInterval(monitoringInterval);
  }
});
</script>

<style scoped>
.system-health {
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.title-section h1 {
  font-size: 2rem;
  color: #2c3e50;
  margin: 0;
}

.title-section .subtitle {
  color: #666;
  margin: 0.5rem 0 0;
}

.actions {
  display: flex;
  gap: 1rem;
}

button {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-weight: 500;
  transition: all 0.3s ease;
}

.refresh-btn {
  background-color: #3498db;
  color: white;
}

.refresh-btn:hover {
  background-color: #2980b9;
}

.auto-refresh-btn {
  background-color: #2ecc71;
  color: white;
}

.auto-refresh-btn:hover {
  background-color: #27ae60;
}

button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.dashboard {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
}

.status-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.status-card.healthy {
  border-left: 4px solid #2ecc71;
}

.status-card.error {
  border-left: 4px solid #e74c3c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.card-header h2 {
  margin: 0;
  font-size: 1.2rem;
  color: #2c3e50;
}

.last-update {
  font-size: 0.8rem;
  color: #666;
}

.status-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.status-indicator {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.2rem;
  font-weight: 500;
}

.status-indicator i {
  font-size: 1.5rem;
}

.status-indicator i.fa-check-circle {
  color: #2ecc71;
}

.status-indicator i.fa-exclamation-circle {
  color: #e74c3c;
}

.status-details {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 1rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.detail-item i {
  color: #3498db;
  font-size: 1.2rem;
}

.detail-item .label {
  font-size: 0.8rem;
  color: #666;
}

.detail-item .value {
  font-weight: 500;
  color: #2c3e50;
}

.api-status-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.api-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
}

.api-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
  border-radius: 6px;
  background: #f8f9fa;
}

.api-item.up {
  border-left: 4px solid #2ecc71;
}

.api-item.down {
  border-left: 4px solid #e74c3c;
}

.api-icon {
  font-size: 1.5rem;
  color: #3498db;
}

.api-info {
  flex: 1;
}

.api-info h3 {
  margin: 0 0 0.5rem;
  font-size: 1rem;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-weight: 500;
}

.status-badge.up {
  background-color: #d4edda;
  color: #155724;
}

.status-badge.down {
  background-color: #f8d7da;
  color: #721c24;
}

.api-metrics {
  display: flex;
  gap: 1rem;
  margin-top: 0.5rem;
  font-size: 0.8rem;
  color: #666;
}

.history-card {
  background: white;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.history-list {
  margin-top: 1rem;
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  display: grid;
  grid-template-columns: auto auto 1fr;
  gap: 1rem;
  padding: 1rem;
  border-bottom: 1px solid #eee;
}

.history-item:last-child {
  border-bottom: none;
}

.history-item.success {
  background-color: #d4edda;
}

.history-item.error {
  background-color: #f8d7da;
}

.history-time {
  color: #666;
  font-size: 0.9rem;
}

.history-status {
  font-weight: 500;
}

.history-status i {
  margin-right: 0.5rem;
}

.history-status i.fa-check-circle {
  color: #2ecc71;
}

.history-status i.fa-times-circle {
  color: #e74c3c;
}

.history-message {
  color: #2c3e50;
}

.error-message {
  background-color: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: 4px;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .actions {
    width: 100%;
    flex-direction: column;
  }

  .dashboard {
    grid-template-columns: 1fr;
  }
}
</style> 