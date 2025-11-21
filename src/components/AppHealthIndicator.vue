<template>
  <div class="health-indicator" :class="{ 'is-healthy': isHealthy, 'is-unhealthy': !isHealthy }">
    <div class="status-dot" :title="statusTitle"></div>
    <div v-if="expanded" class="health-details">
      <div class="health-header">
        <h3>État du serveur</h3>
        <button @click="expanded = false" class="close-button">×</button>
      </div>
      <div v-if="healthData" class="health-info">
        <div class="health-item">
          <span class="label">Statut:</span>
          <span class="value" :class="{ 'healthy-text': isHealthy, 'unhealthy-text': !isHealthy }">
            {{ healthData.status || 'Inconnu' }}
          </span>
        </div>
        <div class="health-item">
          <span class="label">Environnement:</span>
          <span class="value">{{ healthData.environment || 'Inconnu' }}</span>
        </div>
        <div class="health-item">
          <span class="label">Version:</span>
          <span class="value">{{ healthData.version || 'Inconnue' }}</span>
        </div>
        <div class="health-item">
          <span class="label">Mis à jour:</span>
          <span class="value">{{ formattedTimestamp }}</span>
        </div>
      </div>
      <div v-else class="health-loading">
        <div class="spinner"></div>
        <p>Chargement des informations...</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import healthService from '@/services/health.service';

// État
const healthData = ref(null);
const isHealthy = ref(true);
const expanded = ref(false);
const lastChecked = ref(null);
const monitoringId = ref(null);

// Titre au survol
const statusTitle = computed(() => {
  if (!lastChecked.value) return 'Vérification de l\'état du serveur...';
  
  return isHealthy.value
    ? `Serveur opérationnel (vérifié à ${formatTime(lastChecked.value)})`
    : `Problème de connexion au serveur (vérifié à ${formatTime(lastChecked.value)})`;
});

// Format de la date pour l'affichage
const formattedTimestamp = computed(() => {
  if (!healthData.value || !healthData.value.timestamp) return 'Non disponible';
  
  try {
    const date = new Date(healthData.value.timestamp);
    return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
  } catch (e) {
    return healthData.value.timestamp || 'Format invalide';
  }
});

// Formater l'heure
function formatTime(date) {
  return date.toLocaleTimeString(undefined, { 
    hour: '2-digit', 
    minute: '2-digit',
    second: '2-digit'
  });
}

// Vérifier l'état de santé
async function checkHealth() {
  try {
    const data = await healthService.check();
    healthData.value = data;
    isHealthy.value = data && data.status === 'healthy';
  } catch (error) {
    isHealthy.value = false;
  }
  
  lastChecked.value = new Date();
}

// Gérer le clic sur l'indicateur
function toggleDetails() {
  expanded.value = !expanded.value;
  
  // Si on ouvre les détails, rafraîchir les données
  if (expanded.value) {
    checkHealth();
  }
}

// Au montage, démarrer la surveillance
onMounted(() => {
  // Configurer l'indicateur pour être cliquable
  const indicator = document.querySelector('.health-indicator .status-dot');
  if (indicator) {
    indicator.addEventListener('click', toggleDetails);
  }
  
  // Démarrer la surveillance périodique après un délai initial
  setTimeout(() => {
    if (!monitoringId.value) {
      monitoringId.value = healthService.startMonitoring(300000, (data) => {
        if (data && data.data) {
          healthData.value = data.data;
          isHealthy.value = data.data.status === 'healthy';
          lastChecked.value = new Date();
        }
      });
    }
  }, 2000); // Délai de 2 secondes avant de démarrer la surveillance
});

// Nettoyage au démontage
onUnmounted(() => {
  // Arrêter la surveillance
  if (monitoringId.value) {
    healthService.stopMonitoring(monitoringId.value);
    monitoringId.value = null;
  }
  
  // Nettoyer les écouteurs d'événements
  const indicator = document.querySelector('.health-indicator .status-dot');
  if (indicator) {
    indicator.removeEventListener('click', toggleDetails);
  }
});
</script>

<style scoped>
.health-indicator {
  position: fixed;
  bottom: 15px;
  left: 15px;
  z-index: 1000;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
}

.is-healthy .status-dot {
  background-color: #22c55e;
}

.is-unhealthy .status-dot {
  background-color: #ef4444;
  animation: pulse 2s infinite;
}

.health-details {
  position: absolute;
  bottom: 20px;
  left: 0;
  width: 300px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
  padding: 15px;
  margin-bottom: 5px;
  z-index: 1001;
  border: 1px solid #e2e8f0;
}

.health-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
  padding-bottom: 8px;
}

.health-header h3 {
  margin: 0;
  font-size: 16px;
  color: #1e293b;
}

.close-button {
  background: none;
  border: none;
  font-size: 18px;
  cursor: pointer;
  color: #64748b;
}

.health-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.health-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.label {
  color: #64748b;
  font-weight: 500;
}

.value {
  color: #1e293b;
}

.healthy-text {
  color: #22c55e;
  font-weight: 600;
}

.unhealthy-text {
  color: #ef4444;
  font-weight: 600;
}

.health-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 0;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(0, 0, 0, 0.1);
  border-top-color: #3b82f6;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes pulse {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.1);
    opacity: 0.8;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style> 