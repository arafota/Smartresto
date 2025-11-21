<template>
  <div class="auth-container">
    <!-- Background Elements -->
    <div class="auth-background">
      <div class="circle circle-1"></div>
      <div class="circle circle-2"></div>
      <div class="circle circle-3"></div>
      <div class="pattern-overlay"></div>
    </div>

    <!-- Card Wrapper -->
    <div class="auth-card-wrapper">
      <div class="auth-card" :class="{ 'is-registering': isRegistering }">
        <!-- Branding Section -->
        <div class="brand">
          <div class="logo-container">
            <div class="logo-circle">
              <span>SR</span>
            </div>
          </div>
          <h1>SmartResto</h1>
          <p class="tagline">{{ isRegistering ? 'Créez votre compte restaurant intelligent' : 'Bienvenue sur votre espace restauration' }}</p>
        </div>

        <!-- Tabs for Switching Mode -->
        <div class="auth-tabs">
          <button 
            :class="{ active: !isRegistering }"
            @click="switchMode(false)"
          >
            <font-awesome-icon icon="sign-in-alt" />
            <span>Connexion</span>
            <div class="tab-highlight"></div>
          </button>
          <button 
            :class="{ active: isRegistering }"
            @click="switchMode(true)"
          >
            <font-awesome-icon icon="user-plus" />
            <span>Inscription</span>
            <div class="tab-highlight"></div>
          </button>
        </div>

        <!-- Form Section -->
        <form @submit.prevent="isRegistering ? handleRegister() : handleLogin()" class="auth-form">
          <transition-group name="slide-fade">
            <!-- Name Input for Registration -->
            <div class="form-group" v-if="isRegistering" key="name">
              <label for="name">
                <font-awesome-icon icon="user" />
                <span>Nom complet</span>
              </label>
              <div class="input-container">
                <input 
                  id="name"
                  type="text" 
                  v-model="formData.name"
                  placeholder="Entrez votre nom et prénom"
                  required
                  autocomplete="name"
                  class="form-input"
                  @keydown="handleEnterKey($event, 'email')"
                />
                <div class="input-icon">
                  <font-awesome-icon icon="user" />
                </div>
                <div class="input-focus"></div>
              </div>
              <small class="input-help">Ce nom sera utilisé pour personnaliser votre expérience</small>
            </div>

            <!-- Email Input -->
            <div class="form-group" key="email">
              <label for="email">
                <font-awesome-icon icon="envelope" />
                <span>Email</span>
              </label>
              <div class="input-container">
                <input 
                  id="email"
                  type="email" 
                  v-model="formData.email"
                  placeholder="Entrez votre adresse email"
                  required
                  autocomplete="email"
                  class="form-input"
                  @keydown="handleEnterKey($event, 'password')"
                />
                <div class="input-icon">
                  <font-awesome-icon icon="envelope" />
                </div>
                <div class="input-focus"></div>
              </div>
              <small class="input-help">Nous utiliserons cette adresse pour vous contacter</small>
            </div>

            <!-- Password Input with Toggle Visibility -->
            <div class="form-group" key="password">
              <label for="password">
                <font-awesome-icon icon="lock" />
                <span>Mot de passe</span>
              </label>
              <div class="input-container password-input">
                <input 
                  id="password"
                  :type="showPassword ? 'text' : 'password'" 
                  v-model="formData.password"
                  placeholder="Votre mot de passe sécurisé"
                  required
                  autocomplete="current-password"
                  class="form-input"
                  @keydown="handleEnterKey($event, 'confirm-password')"
                />
                <div class="input-icon">
                  <font-awesome-icon icon="lock" />
                </div>
                <button 
                  type="button"
                  class="toggle-password"
                  @click="showPassword = !showPassword"
                  aria-label="Afficher/masquer le mot de passe"
                >
                  <font-awesome-icon :icon="showPassword ? 'eye-slash' : 'eye'" />
                </button>
                <div class="input-focus"></div>
              </div>
              <small class="input-help">Minimum 8 caractères avec lettres et chiffres</small>
            </div>

            <!-- Confirm Password for Registration -->
            <div class="form-group" v-if="isRegistering" key="confirm-password">
              <label for="confirm-password">
                <font-awesome-icon icon="lock" />
                <span>Confirmer le mot de passe</span>
              </label>
              <div class="input-container password-input">
                <input 
                  id="confirm-password"
                  :type="showPassword ? 'text' : 'password'" 
                  v-model="formData.confirmPassword"
                  placeholder="Confirmez votre mot de passe"
                  required
                  autocomplete="new-password"
                  class="form-input"
                  @keydown.enter="handleRegister"
                />
                <div class="input-icon">
                  <font-awesome-icon icon="lock" />
                </div>
                <div class="input-focus"></div>
              </div>
              <small class="input-help">Assurez-vous que les deux mots de passe sont identiques</small>
            </div>
          </transition-group>

          <!-- Affichage des erreurs -->
          <div v-if="error" class="error-message">
            <font-awesome-icon icon="exclamation-circle" />
            <span>{{ error }}</span>
          </div>

          <!-- Login Options -->
          <div class="form-options" v-if="!isRegistering">
            <label class="remember-me">
              <div class="checkbox-wrapper">
                <input type="checkbox" v-model="loginForm.rememberMe" />
                <div class="checkbox-custom">
                  <font-awesome-icon icon="check" class="check-icon" />
                </div>
              </div>
              <span>Se souvenir de moi</span>
            </label>
            <a href="#" class="forgot-password" @click.prevent="showForgotPassword = true">Mot de passe oublié ?</a>
          </div>

          <!-- Submit Button -->
          <button type="submit" class="submit-btn" :disabled="loading">
            <div class="btn-content">
              <span v-if="!loading" class="btn-text">
                {{ isRegistering ? "S'inscrire" : 'Se connecter' }}
                <font-awesome-icon :icon="isRegistering ? 'user-plus' : 'sign-in-alt'" class="btn-icon" />
              </span>
              <div v-else class="loader">
                <font-awesome-icon icon="circle-notch" spin />
              </div>
            </div>
          </button>
        </form>

        <!-- Social Authentication -->
        <div class="auth-separator">
          <span>ou continuez avec</span>
        </div>

        <div class="social-auth">
          <button class="social-btn google-btn">
            <div class="btn-content">
              <font-awesome-icon :icon="['fab', 'google']" />
              <span>Google</span>
            </div>
          </button>
          <button class="social-btn facebook-btn">
            <div class="btn-content">
              <font-awesome-icon :icon="['fab', 'facebook']" />
              <span>Facebook</span>
            </div>
          </button>
        </div>

        <!-- Footer Section -->
        <p class="auth-footer">
          {{ isRegistering ? 'Déjà inscrit ?' : 'Pas encore de compte ?' }}
          <a href="#" @click.prevent="switchMode(!isRegistering)">
            {{ isRegistering ? 'Se connecter' : "S'inscrire" }}
          </a>
        </p>
      </div>
    </div>

    <!-- Modal Mot de passe oublié -->
    <div class="forgot-password-modal" v-if="showForgotPassword">
      <div class="modal-overlay" @click="showForgotPassword = false"></div>
      <div class="modal-content">
        <button class="modal-close" @click="showForgotPassword = false">
          <font-awesome-icon icon="times" />
        </button>
        <h3>Récupération de mot de passe</h3>
        
        <div v-if="!forgotPasswordSuccess">
          <p>Entrez votre adresse email ci-dessous et nous vous enverrons un lien pour réinitialiser votre mot de passe.</p>
          
          <div class="form-group">
            <label for="recovery-email">
              <font-awesome-icon icon="envelope" />
              <span>Email</span>
            </label>
            <div class="input-container">
              <input 
                id="recovery-email"
                type="email" 
                v-model="formData.email"
                placeholder="Entrez votre adresse email"
                required
                class="form-input"
              />
              <div class="input-icon">
                <font-awesome-icon icon="envelope" />
              </div>
            </div>
          </div>
          
          <div v-if="error" class="error-message">
            <font-awesome-icon icon="exclamation-circle" />
            <span>{{ error }}</span>
          </div>
          
          <button 
            class="submit-btn" 
            @click="handleForgotPassword" 
            :disabled="loading || !formData.email"
          >
            <div class="btn-content">
              <span v-if="!loading" class="btn-text">
                Envoyer le lien de récupération
                <font-awesome-icon icon="paper-plane" class="btn-icon" />
              </span>
              <div v-else class="loader">
                <font-awesome-icon icon="circle-notch" spin />
              </div>
            </div>
          </button>
        </div>
        
        <div v-else class="success-message">
          <font-awesome-icon icon="check-circle" />
          <h4>Email envoyé!</h4>
          <p>Un lien de récupération a été envoyé à <strong>{{ formData.email }}</strong>. Veuillez vérifier votre boîte de réception et suivre les instructions.</p>
          <button class="back-btn" @click="showForgotPassword = false">
            Retour à la connexion
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import authService from '@/services/auth.service';
import { useRouter } from 'vue-router';

