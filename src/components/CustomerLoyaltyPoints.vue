<template>
  <div class="loyalty-points-card">
    <div class="card-header">
      <h3><i class="fas fa-award"></i> Points de Fidélité</h3>
      <button @click="refreshPoints" class="btn-refresh" title="Actualiser">
        <i class="fas fa-sync-alt" :class="{ 'fa-spin': loading }"></i>
      </button>
    </div>
    
    <!-- État de chargement -->
    <div v-if="loading" class="loading-state">
      <div class="spinner"></div>
      <p>Chargement des points...</p>
    </div>
    
    <!-- Affichage d'erreur -->
    <div v-else-if="error" class="error-state">
      <i class="fas fa-exclamation-triangle"></i>
      <p>{{ error }}</p>
      <button @click="refreshPoints" class="btn-retry">
        <i class="fas fa-sync-alt"></i> Réessayer
      </button>
    </div>
    
    <!-- État vide -->
    <div v-else-if="!pointsData || (Array.isArray(pointsData.history) && pointsData.history.length === 0)" class="empty-state">
      <i class="fas fa-award"></i>
      <p>Ce client n'a pas encore de points de fidélité</p>
    </div>
    
    <!-- Affichage des points -->
    <div v-else class="points-container">
      <div class="points-summary">
        <div class="points-total">
          <span class="points-value">{{ pointsData.total || 0 }}</span>
          <span class="points-label">Points totaux</span>
        </div>
        <div class="points-stats">
          <div class="stat-item">
            <i class="fas fa-calendar-alt"></i>
            <span>{{ pointsData.expiring_soon || 0 }} points expirent bientôt</span>
          </div>
          <div class="stat-item">
            <i class="fas fa-star"></i>
            <span>Niveau: {{ pointsData.level || 'Standard' }}</span>
          </div>
        </div>
      </div>
      
      <div v-if="pointsData.history && pointsData.history.length > 0" class="points-history">
        <h4>Historique des points</h4>
        <div class="history-list">
          <div v-for="(entry, index) in pointsData.history" :key="index" class="history-item">
            <div class="history-date">
              {{ formatDate(entry.created_at) }}
            </div>
            <div class="history-points" :class="{ 'positive': entry.points > 0, 'negative': entry.points < 0 }">
              {{ entry.points > 0 ? '+' : '' }}{{ entry.points }} points
            </div>
            <div class="history-reason">
              {{ entry.reason || 'Ajustement' }}
            </div>
            <div v-if="entry.expiration_date" class="history-expiration">
              Expire le {{ formatDate(entry.expiration_date) }}
            </div>
          </div>
        </div>
      </div>
      
      <div class="add-points-form" v-if="canAddPoints">
        <h4>Ajouter des points</h4>
        <div class="form-group">
          <label for="points">Points</label>
          <input type="number" id="points" v-model.number="newPoints.points" min="1" required />
        </div>
        <div class="form-group">
          <label for="reason">Raison</label>
          <input type="text" id="reason" v-model="newPoints.reason" placeholder="Ex: Achat, Bonus fidélité..." />
        </div>
        <div class="form-group">
          <label for="expiration">Date d'expiration (optionnel)</label>
          <input type="date" id="expiration" v-model="newPoints.expiration_date" :min="today" />
        </div>
        <button @click="addPoints" class="btn-add-points" :disabled="addingPoints">
          <i v-if="addingPoints" class="fas fa-spinner fa-spin"></i>
          <i v-else class="fas fa-plus"></i>
          Ajouter
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed } from 'vue';
import customerService from '@/services/customer.service';

