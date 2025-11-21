<template>
  <div class="reservation-form-container">
    <h3 class="form-title">{{ editMode ? 'Modifier la réservation' : 'Nouvelle réservation' }}</h3>
    
    <div v-if="Object.keys(errors).length > 0" class="error-container">
      <div v-for="(errorArray, field) in errors" :key="field" class="error-field">
        <p v-for="(message, index) in errorArray" :key="index" class="error-message">
          <span class="field-name">{{ formatFieldName(field) }}:</span> {{ message }}
        </p>
      </div>
    </div>
    
    <form @submit.prevent="submitReservation" class="reservation-form">
      <div class="form-grid">
        <!-- Informations du restaurant -->
        <div class="form-section">
          <h4 class="section-title">Détails de la réservation</h4>
          
          <div class="form-group">
            <label for="restaurant">Restaurant <span class="required">*</span></label>
            <select 
              id="restaurant" 
              v-model="form.restaurant_id" 
              class="form-control"
              :class="{ 'is-invalid': errors.restaurant_id }"
              @change="onRestaurantChange"
            >
              <option value="">Sélectionnez un restaurant</option>
              <option v-for="restaurant in restaurants" :key="restaurant.id" :value="restaurant.id">
                {{ restaurant.name }}
              </option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="table">Table <span class="required">*</span></label>
            <select 
              id="table" 
              v-model="form.table_id" 
              class="form-control"
              :class="{ 'is-invalid': errors.table_id }"
              :disabled="!form.restaurant_id"
            >
              <option value="">Sélectionnez une table</option>
              <option v-for="table in filteredTables" :key="table.id" :value="table.id">
                Table {{ table.number }} ({{ table.capacity }} personnes)
              </option>
            </select>
          </div>
          
          <div class="form-group date-time-group">
            <div class="date-field">
              <label for="reservation-date">Date <span class="required">*</span></label>
              <input 
                type="date" 
                id="reservation-date" 
                v-model="form.reservation_date" 
                class="form-control"
                :class="{ 'is-invalid': errors.reservation_date }"
                :min="minDate"
              />
            </div>
            <div class="time-field">
              <label for="reservation-time">Heure <span class="required">*</span></label>
              <input 
                type="time" 
                id="reservation-time" 
                v-model="form.reservation_time" 
                class="form-control"
                :class="{ 'is-invalid': errors.reservation_time }"
              />
            </div>
          </div>
          
          <div class="form-group">
            <label for="guest-count">Nombre de personnes <span class="required">*</span></label>
            <input 
              type="number" 
              id="guest-count" 
              v-model.number="form.guest_count" 
              min="1" 
              class="form-control"
              :class="{ 'is-invalid': errors.guest_count }"
            />
          </div>
          
          <div class="form-group">
            <label for="duration">Durée (heures)</label>
            <select id="duration" v-model.number="form.duration" class="form-control">
              <option value="1">1 heure</option>
              <option value="1.5">1 heure 30</option>
              <option value="2">2 heures</option>
              <option value="2.5">2 heures 30</option>
              <option value="3">3 heures</option>
              <option value="4">4 heures</option>
            </select>
          </div>
        </div>
        
        <!-- Informations du client -->
        <div class="form-section">
          <h4 class="section-title">Informations du client</h4>
          
          <div class="form-group">
            <label for="client-name">Nom du client <span class="required">*</span></label>
            <input 
              type="text" 
              id="client-name" 
              v-model="form.client_name" 
              class="form-control"
              :class="{ 'is-invalid': errors.client_name }"
              placeholder="Nom complet"
            />
          </div>
          
          <div class="form-group">
            <label for="client-email">Email du client <span class="required">*</span></label>
            <input 
              type="email" 
              id="client-email" 
              v-model="form.client_email" 
              class="form-control"
              :class="{ 'is-invalid': errors.client_email }"
              placeholder="exemple@email.com"
            />
          </div>
          
          <div class="form-group">
            <label for="client-phone">Téléphone du client</label>
            <input 
              type="tel" 
              id="client-phone" 
              v-model="form.client_phone" 
              class="form-control"
              :class="{ 'is-invalid': errors.client_phone }"
              placeholder="+33 6 12 34 56 78"
            />
          </div>
          
          <div class="form-group">
            <label for="status">Statut</label>
            <select id="status" v-model="form.status" class="form-control">
              <option value="pending">En attente</option>
              <option value="confirmed">Confirmée</option>
              <option value="canceled">Annulée</option>
              <option value="completed">Terminée</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="notes">Notes</label>
            <textarea 
              id="notes" 
              v-model="form.notes" 
              class="form-control" 
              rows="3"
              placeholder="Informations supplémentaires, allergies, demandes spéciales..."
            ></textarea>
          </div>
        </div>
      </div>
      
      <div class="form-footer">
        <button type="button" @click="$emit('cancel')" class="btn-cancel">
          <i class="fas fa-times"></i> Annuler
        </button>
        <button type="submit" class="btn-submit" :disabled="loading">
          <div v-if="loading" class="spinner"></div>
          <span v-if="!loading">
            <i :class="editMode ? 'fas fa-save' : 'fas fa-plus'"></i>
            {{ editMode ? 'Mettre à jour' : 'Créer la réservation' }}
          </span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, defineProps, defineEmits } from 'vue';
