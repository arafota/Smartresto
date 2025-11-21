<template>
  <nav class="navbar">
    <div class="navbar-container">
      <div class="navbar-brand">
        <router-link to="/dashboard" class="logo">
          <span class="logo-text">SmartResto</span>
        </router-link>
        <button @click="toggleMobileMenu" class="mobile-menu-toggle">
          <i class="fas" :class="mobileMenuOpen ? 'fa-times' : 'fa-bars'"></i>
        </button>
      </div>
      
      <div class="navbar-menu" :class="{ 'active': mobileMenuOpen }">
        <div class="navbar-start">
          <router-link to="/dashboard" class="navbar-item" active-class="active">
            <i class="fas fa-tachometer-alt"></i> Tableau de bord
          </router-link>
          <router-link to="/orders" class="navbar-item" active-class="active">
            <i class="fas fa-shopping-cart"></i> Commandes
          </router-link>
          <router-link to="/tenants" class="navbar-item" active-class="active">
            <i class="fas fa-building"></i> Tenants
          </router-link>
          <router-link to="/inventory" class="navbar-item" active-class="active">
            <i class="fas fa-warehouse"></i> Inventaire
          </router-link>
          <router-link to="/products" class="navbar-item" active-class="active">
            <i class="fas fa-box"></i> Produits
          </router-link>
          <router-link to="/loyalty-programs" class="navbar-item" active-class="active">
            <i class="fas fa-gift"></i> Programmes de Fidélité
          </router-link>
          <router-link to="/suppliers" class="navbar-item" active-class="active">
            <i class="fas fa-truck"></i> Fournisseurs
          </router-link>
          <router-link to="/customers" class="navbar-item" active-class="active">
            <i class="fas fa-users"></i> Clients
          </router-link>
          <router-link to="/employees" class="navbar-item" active-class="active">
            <i class="fas fa-user-tie"></i> Employés
          </router-link>
          <router-link to="/tables" class="navbar-item" active-class="active">
            <i class="fas fa-chair"></i> Tables
          </router-link>
          <router-link to="/reservations" class="navbar-item" active-class="active">
            <i class="fas fa-calendar-check"></i> Réservations
          </router-link>
          <router-link to="/reviews" class="navbar-item" active-class="active">
            <i class="fas fa-star"></i> Avis clients
          </router-link>
          <router-link to="/system-health" class="navbar-item" active-class="active">
            <i class="fas fa-heartbeat"></i> État du Système
          </router-link>
        </div>
        
        <div class="navbar-end">
          <div class="navbar-item has-dropdown" :class="{ 'is-active': userMenuOpen }">
            <div class="navbar-link" @click="toggleUserMenu">
              <div class="user-avatar">{{ userInitials }}</div>
              <span class="username">{{ user.name }}</span>
            </div>
            
            <div class="navbar-dropdown">
              <router-link to="/profile" class="dropdown-item">
                <i class="fas fa-user"></i> Profil
              </router-link>
              <router-link to="/settings" class="dropdown-item">
                <i class="fas fa-cog"></i> Paramètres
              </router-link>
              <hr class="dropdown-divider">
              <a @click="logout" class="dropdown-item">
                <i class="fas fa-sign-out-alt"></i> Déconnexion
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<script>
import authService from '@/services/auth.service';

export default {
  name: 'NavBar',
  data() {
    return {
      mobileMenuOpen: false,
      userMenuOpen: false
    };
  },
  computed: {
    user() {
      return authService.getCurrentUser() || { name: 'Utilisateur' };
    },
    userInitials() {
      if (!this.user || !this.user.name) return '?';
      return this.user.name
        .split(' ')
        .map(word => word.charAt(0).toUpperCase())
        .slice(0, 2)
        .join('');
    }
  },
  methods: {
    toggleMobileMenu() {
      this.mobileMenuOpen = !this.mobileMenuOpen;
      if (this.mobileMenuOpen) {
        this.userMenuOpen = false;
      }
    },
    toggleUserMenu() {
      this.userMenuOpen = !this.userMenuOpen;
    },
    closeMenus() {
      this.mobileMenuOpen = false;
      this.userMenuOpen = false;
    },
    async logout() {
      try {
        await authService.logout();
        this.$router.push('/login');
      } catch (error) {
        console.error('Erreur lors de la déconnexion:', error);
      }
    }
  },
  watch: {
    '$route'() {
      // Fermer les menus à chaque changement de route
      this.closeMenus();
    }
  },
  mounted() {
    // Fermer les menus lors d'un clic à l'extérieur
    document.addEventListener('click', (event) => {
      const target = event.target;
      const isNavbarMenu = target.closest('.navbar-menu') !== null;
      const isNavbarToggle = target.closest('.mobile-menu-toggle') !== null;
      const isUserMenuToggle = target.closest('.navbar-link') !== null;
      
      if (!isNavbarMenu && !isNavbarToggle && !isUserMenuToggle) {
        this.closeMenus();
      }
    });
  },
  beforeUnmount() {
    document.removeEventListener('click', this.closeMenus);
  }
};
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #fff;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
}

