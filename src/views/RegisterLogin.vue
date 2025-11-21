<template>
    <div class="auth-container">
      <div class="auth-card">
        <div class="auth-header">
          <img src="@/assets/logo.png" alt="SmartResto Logo" class="auth-logo">
          <h1>{{ isLogin ? 'Bienvenue sur SmartResto' : 'Créer un compte' }}</h1>
          <p class="auth-subtitle">{{ isLogin ? 'Connectez-vous pour accéder à votre tableau de bord' : 'Rejoignez SmartResto pour gérer votre restaurant intelligemment' }}</p>
        </div>
  
        <div class="auth-tabs">
          <button 
            :class="['auth-tab', { active: isLogin }]"
            @click="switchMode(true)"
          >
            <font-awesome-icon icon="sign-in-alt" /> Connexion
          </button>
          <button 
            :class="['auth-tab', { active: !isLogin }]"
            @click="switchMode(false)"
          >
            <font-awesome-icon icon="user-plus" /> Inscription
          </button>
        </div>
  
        <!-- Formulaire de connexion -->
        <transition name="fade" mode="out-in">
          <form v-if="isLogin" @submit.prevent="handleLogin" class="auth-form">
            <div class="form-group">
              <label for="login-email">
                <font-awesome-icon icon="envelope" /> Email
              </label>
              <input 
                id="login-email"
                v-model="loginForm.email"
                type="email"
                required
                placeholder="votre@email.com"
                :disabled="loading"
              >
            </div>
  
            <div class="form-group">
              <label for="login-password">
                <font-awesome-icon icon="lock" /> Mot de passe
              </label>
              <div class="password-input">
                <input 
                  id="login-password"
                  v-model="loginForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="Votre mot de passe"
                  :disabled="loading"
                >
                <button 
                  type="button" 
                  class="toggle-password"
                  @click="showPassword = !showPassword"
                  :disabled="loading"
                >
                  <font-awesome-icon :icon="showPassword ? 'eye-slash' : 'eye'" />
                </button>
              </div>
            </div>
  
            <button type="submit" class="auth-submit" :disabled="loading">
              <font-awesome-icon v-if="loading" icon="spinner" spin />
              <template v-else>
                <font-awesome-icon icon="sign-in-alt" /> Se connecter
              </template>
            </button>
          </form>
  
          <!-- Formulaire d'inscription -->
          <form v-else @submit.prevent="handleRegister" class="auth-form">
            <div class="form-group">
              <label for="register-name">
                <font-awesome-icon icon="user" /> Nom complet
              </label>
              <input 
                id="register-name"
                v-model="registerForm.name"
                type="text"
                required
                placeholder="Votre nom complet"
                :disabled="loading"
              >
            </div>
  
            <div class="form-group">
              <label for="register-email">
                <font-awesome-icon icon="envelope" /> Email
              </label>
              <input 
                id="register-email"
                v-model="registerForm.email"
                type="email"
                required
                placeholder="votre@email.com"
                :disabled="loading"
              >
            </div>
  
            <div class="form-group">
              <label for="register-password">
                <font-awesome-icon icon="lock" /> Mot de passe
              </label>
              <div class="password-input">
                <input 
                  id="register-password"
                  v-model="registerForm.password"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="Choisissez un mot de passe"
                  :disabled="loading"
                >
                <button 
                  type="button" 
                  class="toggle-password"
                  @click="showPassword = !showPassword"
                  :disabled="loading"
                >
                  <font-awesome-icon :icon="showPassword ? 'eye-slash' : 'eye'" />
                </button>
              </div>
            </div>
  
            <div class="form-group">
              <label for="register-confirm-password">
                <font-awesome-icon icon="lock" /> Confirmer le mot de passe
              </label>
              <div class="password-input">
                <input 
                  id="register-confirm-password"
                  v-model="registerForm.confirmPassword"
                  :type="showPassword ? 'text' : 'password'"
                  required
                  placeholder="Confirmez votre mot de passe"
                  :disabled="loading"
                >
              </div>
            </div>
  
            <button type="submit" class="auth-submit" :disabled="loading">
              <font-awesome-icon v-if="loading" icon="spinner" spin />
              <template v-else>
                <font-awesome-icon icon="user-plus" /> S'inscrire
              </template>
            </button>
          </form>
        </transition>
  
        <div v-if="error" class="auth-error">
          <font-awesome-icon icon="exclamation-circle" /> {{ error }}
        </div>
      </div>
    </div>
  </template>
  
  <script>
  import axios from '@/plugins/axios'
  import { useRouter } from 'vue-router'
  
  export default {
    name: 'RegisterLogin',
    setup() {
      const router = useRouter()
      return { router }
    },
    data() {
      return {
        isLogin: true,
        showPassword: false,
        error: '',
        loading: false,
        loginForm: {
          email: '',
          password: ''
        },
        registerForm: {
          name: '',
          email: '',
          password: '',
          confirmPassword: ''
        }
      }
    },
    methods: {
      switchMode(isLogin) {
        this.isLogin = isLogin
        this.error = ''
        this.showPassword = false
      },
      async handleLogin() {
        try {
          this.loading = true
          this.error = ''
          
          const response = await axios.post('/auth/login', {
            email: this.loginForm.email,
            password: this.loginForm.password
          })

          // Stocker le token dans le localStorage
          localStorage.setItem('token', response.data.token)
          localStorage.setItem('user', JSON.stringify(response.data.user))

          // Rediriger vers le dashboard
          this.router.push('/dashboard')
        } catch (err) {
          this.error = err.response?.data?.message || "Erreur lors de la connexion. Veuillez réessayer."
        } finally {
          this.loading = false
        }
      },
      async handleRegister() {
        try {
          if (this.registerForm.password !== this.registerForm.confirmPassword) {
            this.error = "Les mots de passe ne correspondent pas"
            return
          }

          this.loading = true
          this.error = ''
          
          const response = await axios.post('/auth/register', {
            name: this.registerForm.name,
            email: this.registerForm.email,
            password: this.registerForm.password
          })

          // Stocker le token dans le localStorage
          localStorage.setItem('token', response.data.token)
          localStorage.setItem('user', JSON.stringify(response.data.user))

          // Rediriger vers le dashboard
          this.router.push('/dashboard')
        } catch (err) {
          this.error = err.response?.data?.message || "Erreur lors de l'inscription. Veuillez réessayer."
        } finally {
          this.loading = false
        }
      }
    }
  }
  </script>
  
  <style scoped>
  .auth-container {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #42A5F5 0%, #2196F3 100%);
    padding: 2rem;
  }
  
  .auth-card {
    background: white;
    border-radius: 24px;
    padding: 2.5rem;
    width: 100%;
    max-width: 480px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  }
  
  .auth-header {
    text-align: center;
    margin-bottom: 2rem;
  }
  
  .auth-logo {
    width: 120px;
    height: auto;
    margin-bottom: 1.5rem;
  }
  
  .auth-header h1 {
    color: #1e293b;
    font-size: 1.75rem;
    font-weight: 700;
    margin-bottom: 0.5rem;
  }
  
  .auth-subtitle {
    color: #64748b;
    font-size: 1rem;
  }
  
  .auth-tabs {
    display: flex;
    gap: 1rem;
    margin-bottom: 2rem;
    border-bottom: 2px solid #e2e8f0;
  }
  
  .auth-tab {
    flex: 1;
    padding: 1rem;
    background: none;
    border: none;
    color: #64748b;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    font-size: 1rem;
  }
  
  .auth-tab.active {
    color: #2196F3;
    border-bottom: 2px solid #2196F3;
    margin-bottom: -2px;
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
    color: #475569;
    font-weight: 500;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
  }
  
  .form-group input {
    padding: 0.875rem 1rem;
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    font-size: 1rem;
    transition: all 0.3s ease;
    width: 100%;
  }
  
  .form-group input:focus {
    border-color: #2196F3;
    outline: none;
    box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
  }
  
  .form-group input:disabled {
    background-color: #f8fafc;
    cursor: not-allowed;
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
    border-radius: 50%;
    transition: all 0.3s ease;
  }
  
  .toggle-password:hover {
    background: #f1f5f9;
  }
  
  .toggle-password:disabled {
    cursor: not-allowed;
    opacity: 0.7;
  }
  
  .auth-submit {
    background: #2196F3;
    color: white;
    padding: 1rem;
    border: none;
    border-radius: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    font-size: 1rem;
  }
  
  .auth-submit:hover:not(:disabled) {
    background: #1976D2;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(33, 150, 243, 0.2);
  }
  
  .auth-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  
  .auth-error {
    margin-top: 1.5rem;
    padding: 1rem;
    background: #fef2f2;
    color: #dc2626;
    border-radius: 12px;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.95rem;
  }
  
  /* Animations */
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.3s ease;
  }
  
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
  
  @media (max-width: 640px) {
    .auth-container {
      padding: 1rem;
    }
  
    .auth-card {
      padding: 1.5rem;
    }
  
    .auth-header h1 {
      font-size: 1.5rem;
    }
  
    .auth-subtitle {
      font-size: 0.9rem;
    }
  }
  </style>