<template>
  <nav class="navbar">
    <div class="navbar-brand">
      <img src="@/assets/restaurant.jpg" alt="SmartResto Logo" class="logo" />
      <span class="brand-name">SmartResto</span>
    </div>
    
    <div class="navbar-links">
      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('principal')">
          <span>Principal</span>
          <i class="fas" :class="activeDropdown === 'principal' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'principal' }">
          <router-link to="/dashboard" class="nav-link" active-class="active">
            <i class="fas fa-chart-line"></i>
            <span>Tableau de bord</span>
          </router-link>
          <router-link to="/restaurants" class="nav-link" active-class="active">
            <i class="fas fa-store"></i>
            <span>Restaurants</span>
          </router-link>
          <router-link v-if="isAdmin" to="/tenants" class="nav-link" active-class="active">
            <i class="fas fa-building"></i>
            <span>Tenants</span>
          </router-link>
          <router-link to="/predictions" class="nav-link" active-class="active">
            <i class="fas fa-brain"></i>
            <span>Prédictions</span>
          </router-link>
          <router-link to="/reviews" class="nav-link" active-class="active">
            <i class="fas fa-star"></i>
            <span>Avis clients</span>
          </router-link>
        </div>
      </div>

      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('commandes')">
          <span>Commandes</span>
          <i class="fas" :class="activeDropdown === 'commandes' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'commandes' }">
          <router-link to="/orders" class="nav-link" active-class="active">
            <i class="fas fa-shopping-cart"></i>
            <span>Commandes</span>
            <span class="badge" v-if="pendingOrders">{{ pendingOrders }}</span>
          </router-link>
          <router-link to="/order-items" class="nav-link" active-class="active">
            <i class="fas fa-receipt"></i>
            <span>Articles Commande</span>
          </router-link>
          <router-link to="/reservations" class="nav-link" active-class="active">
            <i class="fas fa-calendar-alt"></i>
            <span>Réservations</span>
          </router-link>
          <router-link to="/kitchen-stations" class="nav-link" active-class="active">
            <i class="fas fa-utensils"></i>
            <span>Stations Cuisine</span>
          </router-link>
          <router-link to="/tables" class="nav-link" active-class="active">
            <i class="fas fa-chair"></i>
            <span>Tables</span>
          </router-link>
        </div>
      </div>

      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('menu')">
          <span>Menu</span>
          <i class="fas" :class="activeDropdown === 'menu' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'menu' }">
          <router-link to="/menu" class="nav-link" active-class="active">
            <i class="fas fa-utensils"></i>
            <span>Menu</span>
          </router-link>
          <!-- <router-link to="/menu-items" class="nav-link" active-class="active">
            <i class="fas fa-list"></i>
            <span>Éléments Menu</span>
          </router-link> -->
          <!-- <router-link to="/menu-sections" class="nav-link" active-class="active">
            <i class="fas fa-th-large"></i>
            <span>Sections Menu</span>
          </router-link> -->
          <router-link to="/categories" class="nav-link" active-class="active">
            <i class="fas fa-tags"></i>
            <span>Catégories</span>
          </router-link>
          <router-link to="/product" class="nav-link" active-class="active">
            <i class="fas fa-boxes"></i>
            <span>Produit</span>
          </router-link>
          <router-link to="/system-health" class="nav-link" active-class="active">
            <i class="fas fa-heartbeat"></i>
            <span>État du Système</span>
          </router-link>
        </div>
      </div>

      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('inventaire')">
          <span>Inventaire</span>
          <i class="fas" :class="activeDropdown === 'inventaire' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'inventaire' }">
          <router-link to="/inventory" class="nav-link" active-class="active">
            <i class="fas fa-clipboard-list"></i>
            <span>Inventaire</span>
          </router-link>
          <router-link to="/stock" class="nav-link" active-class="active">
            <i class="fas fa-box"></i>
            <span>Stocks</span>
          </router-link>
          <router-link to="/products" class="nav-link" active-class="active">
            <i class="fas fa-boxes"></i>
            <span>Produits</span>
          </router-link>
        </div>
      </div>

      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('contacts')">
          <span>Contacts</span>
          <i class="fas" :class="activeDropdown === 'contacts' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'contacts' }">
          
          <router-link to="/suppliers" class="nav-link" active-class="active">
            <i class="fas fa-truck"></i>
            <span>Fournisseurs</span>
          </router-link>
          <router-link to="/employees" class="nav-link" active-class="active">
            <i class="fas fa-users"></i>
            <span>Employés</span>
          </router-link>
          <router-link to="/customers" class="nav-link" active-class="active">
            <i class="fas fa-user-friends"></i>
            <span>Clients</span>
          </router-link>
        </div>
      </div>

      <div class="nav-group dropdown">
        <div class="nav-group-title dropdown-trigger" @click="toggleDropdown('fidelite')">
          <span>Fidélité</span>
          <i class="fas" :class="activeDropdown === 'fidelite' ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
        </div>
        <div class="dropdown-menu" :class="{ 'is-active': activeDropdown === 'fidelite' }">
          <router-link to="/loyalty-programs" class="nav-link" active-class="active">
            <i class="fas fa-gift"></i>
            <span>Programmes</span>
          </router-link>
          <router-link to="/promotions" class="nav-link" active-class="active">
            <i class="fas fa-percentage"></i>
            <span>Promotions</span>
          </router-link>
        </div>
      </div>
    </div>

    <!-- Bouton d'affichage du menu responsive -->
    <div class="mobile-menu-toggle" @click="mobileMenuOpen = !mobileMenuOpen">
      <i class="fas" :class="mobileMenuOpen ? 'fa-times' : 'fa-bars'"></i>
    </div>

    <!-- Menu mobile -->
    <div class="mobile-menu" :class="{ 'is-open': mobileMenuOpen }">
      <div class="mobile-links">
        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('principal')">
            <span>Principal</span>
            <i class="fas" :class="mobileSections.principal ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.principal }">
            <router-link to="/dashboard" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-chart-line"></i>
              <span>Tableau de bord</span>
            </router-link>
            <router-link to="/restaurants" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-store"></i>
              <span>Restaurants</span>
            </router-link>
            <router-link v-if="isAdmin" to="/tenants" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-building"></i>
              <span>Tenants</span>
            </router-link>
            <router-link to="/predictions" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-brain"></i>
              <span>Prédictions</span>
            </router-link>
          </div>
        </div>

        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('commandes')">
            <span>Commandes</span>
            <i class="fas" :class="mobileSections.commandes ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.commandes }">
            <router-link to="/orders" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-shopping-cart"></i>
              <span>Commandes</span>
              <span class="mobile-badge" v-if="pendingOrders">{{ pendingOrders }}</span>
            </router-link>
            <router-link to="/order-items" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-receipt"></i>
              <span>Articles Commande</span>
            </router-link>
            <router-link to="/reservations" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-calendar-alt"></i>
              <span>Réservations</span>
            </router-link>
          </div>
        </div>

        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('menu')">
            <span>Menu</span>
            <i class="fas" :class="mobileSections.menu ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.menu }">
            <router-link to="/menu" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-utensils"></i>
              <span>Menu</span>
            </router-link>
            <router-link to="/menu-items" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-list"></i>
              <span>Éléments Menu</span>
            </router-link>
            <router-link to="/menu-sections" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-th-large"></i>
              <span>Sections Menu</span>
            </router-link>
          </div>
        </div>

        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('inventaire')">
            <span>Inventaire</span>
            <i class="fas" :class="mobileSections.inventaire ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.inventaire }">
            <router-link to="/inventory" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-clipboard-list"></i>
              <span>Inventaire</span>
            </router-link>
            <router-link to="/stock" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-box"></i>
              <span>Stocks</span>
            </router-link>
            <router-link to="/products" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-boxes"></i>
              <span>Produits</span>
            </router-link>
          </div>
        </div>

        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('contacts')">
            <span>Contacts</span>
            <i class="fas" :class="mobileSections.contacts ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.contacts }">
            <router-link to="/categories" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-tags"></i>
              <span>Catégories</span>
            </router-link>
            <router-link to="/suppliers" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-truck"></i>
              <span>Fournisseurs</span>
            </router-link>
            <router-link to="/employees" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-users"></i>
              <span>Employés</span>
            </router-link>
            <router-link to="/customers" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-user-friends"></i>
              <span>Clients</span>
            </router-link>
          </div>
        </div>

        <div class="mobile-section dropdown">
          <div class="mobile-section-title dropdown-trigger" @click="toggleMobileDropdown('fidelite')">
            <span>Fidélité</span>
            <i class="fas" :class="mobileSections.fidelite ? 'fa-chevron-up' : 'fa-chevron-down'"></i>
          </div>
          <div class="mobile-dropdown-menu" :class="{ 'is-active': mobileSections.fidelite }">
            <router-link to="/loyalty-programs" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-gift"></i>
              <span>Programmes</span>
            </router-link>
            <router-link to="/promotions" class="mobile-link" active-class="active" @click="mobileMenuOpen = false">
              <i class="fas fa-percentage"></i>
              <span>Promotions</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="navbar-end">
      <div class="user-menu">
        <img :src="userAvatar" alt="User Avatar" class="avatar" />
        <div class="user-info">
          <span class="user-name">{{ userName }}</span>
          <span class="user-role">{{ userRole }}</span>
        </div>
        <button class="logout-btn" @click="showLogoutConfirm = true" title="Déconnexion">
          <i class="fas fa-sign-out-alt"></i>
        </button>
      </div>
    </div>
  </nav>

  <!-- Modal de confirmation de déconnexion -->
  <div class="logout-confirm-modal" v-if="showLogoutConfirm">
    <div class="modal-overlay" @click="showLogoutConfirm = false"></div>
    <div class="modal-content">
      <h3>Confirmation de déconnexion</h3>
      <p>Êtes-vous sûr de vouloir vous déconnecter ?</p>
      <div class="modal-actions">
        <button class="cancel-btn" @click="showLogoutConfirm = false">Annuler</button>
        <button class="confirm-btn" @click="confirmLogout">Se déconnecter</button>
      </div>
    </div>
  </div>
