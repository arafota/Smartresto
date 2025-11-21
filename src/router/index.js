import { createRouter, createWebHistory } from 'vue-router'
import { 
  RegisterLogin, 
  Home, 
  Dashboard, 
  RestaurantsPage, 
  TenantDetailPage, 
  NotFound,
  CustomersPage,
  EmployeesPage,
  TablesPage,
  InventoryPage,
  OrdersPage,
  CategoriesPage,
  ProductsPage,
  MenuSectionsPage,
  MenuItemsPage,
  PredictionPage,
  SuppliersPage,
  KitchenStationsPage,
  PromotionsPage,
  TenantsPage,
  SystemHealthPage,
  ReviewsPage,
  Productpage,
  StockPage
} from '../pages';
import authService from '@/services/auth.service';
import OrderDetailPage from '@/pages/OrderDetailPage.vue';
import OrderItemsPage from '@/pages/OrderItemsPage.vue';
import MenuPage from '@/pages/MenuPage.vue';
import LoyaltyProgramsPage from '@/pages/LoyaltyProgramsPage.vue';
import DiagnosticPage from '@/views/DiagnosticPage.vue';
import ReservationPage from '@/pages/ReservationPage.vue';

// Constantes de configuration (remplace les variables d'environnement)
const VUE_APP_MOCK_API = 'true'; // Mode démo activé pour simplifier le développement
const VUE_APP_API_BASE_URL = 'http://localhost:8000/api';

// Pour debugging - vérifier que les pages sont bien importées
console.log('Pages importées:', {
  Home, 
  Dashboard, 
  RestaurantsPage, 
  CustomersPage,
  SuppliersPage,
  KitchenStationsPage
});

// Log spécifique pour la page des fournisseurs
console.log('SuppliersPage component:', SuppliersPage);

// Configuration du mode démo
const DEMO_MODE = VUE_APP_MOCK_API === 'true';
console.log('Mode DEMO:', DEMO_MODE ? 'Activé' : 'Désactivé');
console.log('API URL:', VUE_APP_API_BASE_URL);

// Layout authentifié (utilisé comme commentaire pour référence future)
// const AuthLayout = {
//   template: '<router-view></router-view>'
// }

// Configuration des routes
const routes = [
  {
    path: '/',
    name: 'Root',
    redirect: '/login'
  },
  
  // Routes publiques
  {
    path: '/login',
    name: 'Login',
    component: RegisterLogin,
    meta: { hideNavbar: true, guest: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterLogin,
    meta: { hideNavbar: true, guest: true }
  },
  
  // Routes authentifiées
  {
    path: '/dashboard',
    name: 'Dashboard',
    component: Dashboard,
    meta: { requiresAuth: true }
  },
  {
    path: '/system-health',
    name: 'SystemHealth',
    component: SystemHealthPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/restaurants',
    name: 'Restaurants',
    component: RestaurantsPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/orders',
    name: 'Orders',
    component: OrdersPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/order-items',
    name: 'OrderItems',
    component: OrderItemsPage,
    meta: {
      requiresAuth: true,
      title: 'Articles de commande'
    }
  },
  {
    path: '/reservations',
    name: 'Reservations',
    component: ReservationPage,
    meta: {
      requiresAuth: true,
      title: 'Réservations'
    }
  },
  {
    path: '/inventory',
    name: 'Inventory',
    component: InventoryPage,
    meta: { requiresAuth: true }
  },
 
  {
    path: '/predictions',
    name: 'Predictions',
    component: PredictionPage,
    meta: { requiresAuth: true }
  },
  {
    path: '/home',
    name: 'Home',
    component: Home,
    meta: { title: 'Accueil' }
  },
  {
    path: '/customers',
    name: 'Customers',
    component: CustomersPage,
    meta: { title: 'Clients' }
  },
  {
    path: '/clients',
    redirect: '/customers'
  },
  {
    path: '/employees',
    name: 'Employees',
    component: EmployeesPage,
    meta: { title: 'Employés' }
  },
  {
    path: '/employes',
    redirect: '/employees'
  },
  {
    path: '/tables',
    name: 'Tables',
    component: TablesPage,
    meta: { title: 'Tables' }
  },
  {
    path: '/categories',
    name: 'Categories',
    component: CategoriesPage,
    meta: { title: 'Catégories' }
  },
  {
    path: '/products',
    name: 'Products',
    component: ProductsPage,
    meta: { title: 'Produits' }
  },
  {
    path: '/product',
    name: 'Product',
    component: Productpage,
    meta: { title: 'Produit' }
  },
  {
    path: '/produits',
    redirect: '/products'
  },
  {
    path: '/produit',
    redirect: '/product'
  },
  {
    path: '/suppliers',
    name: 'Suppliers',
    component: SuppliersPage,
    meta: { title: 'Fournisseurs' }
  },
  {
    path: '/stock',
    name: 'Stock',
    component: StockPage,
    meta: { 
      requiresAuth: true,
      title: 'Gestion du Stock'
    }
  },
  {
    path: '/menu',
    redirect: '/MenuPage'
  },
  {
    path: '/menu-sections',
    name: 'MenuSections',
    component: MenuSectionsPage,
    meta: {
      requiresAuth: true,
      title: 'Sections du Menu'
    }
  },
  {
    path: '/menu-items',
    name: 'MenuItems',
    component: MenuItemsPage,
    meta: { title: 'Articles du menu' }
  },
  {
    path: '/restaurants/:id',
    name: 'RestaurantDetail',
    component: TenantDetailPage,
    props: route => ({ id: parseInt(route.params.id) || route.params.id }),
    meta: { title: 'Détail du restaurant' }
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: OrderDetailPage,
    props: true
  },
  {
    path: '/kitchen-stations',
    name: 'KitchenStations',
    component: KitchenStationsPage,
    meta: {
      requiresAuth: true,
      title: 'Stations de Cuisine'
    }
  },
  {
    path: '/MenuPage',
    name: 'MenuPage',
    component: MenuPage,
    meta: { title: 'Menu' }
  },
  {
    path: '/loyalty-programs',
    name: 'loyalty-programs',
    component: LoyaltyProgramsPage,
    meta: {
      requiresAuth: true,
      title: 'Programmes de fidélité'
    }
  },
  {
    path: '/promotions',
    name: 'Promotions',
    component: PromotionsPage,
    meta: {
      requiresAuth: true,
      title: 'Promotions'
    }
  },
  {
    path: '/diagnostic',
    name: 'Diagnostic',
    component: DiagnosticPage,
    meta: {
      requiresAuth: true,
      title: 'Diagnostic API'
    }
  },
  {
    path: '/tenants',
    name: 'Tenants',
    component: TenantsPage,
    meta: { 
      requiresAuth: true,
      requiresAdmin: true,
      title: 'Gestion des tenants'
    }
  },
  {
    path: '/reviews',
    name: 'Reviews',
    component: ReviewsPage,
    meta: { 
      requiresAuth: true,
      title: 'Avis'
    }
  },
  
  // Route 404
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { hideNavbar: true }
  },

  // Routes spéciales
  
];

