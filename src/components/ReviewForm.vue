<template>
  <div class="review-form-container">
    <h3 class="form-title">{{ editMode ? 'Modifier l\'avis' : 'Ajouter un avis' }}</h3>
    
    <div v-if="error" class="error-container">
      <p v-for="(errorMsg, index) in errorMessages" :key="index" class="error-message">
        {{ errorMsg }}
      </p>
    </div>
    
    <form @submit.prevent="submitReview" class="review-form">
      <div class="form-group">
        <label class="form-label">Votre note</label>
        <div class="rating-input">
          <button 
            v-for="star in 5" 
            :key="star" 
            type="button"
            @click="form.rating = star"
            class="star-button"
            :class="{ active: star <= form.rating }"
          >
            <span class="star-icon">★</span>
          </button>
        </div>
        <div class="rating-text">{{ form.rating }}/5</div>
        <span v-if="validationErrors.rating" class="validation-error">{{ validationErrors.rating }}</span>
      </div>
      
      <div class="form-group">
        <label class="form-label">Titre (optionnel)</label>
        <input 
          v-model="form.title" 
          type="text" 
          class="form-input"
          :class="{ 'has-error': validationErrors.title }"
          placeholder="Donnez un titre à votre avis"
        >
        <span v-if="validationErrors.title" class="validation-error">{{ validationErrors.title }}</span>
      </div>
      
      <div class="form-group">
        <label class="form-label">Votre commentaire</label>
        <textarea 
          v-model="form.comment" 
          class="form-textarea"
          :class="{ 'has-error': validationErrors.comment }"
          rows="4"
          placeholder="Partagez votre expérience..." 
          required
        ></textarea>
        <span v-if="validationErrors.comment" class="validation-error">{{ validationErrors.comment }}</span>
      </div>
      
      <div class="form-group">
        <label class="form-label">Votre nom</label>
        <input 
          v-model="form.customer_name" 
          type="text" 
          class="form-input"
          :class="{ 'has-error': validationErrors.customer_name }"
          placeholder="Votre nom"
          required
        >
        <span v-if="validationErrors.customer_name" class="validation-error">{{ validationErrors.customer_name }}</span>
      </div>
      
      <div class="form-group">
        <label class="form-label">Votre email</label>
        <input 
          v-model="form.customer_email" 
          type="email" 
          class="form-input"
          :class="{ 'has-error': validationErrors.customer_email }"
          placeholder="Votre adresse email"
          required
        >
        <span v-if="validationErrors.customer_email" class="validation-error">{{ validationErrors.customer_email }}</span>
      </div>
      
      <div class="form-actions">
        <button 
          type="button" 
          @click="$emit('cancel')" 
          class="cancel-button"
        >
          Annuler
        </button>
        <button 
          type="submit" 
          class="submit-button"
          :disabled="loading"
        >
          <span v-if="loading" class="loading-icon"></span>
          {{ editMode ? 'Mettre à jour' : 'Envoyer' }}
        </button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, defineProps, defineEmits } from 'vue';
import { useToast } from 'vue-toastification';
import reviewService from '@/services/review.service';
import customerService from '@/services/customer.service';

const toast = useToast();

const props = defineProps({
  restaurantId: {
    type: [Number, String],
    required: true
  },
  review: {
    type: Object,
    default: null
  }
});

const emit = defineEmits(['submitted', 'cancel']);

const form = ref({
  rating: props.review?.rating || 0,
  title: props.review?.title || '',
  comment: props.review?.comment || '',
  customer_name: props.review?.customer_name || '',
  customer_email: props.review?.customer_email || '',
  restaurant_id: props.restaurantId
});

const loading = ref(false);
const error = ref('');
const validationErrors = ref({});

const editMode = computed(() => !!props.review);

const errorMessages = computed(() => {
  if (!error.value) return [];
  return error.value.split('\n');
});

const validateForm = () => {
  validationErrors.value = {};
  let isValid = true;

  if (form.value.rating === 0) {
    validationErrors.value.rating = 'Veuillez attribuer une note';
    isValid = false;
  }

  if (!form.value.comment.trim()) {
    validationErrors.value.comment = 'Veuillez saisir un commentaire';
    isValid = false;
  }

  if (!form.value.customer_name.trim()) {
    validationErrors.value.customer_name = 'Veuillez saisir votre nom';
    isValid = false;
  }

  if (!form.value.customer_email.trim()) {
    validationErrors.value.customer_email = 'Veuillez saisir votre email';
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.customer_email)) {
    validationErrors.value.customer_email = 'Veuillez saisir une adresse email valide';
    isValid = false;
  }

  return isValid;
};