</template>

<script>
import { useRouter } from 'vue-router';
import authService from '@/services/auth.service';
import axios from 'axios';

export default {
  name: 'TheNavbar',
  setup() {
    const router = useRouter();
    return { router };
  },
  data() {
    return {
      showLogoutConfirm: false,
      pendingOrders: 5,
      userName: 'John Doe',
      userRole: 'Administrateur',
      userAvatar: 'https://ui-avatars.com/api/?name=John+Doe&background=42A5F5&color=fff',
      mobileMenuOpen: false,
      activeDropdown: null,
      mobileSections: {
        principal: false,
        commandes: false,
        menu: false,
        inventaire: false,
        contacts: false,
        fidelite: false
      },
      newProgram: {
        tenant_id: 1,
        points_ratio: 10,
        minimum_points_redemption: 100,
        expiry_rules: "365",
        tiers: "[]",
        benefits: "Réductions, cadeaux",
        terms_conditions: "Conditions d'utilisation standard"
      }
    }
  },
  computed: {
    // Vérifier si l'utilisateur est authentifié
    isAuthenticated() {
      return !!localStorage.getItem('token');
    },
    // Vérifier si l'utilisateur est admin
    isAdmin() {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      return user.role === 'admin';
    }
  },
  created() {
    // Ne charger les infos utilisateur que si l'utilisateur est authentifié
    if (this.isAuthenticated) {
      this.loadUserInfo();
    }

    // Ajouter un écouteur pour fermer les dropdowns lors d'un clic à l'extérieur
    document.addEventListener('click', this.handleClickOutside);
    
    // Fermer les dropdowns lors d'un changement de route
    this.router.afterEach(() => {
      this.activeDropdown = null;
    });
  },
  beforeUnmount() {
    // Nettoyage des écouteurs d'événements
    document.removeEventListener('click', this.handleClickOutside);
  },
  methods: {
    // Toggle dropdown dans la navbar
    toggleDropdown(name) {
      if (this.activeDropdown === name) {
        this.activeDropdown = null;
      } else {
        this.activeDropdown = name;
      }
    },
    
    // Toggle dropdown dans le menu mobile
    toggleMobileDropdown(name) {
      this.mobileSections[name] = !this.mobileSections[name];
    },
    
    // Gérer le clic à l'extérieur
    handleClickOutside(event) {
      const dropdowns = document.querySelectorAll('.dropdown');
      let clickedOutside = true;
      
      dropdowns.forEach(dropdown => {
        if (dropdown.contains(event.target)) {
          clickedOutside = false;
        }
      });
      
      if (clickedOutside) {
        this.activeDropdown = null;
      }
    },
    
    loadUserInfo() {
      const userStr = localStorage.getItem('user');
      if (userStr) {
        try {
          const user = JSON.parse(userStr);
          this.userName = user.name || 'Utilisateur';
          this.userRole = user.role || 'Utilisateur';
          
          // Générer un avatar basé sur le nom de l'utilisateur
          if (user.name) {
            const nameForAvatar = user.name.replace(/\s+/g, '+');
            this.userAvatar = `https://ui-avatars.com/api/?name=${nameForAvatar}&background=42A5F5&color=fff`;
          }
        } catch (e) {
          console.error('Erreur lors du chargement des infos utilisateur', e);
        }
      }
    },
    async logout() {
      this.showLogoutConfirm = true;
    },
    async confirmLogout() {
      try {
        const token = localStorage.getItem('token');
        if (token) {
          // Appel à l'API de déconnexion
          await authService.logout();
        }
      } catch (err) {
        console.error('Erreur de déconnexion:', err);
      } finally {
        // Supprimer le token et les infos utilisateur même en cas d'erreur
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        
        // Fermer la modal de confirmation
        this.showLogoutConfirm = false;
        
        // Rediriger vers la page de connexion
        this.router.push('/login');
      }
    },
    async submitLoyaltyProgram() {
      try {
        // Formater correctement les données pour s'assurer qu'elles sont du bon type
        const formattedData = {
          tenant_id: Number(this.newProgram.tenant_id),
          points_ratio: Number(this.newProgram.points_ratio),
          minimum_points_redemption: Number(this.newProgram.minimum_points_redemption),
          expiry_rules: this.newProgram.expiry_rules,
          tiers: typeof this.newProgram.tiers === 'string' ? JSON.parse(this.newProgram.tiers) : this.newProgram.tiers,
          benefits: this.newProgram.benefits,
          terms_conditions: this.newProgram.terms_conditions
        };

        // Ajouter les en-têtes appropriés
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        };

        const response = await axios.post('/api/v1/loyalty-programs', formattedData, { headers });
        console.log('Programme de fidélité ajouté avec succès:', response.data);
        // Réinitialiser le formulaire ou rediriger
      } catch (error) {
        console.error('Erreur lors de l\'ajout du programme de fidélité:', error.response?.data);
      }
    }
  }
};
</script>