// Création du router
const router = createRouter({
  history: createWebHistory(),
  routes
});

// Navigation guard global
router.beforeEach((to, from, next) => {
  // Éviter les rafraîchissements en cascade
  if (to.path === from.path && to.query.redirect) {
    return next(false);
  }

  // Debug - Afficher les métadonnées pour mieux comprendre le problème
  console.log('Route demandée:', to.path);
  console.log('Métadonnées de la route:', to.meta);
  
  // Vérifier si requiresAuth existe avant de l'utiliser
  const requiresAuth = to.matched.some(record => record.meta && record.meta.requiresAuth === true);
  const requiresAdmin = to.matched.some(record => record.meta && record.meta.requiresAdmin === true);
  const isAuthRoute = to.matched.some(record => record.meta && record.meta.guest === true);
  const isAuthenticated = !!localStorage.getItem('token');
  
  // Récupérer l'utilisateur depuis le localStorage
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = user.role === 'admin';
  
  // Log de débogage plus clair
  console.log('État d\'authentification:', isAuthenticated ? 'Connecté' : 'Non connecté');
  console.log(`Page demandée: ${to.path}, requiresAuth: ${requiresAuth ? 'Oui' : 'Non'}, requiresAdmin: ${requiresAdmin ? 'Oui' : 'Non'}`);
  
  // Mise à jour du titre de la page
  document.title = to.meta.title ? `SmartResto - ${to.meta.title}` : 'SmartResto';
  
  console.log('Navigation vers:', to.fullPath);
  
  if (DEMO_MODE && !isAuthenticated && !isAuthRoute) {
    console.log('Mode démo activé - Création automatique d\'un compte de démo');
    const demoToken = btoa(`demo-token-${Date.now()}`);
    localStorage.setItem('token', demoToken);
    localStorage.setItem('user', JSON.stringify({
      id: 1,
      name: 'Utilisateur Demo',
      email: 'demo@example.com',
      role: 'admin'
    }));
    authService.setAuthHeader(demoToken);
    next();
    return;
  }

  // Vérifier si l'utilisateur est authentifié pour les routes protégées
  if (requiresAuth && !isAuthenticated) {
    next('/login');
    return;
  }

  // Vérifier si l'utilisateur est admin pour les routes admin
  if (requiresAdmin && !isAdmin) {
    next('/dashboard');
    return;
  }
  
  next();
});

export default router 