const submitReview = async () => {
  if (!validateForm()) {
    return;
  }
  
  loading.value = true;
  error.value = '';
  
  try {
    // Préparation des données de base pour l'avis
    const reviewData = {
      rating: form.value.rating,
      title: form.value.title.trim(),
      comment: form.value.comment.trim(),
      restaurant_id: props.restaurantId,
      customer_name: form.value.customer_name.trim(),
      customer_email: form.value.customer_email.trim()
    };
    
    console.log('📤 Données de l\'avis à soumettre:', reviewData);
    
    // Trouver ou créer le client basé sur l'email fourni
    let customerId = null;
    try {
      // Essayer de trouver le client existant par email
      const customerResponse = await customerService.getByEmail(form.value.customer_email);
      console.log('🔍 Résultat de la recherche du client:', customerResponse);
      
      if (customerResponse && customerResponse.data && customerResponse.data.id) {
        customerId = customerResponse.data.id;
        console.log('✅ Client existant trouvé:', customerId);
      } else if (Array.isArray(customerResponse) && customerResponse.length > 0) {
        customerId = customerResponse[0].id;
        console.log('✅ Client existant trouvé par recherche:', customerId);
      } else {
        // Créer un nouveau client si non trouvé
        const newCustomerData = {
          name: form.value.customer_name.trim(),
          email: form.value.customer_email.trim(),
          restaurant_id: props.restaurantId
        };
        
        console.log('📤 Création d\'un nouveau client:', newCustomerData);
        const createResponse = await customerService.create(newCustomerData);
        console.log('✅ Réponse de création du client:', createResponse);
        
        if (createResponse && createResponse.data && createResponse.data.id) {
          customerId = createResponse.data.id;
        } else if (createResponse && createResponse.id) {
          customerId = createResponse.id;
        } else {
          throw new Error('Impossible de créer un nouveau client');
        }
        console.log('✅ Nouveau client créé:', customerId);
      }
    } catch (customerError) {
      console.error('❌ Erreur lors de la récupération/création du client:', customerError);
      error.value = 'Une erreur est survenue lors de la gestion du client. Veuillez réessayer.';
      toast.error('Erreur lors de la gestion du client');
      return;
    }
    
    // Ajouter l'ID client aux données de l'avis
    reviewData.customer_id = customerId;
    
    console.log('📤 Données finales de l\'avis:', reviewData);
    
    let response;
    if (editMode.value) {
      response = await reviewService.update(props.review.id, reviewData);
      toast.success('Avis mis à jour avec succès');
    } else {
      response = await reviewService.create(reviewData);
      toast.success('Avis soumis avec succès');
    }
    
    console.log('✅ Réponse du serveur:', response);
    emit('submitted', response.data || response);
    
    // Réinitialiser le formulaire si pas en mode édition
    if (!editMode.value) {
      form.value = {
        rating: 0,
        title: '',
        comment: '',
        customer_name: '',
        customer_email: '',
        restaurant_id: props.restaurantId
      };
      validationErrors.value = {};
    }
  } catch (err) {
    console.error('❌ Erreur lors de la soumission de l\'avis:', err);
    
    if (err.response) {
      console.error('📡 Détails de l\'erreur:', {
        status: err.response.status,
        statusText: err.response.statusText,
        data: err.response.data,
        url: err.config.url,
        method: err.config.method
      });
      
      if (err.response.status === 422) {
        if (err.response.data.errors) {
          validationErrors.value = err.response.data.errors;
        } else {
          error.value = 'Veuillez vérifier les informations saisies.';
        }
      } else {
        error.value = err.response.data.message || 'Une erreur est survenue lors de la soumission.';
      }
    } else {
      error.value = 'Impossible de communiquer avec le serveur. Veuillez réessayer plus tard.';
    }
    
    toast.error('Erreur lors de la soumission de l\'avis');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  // Si le formulaire est en mode édition, mettre à jour le formulaire avec les données de l'avis
  if (props.review) {
    form.value = {
      rating: props.review.rating,
      title: props.review.title || '',
      comment: props.review.comment,
      customer_name: props.review.customer_name || '',
      customer_email: props.review.customer_email || '',
      restaurant_id: props.restaurantId
    };
  }
});
</script>

<style scoped>
.review-form-container {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.05);
  max-width: 600px;
  margin: 0 auto;
}

.form-title {
  color: #2c3e50;
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 20px;
  border-bottom: 2px solid #e67e22;
  padding-bottom: 8px;
  display: inline-block;
}

.error-container {
  background-color: #fff5f5;
  border-left: 4px solid #e53e3e;
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 20px;
}

.error-message {
  color: #e53e3e;
  margin: 4px 0;
  font-size: 0.9rem;
}

.review-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-weight: 500;
  color: #334155;
  font-size: 0.95rem;
}

.rating-input {
  display: flex;
  gap: 8px;
}

.star-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  font-size: 1.8rem;
  color: #d1d5db;
  transition: all 0.2s;
  line-height: 1;
}

.star-button:hover {
  transform: scale(1.1);
}

.star-button.active {
  color: #f59e0b;
}

.rating-text {
  margin-top: 5px;
  font-size: 0.9rem;
  color: #64748b;
}

.form-input, .form-textarea {
  padding: 10px 12px;
  border: 1px solid #cbd5e0;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #e67e22;
  box-shadow: 0 0 0 3px rgba(230, 126, 34, 0.1);
}

.form-textarea {
  resize: vertical;
  min-height: 100px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 10px;
}

.cancel-button, .submit-button {
  padding: 10px 16px;
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-button {
  background-color: white;
  border: 1px solid #cbd5e0;
  color: #475569;
}

.cancel-button:hover {
  background-color: #f1f5f9;
}

.submit-button {
  background-color: #e67e22;
  border: 1px solid #e67e22;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-button:hover:not(:disabled) {
  background-color: #d35400;
  border-color: #d35400;
}

.submit-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.loading-icon {
  display: inline-block;
  width: 18px;
  height: 18px;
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
  .review-form-container {
    padding: 15px;
  }
  
  .form-title {
    font-size: 1.3rem;
  }
  
  .star-button {
    font-size: 1.5rem;
  }
}

.validation-error {
  color: #e53e3e;
  font-size: 0.85rem;
  margin-top: 4px;
  display: block;
}

.form-input.has-error,
.form-textarea.has-error {
  border-color: #e53e3e;
  background-color: #fff5f5;
}

.form-input.has-error:focus,
.form-textarea.has-error:focus {
  box-shadow: 0 0 0 3px rgba(229, 62, 62, 0.1);
}
</style> 