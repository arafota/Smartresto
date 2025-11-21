<template>
  <div class="health-check">
    <h2>Vérification de la santé du backend</h2>
    <button @click="checkHealth" :disabled="loading">
      {{ loading ? 'Vérification en cours...' : 'Vérifier la santé' }}
    </button>
    
    <div v-if="healthStatus" class="status-info">
      <p><strong>Statut:</strong> {{ healthStatus.status }}</p>
      <p><strong>Version:</strong> {{ healthStatus.version }}</p>
      <p><strong>Environnement:</strong> {{ healthStatus.environment }}</p>
      <p><strong>Dernière vérification:</strong> {{ healthStatus.timestamp }}</p>
    </div>
    
    <div v-if="error" class="error-message">
      {{ error }}
    </div>
  </div>
</template>

<script>
import { ref } from 'vue';
import healthService from '../services/health.service';

export default {
  name: 'HealthCheck',
  setup() {
    const loading = ref(false);
    const healthStatus = ref(null);
    const error = ref(null);

    const checkHealth = async () => {
      loading.value = true;
      error.value = null;
      try {
        healthStatus.value = await healthService.checkHealth();
      } catch (err) {
        error.value = 'Erreur de connexion avec le backend';
        console.error(err);
      } finally {
        loading.value = false;
      }
    };

    return {
      loading,
      healthStatus,
      error,
      checkHealth
    };
  }
};
</script>

<style scoped>
.health-check {
  padding: 20px;
  max-width: 600px;
  margin: 0 auto;
}

button {
  padding: 10px 20px;
  background-color: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

button:disabled {
  background-color: #cccccc;
  cursor: not-allowed;
}

.status-info {
  margin-top: 20px;
  padding: 15px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.error-message {
  margin-top: 20px;
  padding: 15px;
  background-color: #ffebee;
  color: #c62828;
  border-radius: 4px;
}
</style> 