import { defineStore } from 'pinia';
import apiService from '@/services/api.service';
import { useToast } from 'vue-toastification';

const toast = useToast();

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('user')) || null,
    token: localStorage.getItem('token') || null,
    loading: false,
    error: null
  }),
  
  getters: {
    isAuthenticated: (state) => !!state.token && !!state.user,
    isAdmin: (state) => state.user && state.user.role === 'admin',
    userFullName: (state) => state.user ? `${state.user.first_name} ${state.user.last_name}` : '',
  },
  
  actions: {
    async login(credentials) {
      this.loading = true;
      this.error = null;
      
      try {
        const response = await apiService.auth.login(credentials);
        const { user, token } = response.data;
        
        this.user = user;
        this.token = token;
        
        // Stocker les données dans localStorage
        localStorage.setItem('user', JSON.stringify(user));
        localStorage.setItem('token', token);
        
        toast.success('Connexion réussie');
        
        return { success: true };
      } catch (error) {
        this.error = error.response?.data?.message || 'Erreur lors de la connexion';
        toast.error(this.error);
        
        return { 
          success: false, 
          message: this.error 
        };
      } finally {
        this.loading = false;
      }
    },
    
    async register(userData) {
      this.loading = true;
      this.error = null;
      
      try {
        await apiService.auth.register(userData);
        toast.success('Inscription réussie, veuillez vous connecter');
        
        return { success: true };
      } catch (error) {
        this.error = error.response?.data?.message || 'Erreur lors de l\'inscription';
        toast.error(this.error);
        
        return { 
          success: false, 
          message: this.error,
          errors: error.response?.data?.errors
        };
      } finally {
        this.loading = false;
      }
    },
    
    async logout() {
      this.loading = true;
      
      try {
        if (this.token) {
          await apiService.auth.logout();
        }
      } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
      } finally {
        // Nettoyer le state et le localStorage quoi qu'il arrive
        this.user = null;
        this.token = null;
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        
        this.loading = false;
        toast.info('Vous êtes déconnecté');
      }
    },
    
    async loadUserProfile() {
      if (!this.token) return;
      
      this.loading = true;
      
      try {
        const response = await apiService.auth.getProfile();
        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(this.user));
      } catch (error) {
        console.error('Erreur lors du chargement du profil:', error);
        
        // Si erreur 401, déconnecter l'utilisateur
        if (error.response && error.response.status === 401) {
          this.logout();
        }
      } finally {
        this.loading = false;
      }
    },
    
    async updateProfile(profileData) {
      this.loading = true;
      
      try {
        const response = await apiService.auth.updateProfile(profileData);
        this.user = response.data;
        localStorage.setItem('user', JSON.stringify(this.user));
        
        toast.success('Profil mis à jour avec succès');
        return { success: true };
      } catch (error) {
        const errorMessage = error.response?.data?.message || 'Erreur lors de la mise à jour du profil';
        toast.error(errorMessage);
        
        return { 
          success: false, 
          message: errorMessage,
          errors: error.response?.data?.errors
        };
      } finally {
        this.loading = false;
      }
    },
    
    async changePassword(passwordData) {
      this.loading = true;
      
      try {
        await apiService.auth.changePassword(passwordData);
        toast.success('Mot de passe changé avec succès');
        
        return { success: true };
      } catch (error) {
        const errorMessage = error.response?.data?.message || 'Erreur lors du changement de mot de passe';
        toast.error(errorMessage);
        
        return { 
          success: false, 
          message: errorMessage,
          errors: error.response?.data?.errors
        };
      } finally {
        this.loading = false;
      }
    }
  }
}); 