export default {
  name: 'RegisterLogin',
  setup() {
    const router = useRouter();
    return { router };
  },
  data() {
    return {
      isRegistering: false,
      showPassword: false,
      loading: false,
      error: '',
      forgotPasswordSuccess: false,
      formData: {
        email: '',
        password: '',
        name: '',
        confirmPassword: ''
      },
      loginForm: {
        rememberMe: false
      },
      showForgotPassword: false
    };
  },
  mounted() {
    // Vérifier si l'utilisateur est déjà connecté
    if (authService.isAuthenticated()) {
      console.log('Utilisateur déjà connecté, redirection vers Home');
      this.router.push('/home');
      return;
    }
    
    // Position automatiquement le curseur sur le premier champ
    this.focusFirstField();
  },
  methods: {
    switchMode(isRegistering) {
      this.isRegistering = isRegistering;
      this.error = '';
      this.showPassword = false;
      
      // Réinitialiser le focus après le changement de mode
      this.$nextTick(() => {
        this.focusFirstField();
      });
    },
    // Méthode pour mettre le focus sur le premier champ visible
    focusFirstField() {
      const firstField = this.isRegistering ? 
        document.getElementById('name') : 
        document.getElementById('email');
      
      if (firstField) {
        firstField.focus();
      }
    },
    // Fonction pour passer au champ suivant après avoir appuyé sur Entrée
    handleEnterKey(event, nextFieldId) {
      if (event.key === 'Enter') {
        event.preventDefault();
        const nextField = document.getElementById(nextFieldId);
        if (nextField) {
          nextField.focus();
        }
      }
    },
    async handleLogin() {
      if (this.loading) return;

      try {
        this.loading = true;
        this.error = '';
        
        console.log('Tentative de connexion avec:', this.formData.email);
        
        // Mode démo pour faciliter les tests
        if (process.env.NODE_ENV === 'development' && this.formData.email === 'demo@example.com') {
          console.log('Mode démo activé');
          
          // Simuler le chargement
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Rediriger vers le tableau de bord
          this.router.push('/dashboard');
          return;
        }
        
        // Utiliser le service d'authentification configuré pour Laravel
        const result = await authService.login({
          email: this.formData.email,
          password: this.formData.password
        });
        
        if (result && result.token) {
          console.log('Connexion réussie, redirection vers Home');
          
          // Sauvegarder l'email si "Se souvenir de moi" est coché
          if (this.loginForm.rememberMe) {
            localStorage.setItem('rememberedEmail', this.formData.email);
          } else {
            localStorage.removeItem('rememberedEmail');
          }
          
          // Rediriger vers la page d'accueil
          this.router.push('/dashboard');
        } else {
          this.error = "Réponse invalide lors de la connexion";
        }
      } catch (err) {
        console.error('Erreur de connexion:', err);
        
        // Afficher le message d'erreur retourné par le service
        this.error = err.message || "Email ou mot de passe incorrect";
      } finally {
        this.loading = false;
      }
    },
    async handleRegister() {
      if (this.loading) return;

      // Validation des entrées
      if (!this.formData.name) {
        this.error = "Veuillez saisir votre nom";
        return;
      }
      
      if (!this.formData.email) {
        this.error = "Veuillez saisir votre adresse email";
        return;
      }
      
      if (!this.formData.password) {
        this.error = "Veuillez saisir un mot de passe";
        return;
      }
      
      if (this.formData.password.length < 8) {
        this.error = "Le mot de passe doit contenir au moins 8 caractères";
        return;
      }
      
      if (this.formData.password !== this.formData.confirmPassword) {
        this.error = "Les mots de passe ne correspondent pas";
        return;
      }

      try {
        this.loading = true;
        this.error = '';
        
        // Utiliser le service d'authentification
        const result = await authService.register({
          name: this.formData.name,
          email: this.formData.email,
          password: this.formData.password,
          password_confirmation: this.formData.confirmPassword
        });

        if (result) {
          console.log('Inscription réussie');
          
          // Si le backend renvoie directement un token, rediriger l'utilisateur
          if (result.token) {
            console.log('Connecté automatiquement après inscription');
            this.router.push('/dashboard');
          } else {
            // Sinon, basculer sur la page de connexion avec un message de succès
            this.isRegistering = false;
            // Pré-remplir l'email pour faciliter la connexion
            this.error = '';
            // Afficher un message de succès
            this.$nextTick(() => {
              alert('Inscription réussie! Vous pouvez maintenant vous connecter avec vos identifiants.');
            });
          }
        } else {
          this.error = "Erreur lors de l'inscription, veuillez réessayer";
        }
      } catch (err) {
        console.error('Erreur d\'inscription:', err);
        
        // Gestion des erreurs de validation Laravel
        if (err.response?.status === 422) {
          const validationErrors = err.response.data.errors;
          const firstError = Object.values(validationErrors)[0]?.[0];
          this.error = firstError || "Erreur lors de l'inscription";
        } else {
          this.error = err.response?.data?.message || "Erreur lors de l'inscription";
        }
      } finally {
        this.loading = false;
      }
    },
    async handleForgotPassword() {
      if (this.loading || !this.formData.email) return;
      
      try {
        this.loading = true;
        this.error = '';
        
        // Appel à l'API de récupération de mot de passe
        await authService.forgotPassword({
          email: this.formData.email
        });
        
        // Afficher le message de succès
        this.forgotPasswordSuccess = true;
        
      } catch (err) {
        console.error('Erreur lors de la demande de récupération:', err);
        
        // Gestion des erreurs de validation Laravel
        if (err.response?.status === 422) {
          const validationErrors = err.response.data.errors;
          const firstError = Object.values(validationErrors)[0]?.[0];
          this.error = firstError || "Erreur lors de la demande de récupération";
        } else {
          this.error = err.response?.data?.message || "Erreur lors de la demande de récupération";
        }
      } finally {
        this.loading = false;
      }
    }
  }
};
</script>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  padding: 2rem;
  background: #0f172a;
}

