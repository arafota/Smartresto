import axios from '@/plugins/axios';
import customerService from '@/services/customer.service';

/**
 * Service de gestion de l'authentification
 * Configuré pour se connecter aux routes Laravel /v1/auth/*
 */
const authService = {
  /**
   * Initialise l'authentification au démarrage de l'application
   * Cette méthode doit être appelée dès le démarrage pour restaurer la session
   */
  init() {
    const token = localStorage.getItem('token');
    if (token) {
      this.setAuthHeader(token);
      console.log('✅ Session utilisateur restaurée');
      
      // Initialiser aussi un tenant_id valide s'il est déjà stocké
      try {
        const user = this.getCurrentUser();
        if (user && user.tenant_id) {
          customerService.setValidTenantId(user.tenant_id);
        }
      } catch (error) {
        console.warn('⚠️ Erreur lors de l\'initialisation du tenant_id depuis l\'utilisateur:', error);
      }
    }
  },

  /**
   * Tente de connecter un utilisateur avec ses identifiants
   * @param {Object} credentials - Les identifiants (email, password)
   * @returns {Promise} Les informations de l'utilisateur et le token
   */
  async login(credentials) {
    try {
      if (process.env.NODE_ENV === 'development' && credentials.email === 'demo@example.com') {
        console.log('📝 Connexion avec compte de démo');
        // Compte démo pour le développement
        const demoUser = {
          id: 1,
          name: 'Utilisateur Demo',
          email: 'demo@example.com',
          role: 'admin',
          tenant_id: 1
        };
        const demoToken = btoa(`demo-token-${Date.now()}`);
        
        // Stocker le token et les infos utilisateur
        localStorage.setItem('token', demoToken);
        localStorage.setItem('user', JSON.stringify(demoUser));
        
        // Configurer Axios avec le token
        this.setAuthHeader(demoToken);
        
        // Définir également un tenant_id valide
        customerService.setValidTenantId(1);
        
        return { user: demoUser, token: demoToken };
      }

      console.log('🔄 Tentative de connexion avec:', credentials.email);
      const response = await axios.post('/auth/login', credentials);
      
      // Vérifier la structure de la réponse pour gérer différents formats d'API
      let token, user;
      
      // Format 1: response.data.data.token
      if (response.data?.data?.token) {
        token = response.data.data.token;
        user = response.data.data.user;
      }
      // Format 2: response.data.token 
      else if (response.data?.token) {
        token = response.data.token;
        user = response.data.user;
      } 
      
      if (!token || !user) {
        console.error('❌ Format de réponse API inattendu:', response.data);
        throw new Error('Format de réponse API inattendu');
      }
      
      console.log('✅ Connexion réussie pour:', user.email);
      
      // Stocker le token et les infos utilisateur
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Configurer Axios avec le token
      this.setAuthHeader(token);
      
      // Si l'utilisateur a un tenant_id, le définir comme valide
      if (user.tenant_id) {
        customerService.setValidTenantId(user.tenant_id);
      }
      
      return { user, token };
    } catch (error) {
      console.error('❌ Erreur de connexion:', error);
      
      // Amélioration des messages d'erreur
      if (error.response) {
        const status = error.response.status;
        
        // Gestion des erreurs 401: Non autorisé
        if (status === 401) {
          throw new Error('Email ou mot de passe incorrect');
        }
        
        // Gestion des erreurs 422: Validation échouée
        if (status === 422) {
          const validationErrors = error.response.data?.errors || 
                                  error.response.data?.data?.errors || {};
          
          const errorMessages = [];
          for (const field in validationErrors) {
            if (Array.isArray(validationErrors[field])) {
              errorMessages.push(...validationErrors[field]);
            }
          }
          
          throw new Error(errorMessages[0] || 'Erreur de validation des données');
        }
        
        // Autres erreurs du serveur
        if (status >= 500) {
          throw new Error('Le serveur a rencontré une erreur, veuillez réessayer plus tard');
        }
      }
      
      // Erreur générique ou réseau
      throw error;
    }
  },
  
  /**
   * Inscrit un nouvel utilisateur
   * @param {Object} userData - Les données d'inscription
   * @returns {Promise} Les informations de l'utilisateur créé
   */
  async register(userData) {
    try {
      const response = await axios.post('/auth/register', userData);
      
      // Si l'API retourne directement un token, on connecte l'utilisateur
      if (response.data.token && response.data.user) {
        const { token, user } = response.data;
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        this.setAuthHeader(token);
      }
      
      return response.data;
    } catch (error) {
      console.error('Erreur d\'inscription:', error);
      throw error;
    }
  },
  
  /**
   * Demande de réinitialisation de mot de passe
   * @param {Object} data - L'email de l'utilisateur
   * @returns {Promise} - Confirmation de l'envoi du mail
   */
  async forgotPassword(data) {
    try {
      const response = await axios.post('/auth/forgot-password', data);
      return response.data;
    } catch (error) {
      console.error('Erreur de demande de réinitialisation:', error);
      throw error;
    }
  },
  
  /**
   * Réinitialise le mot de passe avec le token reçu par email
   * @param {Object} data - token, email et nouveau mot de passe
   * @returns {Promise} - Confirmation de changement de mot de passe
   */
  async resetPassword(data) {
    try {
      const response = await axios.post('/auth/reset-password', data);
      return response.data;
    } catch (error) {
      console.error('Erreur de réinitialisation de mot de passe:', error);
      throw error;
    }
  },
  
  /**
   * Déconnecte l'utilisateur courant
   */
  logout() {
    // Appel à l'API de déconnexion
    try {
      // Modifier le chemin pour correspondre au backend
      axios.post('/auth/logout')
        .catch(err => {
          console.warn('Erreur lors de la déconnexion côté serveur:', err);
        });
    } catch (e) {
      console.warn('Erreur de déconnexion:', e);
    }
    
    // Supprimer les données locales
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    // Réinitialiser le header d'authentification
    delete axios.defaults.headers.common['Authorization'];
  },
  
  /**
   * Vérifie si l'utilisateur est authentifié
   * @returns {boolean} Vrai si l'utilisateur est authentifié
   */
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },
  
  /**
   * Récupère l'utilisateur actuellement connecté
   * @returns {Object|null} L'utilisateur ou null
   */
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
  
  /**
   * Configure le header d'authentification pour les requêtes API
   * @param {string} token - Le token JWT
   */
  setAuthHeader(token) {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }
};

export default authService; 