<style scoped>
.navbar {
  background: linear-gradient(135deg, #1a237e, #1976d2);
  padding: 0 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  height: 72px;
  overflow: visible;
  border-bottom: 1px solid rgba(255,255,255,0.1);
  transition: all 0.3s ease;
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 140px;
  flex-shrink: 0;
  transition: all 0.3s ease;
}

.navbar-brand:hover {
  transform: translateY(-2px);
}

.logo {
  height: 42px;
  width: auto;
  filter: drop-shadow(0px 2px 5px rgba(0,0,0,0.2));
  transition: all 0.3s ease;
}

.logo:hover {
  filter: drop-shadow(0px 3px 8px rgba(255,255,255,0.25));
  transform: scale(1.05);
}

.brand-name {
  font-size: 1.6rem;
  font-weight: 800;
  background: linear-gradient(90deg, #ffffff, #e3f2fd);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  white-space: nowrap;
  letter-spacing: -0.01em;
  position: relative;
  text-shadow: 0 2px 10px rgba(255,255,255,0.15);
}

.brand-name::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #ffffff, transparent);
  transition: width 0.4s ease;
}

.brand-name:hover::after {
  width: 100%;
}

.navbar-links {
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  justify-content: center;
  width: 100%;
  padding: 0 24px;
  position: relative;
  margin: 0 auto;
  overflow-x: visible;
  height: 68px;
}

.nav-group {
  display: flex;
  flex-direction: column;
  min-width: 130px;
  height: 68px;
  padding-top: 12px;
}

.nav-group-title {
  font-size: 0.8rem;
  font-weight: 700;
  color: #e3f2fd;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  position: relative;
}

.nav-group-title span {
  position: relative;
  padding-bottom: 2px;
  margin-left: 10px;
}

.nav-group-title span::after {
  content: '';
  position: absolute;
  bottom: -4px;
  left: 0;
  width: 0;
  height: 2px;
  background: linear-gradient(90deg, #ffffff, transparent);
  transition: width 0.3s ease;
}

.dropdown-trigger:hover span::after {
  width: 100%;
}

.nav-group-items {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.navbar-links::-webkit-scrollbar {
  height: 4px;
}

.navbar-links::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.4);
  border-radius: 6px;
}

.navbar-links::-webkit-scrollbar-track {
  background: transparent;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.6rem 0.9rem;
  color: #e3f2fd;
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  white-space: nowrap;
  font-size: 0.85rem;
  flex-shrink: 0;
  letter-spacing: 0;
  font-weight: 500;
  overflow: hidden;
}

.nav-link::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0), rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0));
  transform: translateX(-100%);
  transition: transform 0.8s ease;
  z-index: -1;
}