.auth-background {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(60px);
}

.circle-1 {
  width: 600px;
  height: 600px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  top: -200px;
  left: -200px;
  opacity: 0.3;
  animation: float 20s infinite;
}

.circle-2 {
  width: 450px;
  height: 450px;
  background: linear-gradient(135deg, #8b5cf6 0%, #6d28d9 100%);
  top: 50%;
  right: -100px;
  opacity: 0.2;
  animation: float 25s infinite reverse;
}

.circle-3 {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #ec4899 0%, #be185d 100%);
  bottom: -100px;
  left: 50%;
  opacity: 0.15;
  animation: float 30s infinite;
}

@keyframes float {
  0% { transform: translate(0, 0) rotate(0deg); }
  33% { transform: translate(30px, -50px) rotate(120deg); }
  66% { transform: translate(-20px, 20px) rotate(240deg); }
  100% { transform: translate(0, 0) rotate(360deg); }
}

.pattern-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('@/assets/pattern.svg');
  opacity: 0.03;
  animation: slide 60s linear infinite;
}

@keyframes slide {
  0% { transform: translate(0, 0) rotate(0deg); }
  100% { transform: translate(-50%, -50%) rotate(360deg); }
}

.auth-card-wrapper {
  position: relative;
  width: 100%;
  max-width: 480px;
  perspective: 1000px;
}