import { useToast } from 'vue-toastification';
import reservationService from '@/services/reservation.service';

const toast = useToast();

const props = defineProps({
  reservation: {
    type: Object,
    default: null
  },
  restaurants: {
    type: Array,
    default: () => [
      { id: 1, name: 'Restaurant Principal' },
      { id: 2, name: 'Succursale Centre-Ville' },
      { id: 3, name: 'Succursale Banlieue' }
    ]
  },
  tables: {
    type: Array,
    default: () => [
      { id: 1, restaurant_id: 1, number: '1', capacity: 2 },
      { id: 2, restaurant_id: 1, number: '2', capacity: 4 },
      { id: 3, restaurant_id: 1, number: '3', capacity: 6 },
      { id: 4, restaurant_id: 2, number: '1', capacity: 2 },
      { id: 5, restaurant_id: 2, number: '2', capacity: 4 },
      { id: 6, restaurant_id: 3, number: '1', capacity: 2 }
    ]
  }
});

const emit = defineEmits(['submitted', 'cancel']);

// État
const loading = ref(false);
const errors = ref({});

// Initialisation du formulaire
const form = ref({
  restaurant_id: 1,
  table_id: '',
  reservation_date: new Date().toISOString().split('T')[0],
  reservation_time: '19:00',
  guest_count: 2,
  duration: 2,
  status: 'pending',
  client_name: '',
  client_email: '',
  client_phone: '',
  notes: ''
});

// Calcul des propriétés
const editMode = computed(() => !!props.reservation);
const minDate = computed(() => new Date().toISOString().split('T')[0]);

const filteredTables = computed(() => {
  if (!form.value.restaurant_id) return [];
  return props.tables.filter(table => table.restaurant_id === parseInt(form.value.restaurant_id));
});

// Formater les noms des champs pour l'affichage des erreurs
const formatFieldName = (field) => {
  const fieldMap = {
    'restaurant_id': 'Restaurant',
    'table_id': 'Table',
    'reservation_date': 'Date de réservation',
    'reservation_time': 'Heure de réservation',
    'guest_count': 'Nombre de personnes',
    'customer_id': 'Client',
    'client_name': 'Nom du client',
    'client_email': 'Email du client',
    'client_phone': 'Téléphone du client'
  };
  
  return fieldMap[field] || field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
};

// Réagir au changement de restaurant pour mettre à jour les tables disponibles
const onRestaurantChange = () => {
  form.value.table_id = '';
};

// Soumettre le formulaire
const submitReservation = async () => {
  errors.value = {};
  
  const requiredFields = [
    'restaurant_id', 'table_id', 'reservation_date', 
    'reservation_time', 'guest_count', 'client_name', 'client_email'
  ];
  
  let hasErrors = false;
  requiredFields.forEach(field => {
    if (!form.value[field]) {
      errors.value[field] = [`Le champ ${formatFieldName(field).toLowerCase()} est requis.`];
      hasErrors = true;
    }
  });
  
  if (hasErrors) {
    toast.error('Veuillez remplir tous les champs obligatoires');
    return;
  }
  
  loading.value = true;
  
  try {
    const reservationData = {
      restaurant_id: parseInt(form.value.restaurant_id),
      table_id: parseInt(form.value.table_id),
      date: form.value.reservation_date,
      time: form.value.reservation_time,
      party_size: parseInt(form.value.guest_count),
      status: form.value.status || 'pending',
      notes: form.value.notes || '',
      duration: parseFloat(form.value.duration) || 2
    };
    
    const customerData = {
      name: form.value.client_name,
      email: form.value.client_email,
      phone: form.value.client_phone || ''
    };
    
    console.log('Données de réservation à envoyer:', reservationData);
    console.log('Données client à envoyer:', customerData);
    
    let result;
    if (editMode.value) {
      result = await reservationService.update(props.reservation.id, reservationData, customerData);
    } else {
      result = await reservationService.create(reservationData, customerData);
    }
    
    emit('submitted', result);
    
    if (!editMode.value) {
      resetForm();
    }
  } catch (error) {
    console.error('Erreur lors de la soumission:', error);
    if (error.response?.status === 422) {
      errors.value = error.response.data.errors || {};
      toast.error('Erreur de validation. Veuillez vérifier les champs.');
    } else {
      toast.error('Une erreur est survenue lors de l\'enregistrement de la réservation');
    }
  } finally {
    loading.value = false;
  }
};

