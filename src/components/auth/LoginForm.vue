<template>
  <div class="login-form">
    <div v-if="loading" class="loading-overlay">
      <div class="spinner"></div>
      <p>Connexion en cours...</p>
    </div>

    <h2 class="form-title">Connexion</h2>

    <form @submit.prevent="submitForm" class="auth-form">
      <div class="form-group">
        <label for="email">Email <span class="required">*</span></label>
        <div class="input-with-icon">
          <i class="fas fa-envelope input-icon"></i>
          <input 
            id="email" 
            v-model="form.email" 
            type="email" 
            class="form-control" 
            required
            placeholder="Votre adresse email"
            :class="{ 'has-error': errors.email }"
          />
        </div>
        <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
      </div>

      <div class="form-group">
        <label for="password">Mot de passe <span class="required">*</span></label>
        <div class="input-with-icon">
          <i class="fas fa-lock input-icon"></i>
          <input 
            id="password" 
            v-model="form.password" 
            :type="showPassword ? 'text' : 'password'" 
            class="form-control" 
            required
            placeholder="Votre mot de passe"
            :class="{ 'has-error': errors.password }"
          />
          <i 
            class="fas eye-icon" 
            :class="showPassword ? 'fa-eye-slash' : 'fa-eye'" 
            @click="togglePassword"
          ></i>
        </div>
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>

      <div class="form-options">
        <label class="checkbox-container">
          <input type="checkbox" v-model="form.remember" />
          <span class="checkmark"></span>
          Se souvenir de moi
        </label>
        <router-link to="/forgot-password" class="forgot-password">Mot de passe oublié?</router-link>
      </div>

      <div class="form-actions">
        <button 
          type="submit" 
          class="btn-submit" 
          :disabled="loading"
        >
          <i class="fas fa-sign-in-alt"></i> Se connecter
        </button>
      </div>

      <div v-if="errorMessage" class="alert alert-danger">
        {{ errorMessage }}
      </div>

      <div class="form-footer">
        <p>Vous n'avez pas de compte? <router-link to="/register">Créer un compte</router-link></p>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/auth.store';

// State
const authStore = useAuthStore();
const router = useRouter();
const loading = ref(false);
const showPassword = ref(false);
const errorMessage = ref('');

const form = reactive({
  email: '',
  password: '',
  remember: false
});

const errors = reactive({
  email: '',
  password: ''
});

// Méthodes
const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

const validateForm = () => {
  let isValid = true;
  errors.email = '';
  errors.password = '';
  
  if (!form.email) {
    errors.email = 'L\'email est requis';
    isValid = false;
  } else if (!/\S+@\S+\.\S+/.test(form.email)) {
    errors.email = 'Veuillez entrer une adresse email valide';
    isValid = false;
  }
  
  if (!form.password) {
    errors.password = 'Le mot de passe est requis';
    isValid = false;
  } else if (form.password.length < 6) {
    errors.password = 'Le mot de passe doit contenir au moins 6 caractères';
    isValid = false;
  }
  
  return isValid;
};

const submitForm = async () => {
  if (!validateForm()) return;
  
  loading.value = true;
  errorMessage.value = '';
  
  try {
    const result = await authStore.login({
      email: form.email,
      password: form.password,
      remember: form.remember
    });
    
    if (result.success) {
      // Rediriger vers la page d'accueil ou la page précédente
      const redirectPath = sessionStorage.getItem('redirectPath') || '/';
      sessionStorage.removeItem('redirectPath');
      router.push(redirectPath);
    } else {
      errorMessage.value = result.message || 'Erreur lors de la connexion';
    }
  } catch (error) {
    console.error('Erreur de connexion:', error);
    errorMessage.value = 'Une erreur est survenue lors de la connexion. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-form {
  max-width: 450px;
  margin: 0 auto;
  padding: 30px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
  position: relative;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.8);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 100;
  border-radius: 8px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #1976d2;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.form-title {
  text-align: center;
  color: #333;
  margin-bottom: 25px;
  font-size: 1.8rem;
}

.form-group {
  margin-bottom: 20px;
}

label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #333;
}

.required {
  color: #f44336;
}

.input-with-icon {
  position: relative;
}

.input-icon {
  position: absolute;
  left: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
}

.eye-icon {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  color: #666;
  cursor: pointer;
}

.form-control {
  width: 100%;
  padding: 12px 12px 12px 40px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
  transition: border-color 0.2s;
}

.form-control:focus {
  border-color: #1976d2;
  outline: none;
  box-shadow: 0 0 0 2px rgba(25, 118, 210, 0.2);
}

.has-error {
  border-color: #f44336;
}

.error-message {
  color: #f44336;
  font-size: 0.9rem;
  margin-top: 5px;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.checkbox-container {
  display: flex;
  align-items: center;
  user-select: none;
}

.checkbox-container input {
  margin-right: 8px;
}

.forgot-password {
  color: #1976d2;
  text-decoration: none;
  font-size: 0.9rem;
}

.forgot-password:hover {
  text-decoration: underline;
}

.form-actions {
  margin-bottom: 20px;
}

.btn-submit {
  width: 100%;
  padding: 12px;
  background-color: #1976d2;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
  transition: background-color 0.2s;
}

.btn-submit:hover {
  background-color: #1565c0;
}

.btn-submit:disabled {
  background-color: #90caf9;
  cursor: not-allowed;
}

.alert {
  padding: 12px;
  border-radius: 4px;
  margin-bottom: 20px;
  font-size: 0.9rem;
}

.alert-danger {
  background-color: #ffebee;
  border: 1px solid #ffcdd2;
  color: #b71c1c;
}

.form-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 0.9rem;
  color: #666;
}

.form-footer a {
  color: #1976d2;
  text-decoration: none;
}

.form-footer a:hover {
  text-decoration: underline;
}
</style> 