.nav-link:hover::before {
  transform: translateX(100%);
}

.nav-link:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.15);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.nav-link.active {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.2);
  font-weight: 600;
  box-shadow: 0 1px 5px rgba(0, 0, 0, 0.15);
}

.nav-link.active::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 10%;
  width: 80%;
  height: 2px;
  background: linear-gradient(90deg, #ffffff, transparent);
  border-radius: 1px;
}

.nav-link i {
  font-size: 1rem;
  transition: all 0.3s ease;
  color: #bbdefb;
}

.nav-link:hover i,
.nav-link.active i {
  color: #ffffff;
  transform: scale(1.1) translateY(-1px);
}

.badge {
  background: linear-gradient(135deg, #f44336, #ff5252);
  color: white;
  font-size: 0.65rem;
  padding: 0.2rem 0.45rem;
  border-radius: 9999px;
  position: absolute;
  top: -5px;
  right: -5px;
  box-shadow: 0 2px 5px rgba(244, 67, 54, 0.4);
  font-weight: 700;
  transform: scale(1);
  transition: transform 0.2s ease;
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(244, 67, 54, 0.6); }
  70% { box-shadow: 0 0 0 6px rgba(244, 67, 54, 0); }
  100% { box-shadow: 0 0 0 0 rgba(244, 67, 54, 0); }
}