export default {
  name: 'CustomerLoyaltyPoints',
  props: {
    customerId: {
      type: [Number, String],
      required: true
    },
    canAddPoints: {
      type: Boolean,
      default: true
    }
  },
  setup(props) {
    const pointsData = ref(null);
    const loading = ref(false);
    const error = ref(null);
    const addingPoints = ref(false);
    
    const newPoints = ref({
      points: 10,
      reason: '',
      expiration_date: null
    });
    
    const today = computed(() => {
      const now = new Date();
      return now.toISOString().split('T')[0];
    });
    
    // Charger les points de fidélité
    const refreshPoints = async () => {
      if (!props.customerId) {
        error.value = "ID client non fourni";
        return;
      }
      
      loading.value = true;
      error.value = null;
      
      try {
        const response = await customerService.getLoyaltyPoints(props.customerId);
        pointsData.value = response;
      } catch (err) {
        console.error('Erreur lors du chargement des points:', err);
        error.value = "Impossible de charger les points de fidélité";
      } finally {
        loading.value = false;
      }
    };
    
    // Ajouter des points de fidélité
    const addPoints = async () => {
      if (!newPoints.value.points || newPoints.value.points <= 0) {
        error.value = "Le nombre de points doit être positif";
        return;
      }
      
      addingPoints.value = true;
      error.value = null;
      
      try {
        await customerService.addLoyaltyPoints(props.customerId, newPoints.value);
        
        // Réinitialiser le formulaire
        newPoints.value = {
          points: 10,
          reason: '',
          expiration_date: null
        };
        
        // Rafraîchir les données
        await refreshPoints();
      } catch (err) {
        console.error('Erreur lors de l\'ajout de points:', err);
        error.value = "Impossible d'ajouter les points";
      } finally {
        addingPoints.value = false;
      }
    };
    
    // Formater une date
    const formatDate = (dateString) => {
      if (!dateString) return 'N/A';
      
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    };
    
    // Charger les données au montage
    onMounted(() => {
      refreshPoints();
    });
    
    return {
      pointsData,
      loading,
      error,
      newPoints,
      addingPoints,
      today,
      refreshPoints,
      addPoints,
      formatDate
    };
  }
};
</script>

<style scoped>
.loyalty-points-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-bottom: 20px;
}

.card-header {
  background-color: #f8f9fa;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e9ecef;
}

.card-header h3 {
  margin: 0;
  color: #212529;
  font-size: 1.1rem;
  display: flex;
  align-items: center;
}

.card-header h3 i {
  margin-right: 8px;
  color: #f59e0b;
}

.btn-refresh {
  background: none;
  border: none;
  color: #6c757d;
  cursor: pointer;
  font-size: 0.9rem;
  transition: color 0.3s;
}

.btn-refresh:hover {
  color: #0d6efd;
}

.loading-state, .error-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 30px 20px;
  text-align: center;
}

.spinner {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.error-state {
  color: #dc3545;
}

.error-state i {
  font-size: 2rem;
  margin-bottom: 10px;
}

.btn-retry {
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  padding: 6px 12px;
  border-radius: 4px;
  color: #212529;
  cursor: pointer;
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-retry:hover {
  background-color: #e9ecef;
}

.empty-state {
  color: #6c757d;
}

.empty-state i {
  font-size: 2rem;
  margin-bottom: 10px;
  color: #f59e0b;
  opacity: 0.5;
}

.points-container {
  padding: 16px;
}

.points-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
  background-color: #f8f9fa;
  padding: 15px;
  border-radius: 6px;
}

.points-total {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.points-value {
  font-size: 2rem;
  font-weight: bold;
  color: #f59e0b;
}

.points-label {
  font-size: 0.9rem;
  color: #6c757d;
}

.points-stats {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: #495057;
}

.stat-item i {
  color: #6c757d;
}

.points-history {
  margin-top: 20px;
}

.points-history h4 {
  font-size: 1rem;
  color: #212529;
  margin-bottom: 10px;
  border-bottom: 1px solid #e9ecef;
  padding-bottom: 5px;
}

.history-list {
  max-height: 300px;
  overflow-y: auto;
}

.history-item {
  padding: 10px 0;
  border-bottom: 1px solid #f1f1f1;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 16px;
}

.history-date {
  font-size: 0.85rem;
  color: #6c757d;
}

.history-points {
  font-weight: bold;
  text-align: right;
}

.history-points.positive {
  color: #28a745;
}

.history-points.negative {
  color: #dc3545;
}

.history-reason {
  color: #495057;
  grid-column: 1 / -1;
}

.history-expiration {
  font-size: 0.85rem;
  color: #dc3545;
  grid-column: 1 / -1;
}

.add-points-form {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px dashed #dee2e6;
}

.add-points-form h4 {
  font-size: 1rem;
  color: #212529;
  margin-bottom: 15px;
}

.form-group {
  margin-bottom: 12px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-size: 0.85rem;
  color: #495057;
}

.form-group input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 0.9rem;
}

.form-group input:focus {
  border-color: #80bdff;
  outline: none;
  box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
}

.btn-add-points {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
}

.btn-add-points:hover {
  background-color: #218838;
}

.btn-add-points:disabled {
  background-color: #6c757d;
  cursor: not-allowed;
}

/* Responsive design */
@media (max-width: 768px) {
  .points-summary {
    flex-direction: column;
    gap: 10px;
  }
  
  .points-total {
    flex-direction: row;
    justify-content: center;
    gap: 10px;
  }
  
  .history-item {
    grid-template-columns: 1fr;
    gap: 4px;
  }
  
  .history-points {
    text-align: left;
  }
}
</style> 