.auth-card {
  width: 100%;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 3rem 2rem;
  box-shadow: 
    0 25px 50px -12px rgba(0, 0, 0, 0.25),
    0 0 0 1px rgba(255, 255, 255, 0.1);
  transition: all 0.3s ease;
  transform-style: preserve-3d;
}

.auth-card.is-registering {
  /* Suppression de la rotation */
}

.brand {
  text-align: center;
  margin-bottom: 2.5rem;
}

.logo-container {
  margin-bottom: 1.5rem;
}

.logo-circle {
  width: 80px;
  height: 80px;
  margin: 0 auto;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 
    0 15px 30px -10px rgba(59, 130, 246, 0.5),
    0 0 0 1px rgba(59, 130, 246, 0.1);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
  70% { box-shadow: 0 0 0 20px rgba(59, 130, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

.logo-circle span {
  color: white;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -1px;
}

.brand h1 {
  font-size: 2.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin: 0;
}

.tagline {
  color: #64748b;
  margin: 0.5rem 0 0;
  font-size: 1.1rem;
}

.auth-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  margin-bottom: 2.5rem;
  position: relative;
}

.auth-tabs button {
  position: relative;
  padding: 1rem;
  border: none;
  background: transparent;
  color: #64748b;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  overflow: hidden;
}

.auth-tabs button span {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.tab-highlight {
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  transform: scaleX(0);
  transition: transform 0.3s ease;
  transform-origin: left;
}

.auth-tabs button.active {
  color: #3b82f6;
}

.auth-tabs button.active .tab-highlight {
  transform: scaleX(1);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-group label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #1e293b;
  font-weight: 500;
}

.input-container {
  position: relative;
  z-index: 1;
}

.input-container input {
  width: 100%;
  padding: 1rem 1rem 1rem 3rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
  transition: all 0.3s ease;
  background: white;
  position: relative;
  z-index: 1;
  cursor: text;
}

.input-icon {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  z-index: 2;
  pointer-events: none;
}

.form-input:focus + .input-icon {
  color: #3b82f6;
}

.input-help {
  color: #64748b;
  font-size: 0.85rem;
  margin-top: 0.25rem;
  margin-left: 0.5rem;
}

.input-focus {
  position: absolute;
  top: -2px;
  left: -2px;
  right: -2px;
  bottom: -2px;
  border-radius: 14px;
  border: 2px solid #3b82f6;
  opacity: 0;
  transition: all 0.3s ease;
  z-index: 0;
  pointer-events: none;
}

.input-container input:focus {
  border-color: transparent;
  outline: none;
  animation: pulse-focus 1s infinite;
}

@keyframes pulse-focus {
  0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
  70% { box-shadow: 0 0 0 6px rgba(59, 130, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

.input-container input:focus + .input-icon {
  color: #3b82f6;
  transition: all 0.3s ease;
}

.input-container input:focus + .input-icon + .input-focus,
.input-container input:focus + .input-focus {
  opacity: 1;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
}

.password-input {
  position: relative;
}

.toggle-password {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  z-index: 3;
  transition: all 0.3s ease;
}

.toggle-password:hover {
  color: #3b82f6;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.9rem;
}

.remember-me {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #64748b;
  cursor: pointer;
}

.checkbox-wrapper {
  position: relative;
  width: 20px;
  height: 20px;
}

.checkbox-wrapper input {
  position: absolute;
  opacity: 0;
  cursor: pointer;
}

.checkbox-custom {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.check-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) scale(0);
  color: white;
  transition: all 0.3s ease;
}

.checkbox-wrapper input:checked + .checkbox-custom {
  background: #3b82f6;
  border-color: #3b82f6;
}

.checkbox-wrapper input:checked + .checkbox-custom .check-icon {
  transform: translate(-50%, -50%) scale(1);
}

.forgot-password {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
}

.forgot-password:hover {
  color: #1d4ed8;
  text-decoration: underline;
}

.submit-btn {
  padding: 1.25rem;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.1rem;
  cursor: pointer;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  color: white;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
  margin-top: 1rem;
}

.submit-btn::before {
  content: '';
  position: absolute;
  top: 0;
  left: -100%;
  width: 100%;
  height: 100%;
  background: linear-gradient(
    90deg,
    transparent,
    rgba(255, 255, 255, 0.2),
    transparent
  );
  transition: 0.5s;
}

.submit-btn:hover::before {
  left: 100%;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(59, 130, 246, 0.3);
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

.btn-text {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.btn-icon {
  font-size: 1.1rem;
}

.loader {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.auth-separator {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin: 2rem 0;
  color: #64748b;
}

.auth-separator::before,
.auth-separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}

.social-auth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.social-btn {
  padding: 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  color: #1e293b;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.social-btn .btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.75rem;
}

.google-btn:hover {
  background: #f8fafc;
  border-color: #ea4335;
  color: #ea4335;
}

.facebook-btn:hover {
  background: #f8fafc;
  border-color: #1877f2;
  color: #1877f2;
}

.auth-footer {
  text-align: center;
  margin-top: 2rem;
  color: #64748b;
}

.auth-footer a {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
}

.auth-footer a:hover {
  color: #1d4ed8;
  text-decoration: underline;
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: opacity 0.3s ease;
}

.slide-fade-enter-from {
  opacity: 0;
  /* Suppression de la translation */
}

.slide-fade-leave-to {
  opacity: 0;
  /* Suppression de la translation */
}

@media (max-width: 640px) {
  .auth-container {
    padding: 1rem;
  }

  .auth-card {
    padding: 2rem 1.5rem;
  }

  .brand h1 {
    font-size: 2rem;
  }

  .social-auth {
    grid-template-columns: 1fr;
  }
}

.error-message {
  background-color: rgba(239, 68, 68, 0.1);
  color: #ef4444;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.9rem;
  margin-bottom: 1rem;
  border-left: 3px solid #ef4444;
}

.input-container input:hover {
  border-color: #cbd5e1;
  box-shadow: 0 0 0 4px rgba(203, 213, 225, 0.2);
}

.input-container:hover .input-icon {
  color: #64748b;
}

/* Styles pour la fenêtre modale */
.forgot-password-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(4px);
}

.modal-content {
  position: relative;
  width: 90%;
  max-width: 480px;
  background: white;
  border-radius: 24px;
  padding: 2rem;
  z-index: 1001;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  animation: modal-in 0.3s ease;
}

@keyframes modal-in {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}

.modal-close {
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s ease;
}

.modal-close:hover {
  color: #ef4444;
  transform: rotate(90deg);
}

.modal-content h3 {
  margin-top: 0;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  color: #1e293b;
}

.success-message {
  text-align: center;
  padding: 1.5rem 0;
  color: #10b981;
}

.success-message svg {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.success-message h4 {
  font-size: 1.25rem;
  margin-bottom: 0.5rem;
  color: #10b981;
}

.success-message p {
  color: #64748b;
  margin-bottom: 1.5rem;
}

.back-btn {
  padding: 1rem 2rem;
  background-color: #e2e8f0;
  color: #1e293b;
  border: none;
  border-radius: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background-color: #cbd5e1;
}
</style>
  