.navbar-end {
  display: flex;
  align-items: center;
  min-width: 140px;
  justify-content: flex-end;
  flex-shrink: 0;
  margin-left: 8px;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.5rem 1rem;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.25s ease;
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.user-menu:hover {
  background-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-2px);
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.user-name {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  transition: color 0.2s ease;
}

.user-menu:hover .user-name {
  color: #e3f2fd;
}

.user-role {
  font-size: 0.7rem;
  color: #bbdefb;
  transition: color 0.2s ease;
}

.user-menu:hover .user-role {
  color: #e3f2fd;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(255, 255, 255, 0.5);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  transition: all 0.3s ease;
}

.user-menu:hover .avatar {
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.3);
  transform: scale(1.05);
  border-color: #ffffff;
}

.logout-btn {
  background: none;
  border: none;
  color: #bbdefb;
  cursor: pointer;
  padding: 0.6rem;
  font-size: 1rem;
  border-radius: 8px;
  transition: all 0.25s ease;
}

.logout-btn:hover {
  color: #ffffff;
  background-color: rgba(255, 255, 255, 0.15);
  transform: scale(1.1);
}

/* Modal de déconnexion */
.logout-confirm-modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1100;
  perspective: 1200px;
}

.modal-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(26, 35, 126, 0.75);
  backdrop-filter: blur(6px);
  transition: all 0.3s ease;
  animation: fadeIn 0.4s forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-content {
  background: white;
  border-radius: 18px;
  padding: 2.5rem;
  width: 90%;
  max-width: 420px;
  position: relative;
  z-index: 1101;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.3), 0 8px 24px rgba(0, 0, 0, 0.15);
  animation: modalEnter 0.5s forwards cubic-bezier(0.21, 1.02, 0.73, 1);
  border: 1px solid rgba(241, 245, 249, 0.9);
  transform-origin: center;
}

@keyframes modalEnter {
  0% { opacity: 0; transform: scale(0.9) translateY(20px) rotateX(10deg); }
  100% { opacity: 1; transform: scale(1) translateY(0) rotateX(0); }
}