.navbar-container {
  display: flex;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
  max-width: 1400px;
  margin: 0 auto;
}

.navbar-brand {
  display: flex;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  color: #3b82f6;
  text-decoration: none;
  transition: color 0.3s ease;
}

.logo:hover {
  color: #2563eb;
}

.logo-text {
  background: linear-gradient(45deg, #3b82f6, #2563eb);
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  position: relative;
}

.navbar-menu {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-grow: 1;
  margin-left: 20px;
}

.navbar-start, .navbar-end {
  display: flex;
  align-items: center;
}

.navbar-item {
  padding: 0 15px;
  height: 60px;
  display: flex;
  align-items: center;
  color: #4b5563;
  text-decoration: none;
  transition: all 0.2s;
  position: relative;
  font-weight: 500;
}

.navbar-item i {
  margin-right: 8px;
  transition: transform 0.2s ease;
}

.navbar-item:hover i {
  transform: scale(1.2);
}

.navbar-item:hover {
  background-color: #f3f4f6;
  color: #2563eb;
}

.navbar-item.active {
  color: #2563eb;
  font-weight: 600;
  border-bottom: 3px solid #2563eb;
}

/* Style spécial pour le lien des avis */
.navbar-item[to="/reviews"] {
  position: relative;
  overflow: hidden;
}

.navbar-item[to="/reviews"]::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.1));
  transform: translateY(100%);
  transition: transform 0.3s ease;
  z-index: -1;
}

.navbar-item[to="/reviews"]:hover::before {
  transform: translateY(0);
}

.navbar-item[to="/reviews"] i {
  color: #f59e0b;
}

.navbar-item[to="/reviews"]::after {
  content: 'New';
  position: absolute;
  top: 10px;
  right: 5px;
  background-color: #ef4444;
  color: white;
  font-size: 0.6rem;
  padding: 2px 6px;
  border-radius: 10px;
  font-weight: bold;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.1); }
  100% { transform: scale(1); }
}

.has-dropdown {
  position: relative;
}

.navbar-link {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0 15px;
  height: 60px;
  transition: background-color 0.3s ease;
}

.navbar-link:hover {
  background-color: #f3f4f6;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6, #2563eb);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 10px;
  font-weight: bold;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
  transition: transform 0.3s ease;
}

.navbar-link:hover .user-avatar {
  transform: scale(1.1);
}

.username {
  max-width: 120px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-weight: 500;
}

.navbar-dropdown {
  position: absolute;
  right: 0;
  top: 60px;
  background-color: #fff;
  border-radius: 0 0 4px 4px;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
  min-width: 200px;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-10px);
  transition: all 0.3s ease;
}

.has-dropdown.is-active .navbar-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-item {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  color: #4b5563;
  text-decoration: none;
  transition: background-color 0.2s;
}

.dropdown-item i {
  margin-right: 10px;
  color: #6b7280;
  width: 16px;
  text-align: center;
}

.dropdown-item:hover {
  background-color: #f3f4f6;
  color: #2563eb;
}

.dropdown-item:hover i {
  color: #2563eb;
}

.dropdown-divider {
  margin: 8px 0;
  border: none;
  border-top: 1px solid #e5e7eb;
}

.mobile-menu-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.5rem;
  color: #4b5563;
  cursor: pointer;
}

@media (max-width: 1024px) {
  .mobile-menu-toggle {
    display: block;
  }
  
  .navbar-menu {
    position: fixed;
    top: 60px;
    left: 0;
    width: 100%;
    height: calc(100vh - 60px);
    background-color: #fff;
    flex-direction: column;
    padding: 20px;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    overflow-y: auto;
    box-shadow: 2px 0 10px rgba(0, 0, 0, 0.1);
  }
  
  .navbar-menu.active {
    transform: translateX(0);
  }
  
  .navbar-start, .navbar-end {
    flex-direction: column;
    width: 100%;
  }
  
  .navbar-item {
    width: 100%;
    height: 50px;
    padding: 0 10px;
    margin-bottom: 5px;
    border-radius: 4px;
  }
  
  .navbar-item.active {
    border-bottom: none;
    background-color: #ebf5ff;
  }
  
  .navbar-end {
    margin-top: 20px;
    border-top: 1px solid #e5e7eb;
    padding-top: 20px;
  }
  
  .has-dropdown {
    width: 100%;
  }
  
  .navbar-link {
    width: 100%;
    padding: 0 10px;
    border-radius: 4px;
  }
  
  .navbar-dropdown {
    position: static;
    box-shadow: none;
    opacity: 1;
    visibility: visible;
    transform: none;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
  }
  
  .has-dropdown.is-active .navbar-dropdown {
    max-height: 300px;
  }
}
</style> 