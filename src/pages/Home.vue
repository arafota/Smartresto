<template>
  <div class="home">
    <div class="hero">
      <div class="hero-content">
        <h1>SmartResto</h1>
        <p class="hero-subtitle">Gérez votre restaurant intelligemment</p>
        <div class="hero-stats">
          <div class="stat-item">
            <span class="stat-value">+30%</span>
            <span class="stat-label">Efficacité</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">-20%</span>
            <span class="stat-label">Gaspillage</span>
          </div>
          <div class="stat-item">
            <span class="stat-value">+25%</span>
            <span class="stat-label">Clients satisfaits</span>
          </div>
        </div>
        <div class="hero-actions">
          <router-link to="/dashboard" class="btn-primary">
            <i class="fas fa-chart-line"></i> Tableau de bord
          </router-link>
          <router-link to="/suppliers" class="btn-secondary">
            <i class="fas fa-truck"></i> Fournisseurs
          </router-link>
        </div>
      </div>
      <div class="hero-image">
        <img src="@/assets/restaurant.jpg" alt="Restaurant Management" />
      </div>
    </div>
    
    <div class="features">
      <h2>Fonctionnalités principales</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon"><i class="fas fa-utensils"></i></div>
          <h3>Gestion des commandes</h3>
          <p>Suivez toutes vos commandes en temps réel et optimisez votre service.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><i class="fas fa-warehouse"></i></div>
          <h3>Gestion des stocks</h3>
          <p>Contrôlez votre inventaire avec précision et évitez les ruptures.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><i class="fas fa-truck"></i></div>
          <h3>Gestion des fournisseurs</h3>
          <p>Centralisez vos relations avec les fournisseurs et gérez vos approvisionnements.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon"><i class="fas fa-chart-pie"></i></div>
          <h3>Analyses et rapports</h3>
          <p>Visualisez vos performances et prenez des décisions éclairées.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
// Désactiver l'avertissement eslint pour le nom du composant
/* eslint-disable vue/multi-word-component-names */
import pageLifecycle from '@/mixins/page-lifecycle';
import { ref } from 'vue';

export default {
  name: 'Home',
  mixins: [pageLifecycle],
  setup() {
    const pageInitialized = ref(false);
    
    const initializePageData = () => {
      console.log('Home: initializePageData called');
      if (!pageInitialized.value) {
        console.log('Home: Initializing for the first time');
        pageInitialized.value = true;
      }
    };
    
    const refreshPageData = () => {
      console.log('Home: refreshPageData called');
    };
    
    const resetPageData = () => {
      console.log('Home: resetPageData called');
      pageInitialized.value = false;
    };
    
    return {
      pageInitialized,
      initializePageData,
      refreshPageData,
      resetPageData
    };
  }
};
</script>

<style scoped>
.home {
  background-color: #ffffff;
}

.hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  padding: 6rem 2rem;
  background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%);
  color: white;
  position: relative;
  overflow: hidden;
}

.hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('@/assets/pattern.svg');
  opacity: 0.1;
  animation: float 20s linear infinite;
}

@keyframes float {
  0% { background-position: 0 0; }
  100% { background-position: 100% 100%; }
}

.hero-content {
  display: flex;
  flex-direction: column;
  justify-content: center;
  z-index: 1;
}

.hero h1 {
  font-size: 4rem;
  font-weight: 800;
  margin-bottom: 1.5rem;
  background: linear-gradient(to right, #ffffff, #e3f2fd);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.hero-subtitle {
  font-size: 1.5rem;
  opacity: 0.9;
  margin-bottom: 3rem;
}

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 2rem;
  margin-bottom: 2.5rem;
}

.stat-item {
  text-align: center;
  padding: 1.5rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  backdrop-filter: blur(10px);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.stat-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

.stat-value {
  display: block;
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.stat-label {
  font-size: 0.9rem;
  opacity: 0.8;
}

.hero-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
}

.btn-primary, .btn-secondary {
  padding: 1rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1.1rem;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  text-decoration: none;
}

.btn-primary {
  background: white;
  color: #1a237e;
  border: none;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: white;
  border: 2px solid white;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.2);
  transform: translateY(-2px);
}

.hero-image {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hero-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  transition: transform 0.5s ease;
}

.hero-image img:hover {
  transform: scale(1.03);
}

.features {
  padding: 8rem 2rem;
  background: #f8fafc;
}

.features h2 {
  text-align: center;
  font-size: 2.5rem;
  color: #1a237e;
  margin-bottom: 4rem;
  font-weight: 700;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 2rem;
  max-width: 1200px;
  margin: 0 auto;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);
}

.feature-card:hover {
  transform: translateY(-10px);
  box-shadow: 0 20px 30px rgba(0, 0, 0, 0.1);
}

.feature-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1.5rem;
  background: linear-gradient(135deg, #1a237e 0%, #0d47a1 100%);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.5rem;
  transition: transform 0.3s ease;
}

.feature-card:hover .feature-icon {
  transform: scale(1.1);
}

.feature-card h3 {
  color: #1a237e;
  font-size: 1.25rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.feature-card p {
  color: #64748b;
  line-height: 1.6;
}

@media (max-width: 1024px) {
  .hero {
    grid-template-columns: 1fr;
    text-align: center;
    padding: 4rem 1rem;
  }

  .hero-stats {
    justify-content: center;
  }
  
  .hero-actions {
    justify-content: center;
  }

  .hero-image {
    order: -1;
    margin-bottom: 2rem;
  }
}

@media (max-width: 768px) {
  .hero h1 {
    font-size: 3rem;
  }

  .hero-subtitle {
    font-size: 1.25rem;
  }

  .features h2 {
    font-size: 2rem;
  }
  
  .hero-actions {
    flex-direction: column;
    align-items: center;
  }
  
  .btn-primary, .btn-secondary {
    width: 100%;
    justify-content: center;
  }
}
</style> 