// Réinitialiser le formulaire
const resetForm = () => {
  form.value = {
    restaurant_id: 1,
    table_id: '',
    reservation_date: new Date().toISOString().split('T')[0],
    reservation_time: '19:00',
    guest_count: 2,
    duration: 2,
    status: 'pending',
    client_name: '',
    client_email: '',
    client_phone: '',
    notes: ''
  };
};

// Observer les changements pour le nombre de convives et la capacité de la table
watch(
  () => [form.value.guest_count, form.value.table_id], 
  ([newGuestCount, newTableId]) => {
    if (newGuestCount && newTableId) {
      const selectedTable = props.tables.find(t => t.id === parseInt(newTableId));
      if (selectedTable && newGuestCount > selectedTable.capacity) {
        toast.warning(`Cette table peut accueillir au maximum ${selectedTable.capacity} personnes`);
      }
    }
  }
);

// Initialiser avec les données d'édition si disponibles
onMounted(() => {
  if (props.reservation) {
    form.value = {
      restaurant_id: props.reservation.restaurant_id || 1,
      table_id: props.reservation.table_id || '',
      reservation_date: props.reservation.reservation_date || props.reservation.date || new Date().toISOString().split('T')[0],
      reservation_time: props.reservation.reservation_time || props.reservation.time || '19:00',
      guest_count: props.reservation.guest_count || props.reservation.party_size || 2,
      duration: props.reservation.duration || 2,
      status: props.reservation.status || 'pending',
      client_name: props.reservation.client_name || '',
      client_email: props.reservation.client_email || '',
      client_phone: props.reservation.client_phone || '',
      notes: props.reservation.notes || ''
    };
  }
});
</script>

<style scoped>
.reservation-form-container {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  padding: 25px;
  max-width: 900px;
  margin: 0 auto;
}

.form-title {
  color: #1976D2;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 20px;
  border-bottom: 2px solid #1976D2;
  padding-bottom: 10px;
  display: inline-block;
}

.error-container {
  background-color: #fdeded;
  border-left: 4px solid #ef5350;
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.error-field {
  margin-bottom: 4px;
}

.error-message {
  color: #d32f2f;
  margin: 4px 0;
  font-size: 0.9rem;
}

.field-name {
  font-weight: 600;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-bottom: 20px;
}

.form-section {
  padding: 15px;
  background-color: #f8f9fa;
  border-radius: 8px;
  border: 1px solid #e9ecef;
}

.section-title {
  font-size: 1.1rem;
  color: #455a64;
  margin-bottom: 15px;
  font-weight: 500;
  border-bottom: 1px solid #e0e0e0;
  padding-bottom: 8px;
}

.form-group {
  margin-bottom: 15px;
}

.date-time-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
  color: #455a64;
  font-size: 0.95rem;
}

.required {
  color: #f44336;
}

.form-control {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ced4da;
  border-radius: 4px;
  font-size: 1rem;
  transition: border-color 0.2s ease;
}

.form-control:focus {
  border-color: #1976D2;
  outline: none;
  box-shadow: 0 0 0 3px rgba(25, 118, 210, 0.1);
}

.form-control.is-invalid {
  border-color: #f44336;
  background-color: #fff8f8;
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  border-top: 1px solid #e0e0e0;
  padding-top: 20px;
}

.btn-cancel, .btn-submit {
  padding: 10px 16px;
  border-radius: 4px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s ease;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #555;
  border: 1px solid #ddd;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-submit {
  background-color: #1976D2;
  color: white;
  border: none;
}

.btn-submit:hover {
  background-color: #1565C0;
}

.btn-submit:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: white;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .date-time-group {
    grid-template-columns: 1fr;
  }
}
</style> 