.modal-content h3 {
  margin-top: 0;
  color: #1e293b;
  font-size: 1.5rem;
  font-weight: 700;
  position: relative;
  padding-bottom: 0.5rem;
}

.modal-content h3::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #1976D2, #42A5F5);
  border-radius: 3px;
}

.modal-content p {
  color: #475569;
  margin-bottom: 1.5rem;
  font-size: 1rem;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.cancel-btn {
  padding: 0.7rem 1.4rem;
  border: 1px solid #e2e8f0;
  background-color: #f8fafc;
  color: #334155;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.25s ease;
}

.cancel-btn:hover {
  background-color: #f1f5f9;
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.confirm-btn {
  padding: 0.7rem 1.6rem;
  border: none;
  background: linear-gradient(135deg, #f44336, #e53935);
  color: white;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.25s ease;
  box-shadow: 0 2px 5px rgba(244, 67, 54, 0.3);
}

.confirm-btn:hover {
  background: linear-gradient(135deg, #e53935, #d32f2f);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(244, 67, 54, 0.4);
}

/* Menu mobile */
.mobile-menu-toggle {
  display: none;
  cursor: pointer;
  padding: 0.7rem;
  margin-right: 0.6rem;
  font-size: 1.25rem;
  color: #ffffff;
  border-radius: 10px;
  transition: all 0.25s ease;
  background-color: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.mobile-menu-toggle:hover {
  background-color: rgba(255, 255, 255, 0.25);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.mobile-menu {
  display: none;
  position: fixed;
  top: 72px;
  left: 0;
  width: 100%;
  height: calc(100vh - 72px);
  background: linear-gradient(180deg, #1a237e, #1565c0);
  z-index: 999;
  transform: translateX(-100%);
  transition: transform 0.4s cubic-bezier(0.21, 1.02, 0.73, 1);
  overflow-y: auto;
  box-shadow: 2px 0 15px rgba(0, 0, 0, 0.2);
}

.mobile-menu.is-open {
  transform: translateX(0);
  animation: slideIn 0.5s forwards cubic-bezier(0.21, 1.02, 0.73, 1);
}

@keyframes slideIn {
  0% { transform: translateX(-100%); }
  100% { transform: translateX(0); }
}

.mobile-links {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
}

.mobile-section {
  margin-bottom: 2rem;
  border-bottom: 1px solid rgba(226, 232, 240, 0.8);
  padding-bottom: 1rem;
}

.mobile-section:last-child {
  border-bottom: none;
}

.mobile-section-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: #475569;
  margin-bottom: 1rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  padding: 0 0.5rem;
  position: relative;
  display: flex;
  align-items: center;
}

.mobile-section-title::before {
  content: '';
  display: block;
  width: 4px;
  height: 16px;
  background: linear-gradient(to bottom, #1976D2, #42A5F5);
  margin-right: 0.5rem;
  border-radius: 2px;
}

.mobile-link {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.9rem 1.2rem;
  color: #334155;
  text-decoration: none;
  border-radius: 10px;
  transition: all 0.25s ease;
  font-size: 1rem;
  position: relative;
  font-weight: 500;
  margin-bottom: 0.4rem;
  border: 1px solid transparent;
}

.mobile-link:hover {
  background-color: rgba(25, 118, 210, 0.08);
  color: #1565C0;
  border-color: rgba(25, 118, 210, 0.1);
}

.mobile-link.active {
  background-color: rgba(25, 118, 210, 0.12);
  color: #1565C0;
  font-weight: 600;
  border-color: rgba(25, 118, 210, 0.2);
  box-shadow: 0 2px 8px rgba(25, 118, 210, 0.1);
}

.mobile-link i {
  font-size: 1.1rem;
  transition: transform 0.3s ease;
  color: #64748b;
}

.mobile-link:hover i,
.mobile-link.active i {
  color: #1976D2;
  transform: scale(1.1);
}

.mobile-badge {
  background: linear-gradient(135deg, #f44336, #ff5252);
  color: white;
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 9999px;
  margin-left: 0.5rem;
  font-weight: 700;
  box-shadow: 0 2px 5px rgba(244, 67, 54, 0.3);
}

/* Responsive */
@media (max-width: 1200px) {
  .navbar-links {
    gap: 1.5rem;
  }
  
  .nav-group {
    min-width: 140px;
  }
}

@media (max-width: 992px) {
  .navbar {
    padding: 0.6rem 1.2rem;
  }
  
  .navbar-links {
    display: none;
  }
  
  .mobile-menu-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  
  .mobile-menu {
    display: block;
  }
  
  .navbar-end {
    margin-left: auto;
  }
}

@media (max-width: 576px) {
  .navbar {
    padding: 0.5rem 1rem;
    height: 64px;
  }
  
  .mobile-menu {
    top: 64px;
    height: calc(100vh - 64px);
  }
  
  .brand-name {
    display: none;
  }
  
  .user-info {
    display: none;
  }
  
  .navbar-brand {
    min-width: auto;
  }
  
  .avatar {
    width: 34px;
    height: 34px;
  }
  
  .user-menu {
    padding: 0.4rem;
  }
}

/* Styles pour le dropdown */
.dropdown {
  position: relative;
}

.dropdown-trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
  padding: 0.5rem 0.8rem;
  border-radius: 6px;
  transition: all 0.25s ease;
}

.dropdown-trigger:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

.dropdown-trigger i {
  margin-left: 0.5rem;
  font-size: 0.7rem;
  transition: transform 0.3s ease;
  color: #bbdefb;
}

.dropdown-trigger:hover i {
  color: #ffffff;
}

/* Style amélioré pour le menu dropdown */
.dropdown-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  left: 0;
  background: #1565c0;
  min-width: 240px;
  border-radius: 10px;
  box-shadow: 0 15px 30px -5px rgba(0, 0, 0, 0.2), 0 8px 16px -8px rgba(0, 0, 0, 0.15);
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-5px);
  transition: all 0.3s cubic-bezier(0.21, 1.02, 0.73, 1);
  overflow: hidden;
  padding: 0;
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(8px);
  max-height: calc(100vh - 100px);
  overflow-y: auto;
  scrollbar-width: thin;
}

.dropdown-menu::-webkit-scrollbar {
  width: 4px;
}

.dropdown-menu::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.4);
  border-radius: 6px;
}

.dropdown-menu::-webkit-scrollbar-track {
  background: transparent;
}

.dropdown-menu.is-active {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  padding: 0.5rem;
}

.dropdown-menu .nav-link {
  padding: 0.8rem 1rem;
  border-left: 3px solid transparent;
  margin-bottom: 2px;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.dropdown-menu .nav-link::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, rgba(255, 255, 255, 0), rgba(66, 165, 245, 0.08), rgba(255, 255, 255, 0));
  transform: translateX(-100%);
  transition: transform 0.6s ease;
  z-index: -1;
}

.dropdown-menu .nav-link:hover {
  border-left-color: #42A5F5;
  background-color: rgba(25, 118, 210, 0.04);
  transform: none;
}

.dropdown-menu .nav-link:hover::before {
  transform: translateX(100%);
}

.dropdown-menu .nav-link.active {
  border-left-color: #1976D2;
  background-color: rgba(25, 118, 210, 0.08);
}

.dropdown-menu .nav-link.active::after {
  display: none;
}

/* Styles pour les dropdowns mobiles */
.mobile-dropdown-menu {
  max-height: 0;
  overflow: hidden;
  transition: max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1);
  padding: 0;
}

.mobile-dropdown-menu.is-active {
  max-height: 500px;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}

/* Adaptation des styles pour la version mobile */
@media (max-width: 992px) {
  .dropdown-menu {
    position: static;
    box-shadow: none;
    min-width: unset;
    margin-top: 0.5rem;
    border: none;
    background: transparent;
    max-height: none;
    overflow-y: visible;
  }
  
  .dropdown-menu.is-active {
    margin-bottom: 1rem;
  }
  
  .dropdown-menu .nav-link {
    padding: 0.7rem 0.8rem;
  }
}

/* Animation pour les icônes des dropdowns */
.dropdown-trigger i {
  transition: transform 0.3s ease, color 0.2s ease;
}

.dropdown-trigger:hover i {
  transform: translateY(-1px);
}

.dropdown .nav-group-title.dropdown-trigger i.fa-chevron-up,
.mobile-section-title.dropdown-trigger i.fa-chevron-up {
  transform: rotate(180deg);
  color: #1976D2;
}
</style>