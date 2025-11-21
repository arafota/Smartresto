<template>
  <div class="promotions-page">
    <!-- Barre de progression de chargement -->
    <div class="progress-loader" v-if="loading">
      <div class="progress-bar-loader"></div>
    </div>

    <div class="page-header">
      <h1>Promotions et Codes Promo</h1>
      <div class="actions">
        <div class="search-wrapper">
          <i class="fas fa-search"></i>
          <input type="text" v-model="searchQuery" placeholder="Rechercher une promotion" class="search-input" />
          <span class="clear-search" v-if="searchQuery" @click="searchQuery = ''">
            <i class="fas fa-times"></i>
          </span>
        </div>
        <button class="btn-primary" @click="showAddModal = true">
          <i class="fas fa-plus"></i> Ajouter une promotion
        </button>
      </div>
    </div>

    <!-- Notifications -->
    <div v-if="notification" :class="['notification', notification.type]">
      <i :class="getNotificationIcon()"></i>
      {{ notification.message }}
      <button class="close-notification" @click="closeNotification">
        <i class="fas fa-times"></i>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-container">
      <div class="spinner"></div>
      <p>Chargement des promotions...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <i class="fas fa-exclamation-circle fa-3x"></i>
      <p>{{ error }}</p>
      <button @click="loadPromotions" class="btn-retry">
        <i class="fas fa-sync"></i>
        Réessayer
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="promotions.length === 0 && (!showPromotionsList || error)" class="empty-state">
      <i class="fas fa-percentage fa-3x"></i>
      <p v-if="error">{{ error }}</p>
      <p v-else>Bienvenue dans la gestion des promotions</p>
      <div v-if="!error" class="empty-state-buttons">
        <button @click="togglePromotionsList" class="btn-primary">
          <i class="fas fa-eye"></i> Afficher les promotions
        </button>
        <button @click="showAddModal = true" class="btn-primary">
          <i class="fas fa-plus"></i> Créer une promotion
        </button>
      </div>
      <button v-else @click="loadPromotions(true)" class="btn-retry">
        <i class="fas fa-sync"></i>
        Réessayer
      </button>
    </div>

    <!-- Liste des promotions -->
    <div v-else class="promotions-actions">
      <div class="action-buttons-container">
        <button @click="togglePromotionsList" class="btn-toggle">
          <i class="fas" :class="showPromotionsList ? 'fa-eye-slash' : 'fa-eye'"></i>
          {{ showPromotionsList ? 'Masquer la liste' : 'Afficher la liste' }}
        </button>
        <button @click="showAddModal = true" class="btn-primary">
          <i class="fas fa-plus"></i> Nouvelle promotion
        </button>
      </div>
      
      <div v-if="showPromotionsList" class="promotions-table-container">
        <table class="promotions-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Code</th>
              <th>Type</th>
              <th>Remise</th>
              <th>Période</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="promotion in filteredPromotions" :key="promotion.id">
              <td>{{ promotion.name }}</td>
              <td><code>{{ promotion.promotional_code || promotion.code }}</code></td>
              <td>{{ promotion.type || 'Standard' }}</td>
              <td>{{ getDiscountText(promotion) }}</td>
              <td>{{ formatDateRange(promotion.start_date, promotion.end_date) }}</td>
              <td>
                <span class="status-badge" :class="{ active: promotion.active }">
                  {{ promotion.active ? 'Active' : 'Inactive' }}
                </span>
              </td>
              <td class="actions-cell">
                <button @click="viewUsage(promotion)" class="btn-icon" title="Statistiques">
                  <i class="fas fa-chart-bar"></i>
                </button>
                <button @click="editPromotion(promotion)" class="btn-icon" title="Modifier">
                  <i class="fas fa-edit"></i>
                </button>
                <button @click="confirmDeletePromotion(promotion)" class="btn-icon btn-danger" title="Supprimer">
                  <i class="fas fa-trash"></i>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- Grid des promotions (masqué maintenant) -->
    <div v-if="false" class="promotions-grid">
      <div v-for="promotion in filteredPromotions" :key="promotion.id" class="promotion-card">
        <div class="promotion-header" :style="{ 'background-color': getPromotionColor(promotion.name) }">
          <span class="promotion-status" :class="{ active: promotion.active }">
            {{ promotion.active ? 'Active' : 'Inactive' }}
          </span>
          <h3 class="promotion-name">{{ promotion.name }}</h3>
          <p class="promotion-code">{{ promotion.promotional_code || promotion.code }}</p>
        </div>
        
        <div class="promotion-body">
          <div class="promotion-detail">
            <i class="fas fa-tag"></i>
            <span>{{ getDiscountText(promotion) }}</span>
          </div>
          
          <div class="promotion-detail">
            <i class="fas fa-calendar-alt"></i>
            <span>{{ formatDateRange(promotion.start_date, promotion.end_date) }}</span>
          </div>
          
          <div class="promotion-detail">
            <i class="fas fa-users"></i>
            <span>{{ getUsageLimitText(promotion) }}</span>
          </div>
          
          <div class="promotion-description">
            {{ promotion.description }}
          </div>
        </div>
        
        <div class="promotion-footer">
          <button @click="viewUsage(promotion)" class="btn-outline">
            <i class="fas fa-chart-bar"></i> Statistiques
          </button>
          <div class="action-buttons">
            <button @click="editPromotion(promotion)" class="btn-icon">
              <i class="fas fa-edit"></i>
            </button>
            <button @click="confirmDeletePromotion(promotion)" class="btn-icon btn-danger">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Modals -->
    <!-- Add/Edit Promotion Modal -->
    <div v-if="showAddModal || showEditModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditModal ? 'Modifier la promotion' : 'Ajouter une promotion' }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="showEditModal ? updatePromotion() : addPromotion()">
            <div class="form-fieldset">
              <legend>Informations générales</legend>
              <div class="form-group">
                <label for="name">Nom de la promotion *</label>
                <input 
                  type="text" 
                  id="name" 
                  v-model="promotionForm.name" 
                  required 
                  placeholder="Ex: Promotion spéciale été"
                />
                <span class="field-help">Donnez un nom clair et descriptif à votre promotion</span>
              </div>
              
              <div class="form-group">
                <label for="code">Code promo *</label>
                <input 
                  type="text" 
                  id="code" 
                  v-model="promotionForm.promotional_code" 
                  required 
                  placeholder="Ex: SUMMER2023"
                  pattern="^[A-Z0-9_-]{3,20}$"
                />
                <span class="field-help">Code en majuscules, 3-20 caractères (lettres, chiffres, tirets)</span>
              </div>
              
              <div class="form-group">
                <label for="description">Description</label>
                <textarea 
                  id="description" 
                  v-model="promotionForm.description" 
                  placeholder="Description de la promotion"
                  rows="3"
                ></textarea>
              </div>
              
              <div class="form-group">
                <label for="type">Type de promotion *</label>
                <select id="type" v-model="promotionForm.type" required>
                  <option value="standard">Standard</option>
                  <option value="seasonal">Saisonnière</option>
                  <option value="welcome">Bienvenue</option>
                  <option value="loyalty">Fidélité</option>
                  <option value="flash">Flash</option>
                </select>
              </div>
              
              <div class="form-group" v-if="showTenantField">
                <label for="tenant_id">ID du tenant *</label>
                <select 
                  id="tenant_id" 
                  v-model="promotionForm.tenant_id" 
                  required
                >
                  <option v-for="tenant in validTenants" :key="tenant.id" :value="tenant.id">
                    {{ tenant.name || tenant.id }}
                  </option>
                </select>
                <span class="field-help" v-if="errors.tenant_id">{{ errors.tenant_id[0] }}</span>
                <span class="field-help" v-else>Sélectionnez un tenant valide</span>
              </div>

              <div class="form-group">
                <label for="coordinates">Coordonnées *</label>
                <input 
                  type="text" 
                  id="coordinates" 
                  v-model="promotionForm.coordinates" 
                  required 
                  placeholder="Ex: 48.8566, 2.3522"
                  pattern="^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$"
                />
                <span class="field-help" v-if="errors.coordinates">{{ errors.coordinates[0] }}</span>
                <span class="field-help" v-else>Entrez les coordonnées au format latitude, longitude (ex: 48.8566, 2.3522)</span>
              </div>
            </div>
            
            <div class="form-fieldset">
              <legend>Détails de la remise</legend>
              <div class="form-row">
                <div class="form-group">
                  <label for="discount_type">Type de remise *</label>
                  <select id="discount_type" v-model="promotionForm.discount_type" required>
                    <option value="percentage">Pourcentage (%)</option>
                    <option value="fixed">Montant fixe</option>
                    <option value="free_shipping">Livraison gratuite</option>
                    <option value="buy_x_get_y">Achetez X, obtenez Y</option>
                  </select>
                </div>
                
                <div class="form-group" v-if="promotionForm.discount_type === 'percentage' || promotionForm.discount_type === 'fixed'">
                  <label for="discount_value">Valeur de la remise *</label>
                  <input 
                    type="number" 
                    id="discount_value" 
                    v-model="promotionForm.discount_value" 
                    min="0"
                    :step="promotionForm.discount_type === 'percentage' ? '0.01' : '1'"
                    :max="promotionForm.discount_type === 'percentage' ? 100 : null"
                    required
                  />
                  <span class="field-help" v-if="promotionForm.discount_type === 'percentage'">Entrez un pourcentage entre 0 et 100</span>
                  <span class="field-help" v-else>Entrez le montant de la remise</span>
                </div>
              </div>
              
              <div class="form-group">
                <label for="min_purchase">Achat minimum</label>
                <input 
                  type="number" 
                  id="min_purchase" 
                  v-model="promotionForm.min_purchase" 
                  min="0"
                  step="0.01"
                />
                <span class="field-help">Montant d'achat minimum pour appliquer la promotion (0 = aucun minimum)</span>
              </div>
            </div>
            
            <div class="form-fieldset">
              <legend>Période et conditions</legend>
              <div class="form-row">
                <div class="form-group">
                  <label for="start_date">Date de début *</label>
                  <input 
                    type="date" 
                    id="start_date" 
                    v-model="promotionForm.start_date" 
                    required
                  />
                </div>
                
                <div class="form-group">
                  <label for="end_date">Date de fin *</label>
                  <input 
                    type="date" 
                    id="end_date" 
                    v-model="promotionForm.end_date" 
                    required
                  />
                </div>
              </div>
              
              <div class="form-group">
                <label for="usage_limit">Limite d'utilisation</label>
                <input 
                  type="number" 
                  id="usage_limit" 
                  v-model="promotionForm.usage_limit" 
                  min="0"
                />
                <span class="field-help">Nombre maximum d'utilisations (vide = illimité)</span>
              </div>
              
              <div class="form-group">
                <label for="terms_conditions">Termes et conditions *</label>
                <textarea 
                  id="terms_conditions" 
                  v-model="promotionForm.terms_conditions" 
                  placeholder="Termes et conditions de la promotion"
                  rows="3"
                  required
                ></textarea>
              </div>
            </div>
            
            <div class="form-group">
              <label class="checkbox-label">
                <input type="checkbox" v-model="promotionForm.active" />
                <span>Promotion active</span>
              </label>
              <span class="field-help" v-if="promotionForm.active">Cette promotion sera immédiatement disponible</span>
              <span class="field-help" v-else>Cette promotion sera enregistrée mais inactive</span>
            </div>
            
            <div class="modal-footer">
              <button type="button" @click="closeModals" class="btn-outline">Annuler</button>
              <button type="submit" class="btn-primary">
                {{ showEditModal ? 'Mettre à jour' : 'Ajouter' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
    
    <!-- Usage Statistics Modal -->
    <div v-if="showUsageModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Statistiques d'utilisation: {{ selectedPromotion?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loadingUsage" class="loading-container">
            <div class="spinner"></div>
            <p>Chargement des statistiques...</p>
          </div>
          
          <div v-else-if="usageError" class="error-state">
            <i class="fas fa-exclamation-circle fa-3x"></i>
            <p>{{ usageError }}</p>
            <button @click="loadPromotionUsage(selectedPromotion.id)" class="btn-retry">
              <i class="fas fa-sync"></i>
              Réessayer
            </button>
          </div>
          
          <div v-else class="usage-stats">
            <div class="stats-summary">
              <div class="stat-card">
                <div class="stat-value">{{ usage?.total_uses || 0 }}</div>
                <div class="stat-label">Utilisations totales</div>
              </div>
              
              <div class="stat-card">
                <div class="stat-value">{{ formatCurrency(usage?.total_discount || 0) }}</div>
                <div class="stat-label">Montant total remisé</div>
              </div>
              
              <div class="stat-card">
                <div class="stat-value">{{ usage?.usage_limit_remaining !== null ? usage?.usage_limit_remaining : '∞' }}</div>
                <div class="stat-label">Utilisations restantes</div>
              </div>
            </div>
            
            <div class="usage-details" v-if="usage?.recent_uses?.length">
              <h3>Utilisations récentes</h3>
              <table class="usage-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Client</th>
                    <th>Commande</th>
                    <th>Montant remisé</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(use, index) in usage.recent_uses" :key="index">
                    <td>{{ formatDate(use.date) }}</td>
                    <td>{{ use.customer_name || 'Client anonyme' }}</td>
                    <td>{{ use.order_id ? '#' + use.order_id : '-' }}</td>
                    <td>{{ formatCurrency(use.discount_amount) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div class="modal-footer">
            <button @click="closeModals" class="btn-outline">Fermer</button>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <p>Êtes-vous sûr de vouloir supprimer la promotion "{{ selectedPromotion?.name }}"?</p>
          <p class="warning-text">Cette action est irréversible.</p>
          <div class="modal-footer">
            <button @click="closeModals" class="btn-outline">Annuler</button>
            <button @click="deletePromotion" class="btn-danger">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePageLifecycle } from '@/mixins/page-lifecycle';
import promotionService from '@/services/promotion.service';

// Utilisation du composable de cycle de vie de page
const { loading, error, notify } = usePageLifecycle();

// Variables réactives
const promotions = ref([]);
const searchQuery = ref('');
const notification = ref(null);

// État des modales
const showAddModal = ref(false);
const showEditModal = ref(false);
const showUsageModal = ref(false);
const showDeleteModal = ref(false);
const showTenantField = ref(true);
const showPromotionsList = ref(false);

// Données pour les statistiques d'utilisation
const loadingUsage = ref(false);
const usageError = ref(null);
const usage = ref(null);

// Promotion et formulaire
const selectedPromotion = ref(null);
const promotionForm = ref({
  name: '',
  promotional_code: '',
  description: '',
  discount_type: 'percentage',
  discount_value: 0,
  start_date: new Date().toISOString().split('T')[0],
  end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
  min_purchase: 0,
  usage_limit: null,
  active: true,
  tenant_id: 1,
  type: 'standard',
  terms_conditions: 'Conditions générales standard',
  coordinates: ''
});

const errors = ref({});
const validTenants = ref([]);

// Promotions filtrées
const filteredPromotions = computed(() => {
  if (!searchQuery.value) return promotions.value;
  
  const query = searchQuery.value.toLowerCase();
  return promotions.value.filter(promo => 
    promo.name.toLowerCase().includes(query) || 
    (promo.promotional_code || promo.code)?.toLowerCase().includes(query) || 
    promo.description?.toLowerCase().includes(query)
  );
});

// Charger les promotions depuis l'API
const loadPromotions = async (forceLoad = false) => {
  if (!forceLoad && promotions.value.length > 0) {
    return; // Ne pas recharger si les promotions sont déjà chargées et qu'on ne force pas le rechargement
  }
  
  try {
    const response = await promotionService.getPromotions();
    promotions.value = response.data || response;
  } catch (err) {
    console.error('Erreur lors du chargement des promotions:', err);
    error.value = 'Impossible de charger les promotions. Veuillez réessayer.';
  }
};

// Initialisation
onMounted(() => {
  // Charger les promotions au démarrage
  loadPromotions(true);
  // Afficher la liste par défaut
  showPromotionsList.value = true;
  // Charger les tenants valides
  loadValidTenants();
});

// Charger les tenants valides
const loadValidTenants = async () => {
  try {
    const response = await promotionService.getValidTenants();
    validTenants.value = response.data || response;
  } catch (err) {
    console.error('Erreur lors du chargement des tenants valides:', err);
    notify('Erreur lors du chargement des tenants valides. Utilisez un ID valide.', 'warning');
  }
};

// Ajouter une nouvelle promotion
const addPromotion = async () => {
  try {
    console.log('Début de la création de la promotion...');
    errors.value = {}; // Réinitialiser les erreurs
    const newPromotion = { ...promotionForm.value };
    
    console.log('Données du formulaire:', newPromotion);
    
    // Validation des champs requis
    const requiredFields = {
      name: 'Nom',
      promotional_code: 'Code promo',
      description: 'Description',
      type: 'Type',
      discount_type: 'Type de remise',
      discount_value: 'Valeur de la remise',
      start_date: 'Date de début',
      end_date: 'Date de fin',
      tenant_id: 'ID du tenant',
      terms_conditions: 'Termes et conditions',
      coordinates: 'Coordonnées'
    };

    // Vérifier les champs manquants
    for (const [field, label] of Object.entries(requiredFields)) {
      if (!newPromotion[field]) {
        errors.value[field] = [`Le champ ${label} est requis`];
      }
    }

    if (Object.keys(errors.value).length > 0) {
      console.error('Erreurs de validation:', errors.value);
      throw new Error('Veuillez remplir tous les champs obligatoires');
    }
    
    // Convertir les valeurs numériques
    newPromotion.discount_value = parseFloat(newPromotion.discount_value);
    newPromotion.min_purchase = parseFloat(newPromotion.min_purchase) || 0;
    newPromotion.usage_limit = newPromotion.usage_limit ? parseInt(newPromotion.usage_limit) : null;
    newPromotion.tenant_id = parseInt(newPromotion.tenant_id);
    
    // S'assurer que promotional_code est passé dans la requête
    if (newPromotion.code && !newPromotion.promotional_code) {
      newPromotion.promotional_code = newPromotion.code;
      delete newPromotion.code;
    }

    // Vérifier le format des coordonnées
    if (newPromotion.coordinates && !/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(newPromotion.coordinates)) {
      errors.value.coordinates = ["Le format des coordonnées est invalide. Utilisez 'latitude, longitude'"];
      throw new Error("Erreur de validation des coordonnées");
    }

    // Vérifier les dates
    const startDate = new Date(newPromotion.start_date);
    const endDate = new Date(newPromotion.end_date);
    if (startDate > endDate) {
      errors.value.end_date = ["La date de fin doit être postérieure à la date de début"];
      throw new Error("Erreur de validation des dates");
    }

    // Vérifier la valeur de la remise
    if (newPromotion.discount_type === 'percentage' && (newPromotion.discount_value < 0 || newPromotion.discount_value > 100)) {
      errors.value.discount_value = ["Le pourcentage doit être compris entre 0 et 100"];
      throw new Error("Erreur de validation de la remise");
    }
    
    console.log('Données validées, envoi au serveur:', newPromotion);
    const response = await promotionService.createPromotion(newPromotion);
    console.log('Réponse du serveur:', response);
    
    notify('Promotion créée avec succès!', 'success');
    resetPromotionForm();
    showAddModal.value = false;
    
    // Forcer le rechargement des promotions seulement si la liste est visible
    if (showPromotionsList.value) {
      await loadPromotions(true);
    }
  } catch (err) {
    console.error('Erreur détaillée:', err);
    if (err.response) {
      console.error('Réponse du serveur:', err.response.data);
      console.error('Status:', err.response.status);
      console.error('Headers:', err.response.headers);
    }
    
    if (err.response?.status === 422) {
      // Afficher les erreurs de validation
      errors.value = err.response.data.errors || {};
      let errorMessage = 'Erreurs de validation:';
      Object.keys(errors.value).forEach(key => {
        errorMessage += ` ${key}: ${errors.value[key].join(', ')}.`;
      });
      notify(errorMessage, 'error');
    } else {
      notify(err.message || 'Erreur lors de la création de la promotion.', 'error');
    }
  }
};

// Éditer une promotion
const editPromotion = (promotion) => {
  selectedPromotion.value = promotion;
  promotionForm.value = {
    name: promotion.name,
    promotional_code: promotion.promotional_code || promotion.code,
    description: promotion.description || '',
    discount_type: promotion.discount_type,
    discount_value: promotion.discount_value,
    start_date: promotion.start_date,
    end_date: promotion.end_date,
    min_purchase: promotion.min_purchase || 0,
    usage_limit: promotion.usage_limit,
    active: promotion.active,
    tenant_id: promotion.tenant_id,
    type: promotion.type || 'standard',
    terms_conditions: promotion.terms_conditions || 'Conditions générales standard',
    coordinates: promotion.coordinates || ''
  };
  showEditModal.value = true;
};

// Mettre à jour une promotion
const updatePromotion = async () => {
  try {
    errors.value = {}; // Réinitialiser les erreurs
    const updatedPromotion = { ...promotionForm.value };
    
    // Validation des champs requis
    const requiredFields = {
      name: 'Nom',
      promotional_code: 'Code promo',
      description: 'Description',
      type: 'Type',
      discount_type: 'Type de remise',
      discount_value: 'Valeur de la remise',
      start_date: 'Date de début',
      end_date: 'Date de fin',
      tenant_id: 'ID du tenant',
      terms_conditions: 'Termes et conditions',
      coordinates: 'Coordonnées'
    };

    // Vérifier les champs manquants
    for (const [field, label] of Object.entries(requiredFields)) {
      if (!updatedPromotion[field]) {
        errors.value[field] = [`Le champ ${label} est requis`];
      }
    }

    if (Object.keys(errors.value).length > 0) {
      throw new Error('Veuillez remplir tous les champs obligatoires');
    }
    
    // Convertir les valeurs numériques
    updatedPromotion.discount_value = parseFloat(updatedPromotion.discount_value);
    updatedPromotion.min_purchase = parseFloat(updatedPromotion.min_purchase) || 0;
    updatedPromotion.usage_limit = updatedPromotion.usage_limit ? parseInt(updatedPromotion.usage_limit) : null;
    updatedPromotion.tenant_id = parseInt(updatedPromotion.tenant_id);
    
    // Vérifier le format des coordonnées
    if (updatedPromotion.coordinates && !/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(updatedPromotion.coordinates)) {
      errors.value.coordinates = ["Le format des coordonnées est invalide. Utilisez 'latitude, longitude'"];
      throw new Error("Erreur de validation des coordonnées");
    }

    // Vérifier les dates
    const startDate = new Date(updatedPromotion.start_date);
    const endDate = new Date(updatedPromotion.end_date);
    if (startDate > endDate) {
      errors.value.end_date = ["La date de fin doit être postérieure à la date de début"];
      throw new Error("Erreur de validation des dates");
    }

    // Vérifier la valeur de la remise
    if (updatedPromotion.discount_type === 'percentage' && (updatedPromotion.discount_value < 0 || updatedPromotion.discount_value > 100)) {
      errors.value.discount_value = ["Le pourcentage doit être compris entre 0 et 100"];
      throw new Error("Erreur de validation de la remise");
    }

    const response = await promotionService.updatePromotion(selectedPromotion.value.id, updatedPromotion);
    
    // Mettre à jour la promotion dans la liste
    const index = promotions.value.findIndex(p => p.id === selectedPromotion.value.id);
    if (index !== -1) {
      promotions.value[index] = response;
    }
    
    notify('Promotion mise à jour avec succès!', 'success');
    showEditModal.value = false;
    resetPromotionForm();
  } catch (err) {
    console.error('Erreur lors de la mise à jour de la promotion:', err);
    if (err.response?.status === 422) {
      errors.value = err.response.data.errors || {};
      let errorMessage = 'Erreurs de validation:';
      Object.keys(errors.value).forEach(key => {
        errorMessage += ` ${key}: ${errors.value[key].join(', ')}.`;
      });
      notify(errorMessage, 'error');
    } else {
      notify(err.message || 'Erreur lors de la mise à jour de la promotion.', 'error');
    }
  }
};

// Confirmer la suppression d'une promotion
const confirmDeletePromotion = (promotion) => {
  selectedPromotion.value = promotion;
  showDeleteModal.value = true;
};

// Supprimer une promotion
const deletePromotion = async () => {
  try {
    await promotionService.deletePromotion(selectedPromotion.value.id);
    notify('Promotion supprimée avec succès!', 'success');
    showDeleteModal.value = false;
    
    // Forcer le rechargement des promotions seulement si la liste est visible
    if (showPromotionsList.value) {
      await loadPromotions(true);
    }
  } catch (err) {
    notify('Erreur lors de la suppression de la promotion.', 'error');
    console.error('Erreur suppression promotion:', err);
  }
};

// Voir les statistiques d'utilisation
const viewUsage = async (promotion) => {
  selectedPromotion.value = promotion;
  showUsageModal.value = true;
  await loadPromotionUsage(promotion.id);
};

// Charger les statistiques d'utilisation d'une promotion
const loadPromotionUsage = async (promotionId) => {
  loadingUsage.value = true;
  usageError.value = null;
  
  try {
    const response = await promotionService.getPromotionUsage(promotionId);
    usage.value = response.data || response;
  } catch (err) {
    usageError.value = 'Impossible de charger les statistiques d\'utilisation. Veuillez réessayer.';
    console.error('Erreur chargement statistiques:', err);
  } finally {
    loadingUsage.value = false;
  }
};

// Réinitialiser le formulaire
const resetPromotionForm = () => {
  promotionForm.value = {
    name: '',
    promotional_code: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 0,
    start_date: new Date().toISOString().split('T')[0],
    end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString().split('T')[0],
    min_purchase: 0,
    usage_limit: null,
    active: true,
    tenant_id: 1,
    type: 'standard',
    terms_conditions: 'Conditions générales standard',
    coordinates: ''
  };
};

// Fermer toutes les modales
const closeModals = () => {
  showAddModal.value = false;
  showEditModal.value = false;
  showUsageModal.value = false;
  showDeleteModal.value = false;
  selectedPromotion.value = null;
  resetPromotionForm();
};

// Fermer la notification
const closeNotification = () => {
  notification.value = null;
};

// Formater un montant en devise
const formatCurrency = (value) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

// Formater une date
const formatDate = (dateString) => {
  if (!dateString) return '-';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Formater une plage de dates
const formatDateRange = (startDate, endDate) => {
  if (!startDate && !endDate) return 'Pas de limite de dates';
  if (!startDate) return `Jusqu'au ${formatDate(endDate)}`;
  if (!endDate) return `À partir du ${formatDate(startDate)}`;
  
  return `Du ${formatDate(startDate)} au ${formatDate(endDate)}`;
};

// Obtenir le texte de remise
const getDiscountText = (promotion) => {
  if (!promotion) return '';
  
  switch (promotion.discount_type) {
    case 'percentage':
      return `${promotion.discount_value}% de réduction`;
    case 'fixed':
      return `${formatCurrency(promotion.discount_value)} de réduction`;
    case 'free_shipping':
      return 'Livraison gratuite';
    case 'buy_x_get_y':
      return 'Achetez X, obtenez Y';
    default:
      return 'Réduction';
  }
};

// Obtenir le texte de limite d'utilisation
const getUsageLimitText = (promotion) => {
  if (!promotion) return '';
  
  if (promotion.usage_limit === null || promotion.usage_limit === undefined) {
    return 'Utilisations illimitées';
  }
  
  return `Limité à ${promotion.usage_limit} utilisations`;
};

// Obtenir une couleur basée sur le nom de la promotion
const getPromotionColor = (name) => {
  if (!name) return '#3b82f6';
  
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const colors = [
    '#3b82f6', // bleu
    '#10b981', // vert
    '#f59e0b', // orange
    '#8b5cf6', // violet
    '#ef4444', // rouge
    '#ec4899', // rose
    '#0ea5e9', // bleu clair
    '#f97316'  // orange foncé
  ];
  
  return colors[Math.abs(hash) % colors.length];
};

// Obtenir l'icône pour la notification
const getNotificationIcon = () => {
  if (!notification.value) return '';
  
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle'
  };
  
  return icons[notification.value.type] || icons.info;
};

// Fonction pour gérer l'affichage de la liste des promotions
const togglePromotionsList = async () => {
  showPromotionsList.value = !showPromotionsList.value;
  
  // Si on affiche la liste et que les promotions ne sont pas chargées, on les charge
  if (showPromotionsList.value && promotions.value.length === 0) {
    await loadPromotions(true);
  }
};
</script>

<style scoped>
/* Styles généraux */
.promotions-page {
  padding: 20px;
  max-width: 1200px;
  margin: 80px auto 20px;  /* Augmentation de la marge supérieure pour éviter le chevauchement avec la navbar */
  position: relative;
}

/* Loader */
.progress-loader {
  position: fixed;
  top: 60px;  /* Ajusté pour commencer juste après la navbar */
  left: 0;
  width: 100%;
  height: 3px;
  z-index: 999;  /* Inférieur à la navbar pour ne pas la couvrir */
}

.progress-bar-loader {
  height: 100%;
  width: 0;
  background: linear-gradient(to right, #3b82f6, #10b981);
  animation: loading 2s infinite ease-in-out;
}

@keyframes loading {
  0% { width: 0; }
  50% { width: 70%; }
  100% { width: 100%; }
}

/* En-tête de page */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.page-header::after {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 4px;
  background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
}

.page-header h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #1e293b;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-header h1::before {
  content: '\f295';
  font-family: 'Font Awesome 5 Free';
  font-weight: 900;
  color: #3b82f6;
}

.actions {
  display: flex;
  gap: 16px;
  align-items: center;
}

/* Barre de recherche */
.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-wrapper i {
  position: absolute;
  left: 12px;
  color: #94a3b8;
}

.search-input {
  padding: 10px 16px 10px 40px;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  font-size: 1rem;
  width: 250px;
  transition: all 0.2s;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  outline: none;
}

.clear-search {
  position: absolute;
  right: 12px;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.2s;
}

.clear-search:hover {
  color: #475569;
}

/* Boutons */
.btn-primary {
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #2563eb;
}

.btn-outline {
  background-color: transparent;
  color: #475569;
  border: 1px solid #cbd5e1;
  border-radius: 6px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-outline:hover {
  background-color: #f1f5f9;
  border-color: #94a3b8;
}

.btn-danger {
  background-color: #ef4444;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
}

.btn-danger:hover {
  background-color: #dc2626;
}

.btn-icon {
  width: 36px;
  height: 36px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
  background-color: white;
  color: #64748b;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-icon:hover {
  background-color: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}

.btn-icon.btn-danger {
  background-color: white;
  color: #ef4444;
  border-color: #fecaca;
}

.btn-icon.btn-danger:hover {
  background-color: #fef2f2;
  color: #dc2626;
  border-color: #fca5a5;
}

.btn-retry {
  background-color: #3b82f6;
  color: white;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s;
  margin-top: 16px;
}

.btn-retry:hover {
  background-color: #2563eb;
}

/* États de chargement, d'erreur et vide */
.loading-container, .error-state, .empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  margin: 20px 0;
  min-height: 200px;
  text-align: center;
}

.loading-container p, .error-state p, .empty-state p {
  margin: 16px 0;
  color: #64748b;
  font-size: 1.1rem;
}

.error-state i, .empty-state i {
  color: #94a3b8;
}

.error-state i {
  color: #ef4444;
}

.spinner {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3b82f6;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Grille des promotions */
.promotions-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  margin-top: 20px;
}

/* Carte de promotion */
.promotion-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #f1f5f9;
  animation: fadeIn 0.3s ease-out;
  animation-fill-mode: both;
}

.promotion-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
}

.promotion-header {
  padding: 16px;
  color: white;
  position: relative;
}

.promotion-status {
  position: absolute;
  top: 16px;
  right: 16px;
  padding: 4px 8px;
  font-size: 0.8rem;
  border-radius: 10px;
  background-color: rgba(255, 255, 255, 0.2);
}

.promotion-status.active {
  background-color: rgba(16, 185, 129, 0.8);
}

.promotion-name {
  margin: 0 0 8px 0;
  font-size: 1.3rem;
  font-weight: 600;
}

.promotion-code {
  font-family: monospace;
  font-size: 1.2rem;
  margin: 0;
  letter-spacing: 0.5px;
}

.promotion-body {
  padding: 16px;
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.promotion-detail {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
}

.promotion-detail i {
  width: 20px;
  text-align: center;
}

.promotion-description {
  margin-top: 12px;
  color: #475569;
  font-size: 0.95rem;
  line-height: 1.5;
}

.promotion-footer {
  padding: 16px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-buttons {
  display: flex;
  gap: 8px;
}

/* Modales */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1001; /* Supérieur à la navbar pour apparaître par-dessus */
  padding-top: 60px; /* Espace supplémentaire en haut pour tenir compte de la navbar */
}

.modal-content {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  max-width: 600px;
  width: 95%;
  max-height: 80vh; /* Hauteur maximale réduite pour s'adapter à l'écran avec navbar */
  overflow-y: auto;
  margin: 20px 0; /* Marge pour éviter que la modal touche les bords de l'écran */
}

.modal-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.5rem;
  color: #1e293b;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #64748b;
}

.close-btn:hover {
  color: #334155;
}

.modal-body {
  padding: 20px;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

/* Formulaires */
.form-group {
  margin-bottom: 20px;
  position: relative;
}

.form-row {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
}

.form-row .form-group {
  flex: 1;
  margin-bottom: 0;
}

label {
  display: block;
  margin-bottom: 8px;
  color: #334155;
  font-weight: 500;
  font-size: 0.95rem;
}

input, select, textarea {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 1rem;
  transition: all 0.2s;
  background-color: #f8fafc;
  color: #1e293b;
}

input:focus, select:focus, textarea:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.2);
  outline: none;
  background-color: #fff;
}

textarea {
  min-height: 100px;
  resize: vertical;
}

select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%2364748b' width='18px' height='18px'%3E%3Cpath d='M7 10l5 5 5-5z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 12px center;
  padding-right: 40px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  padding: 8px 0;
}

.checkbox-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  border-radius: 4px;
  accent-color: #3b82f6;
}

.modal-body form {
  max-width: 100%;
}

/* Fields validation styling */
input:required, select:required, textarea:required {
  border-left: 3px solid #3b82f6;
}

input:invalid, select:invalid, textarea:invalid {
  border-left: 3px solid #ef4444;
}

/* Fieldset grouping */
.form-fieldset {
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;
  background-color: #f8fafc;
}

.form-fieldset legend {
  padding: 0 10px;
  font-weight: 600;
  color: #64748b;
  font-size: 1rem;
}

/* Help text and validation messages */
.field-help {
  display: block;
  margin-top: 6px;
  color: #64748b;
  font-size: 0.85rem;
}

.warning-text {
  color: #dc2626;
  font-style: italic;
}

/* Modal header enhancements */
.modal-header {
  position: relative;
  background: linear-gradient(to right, #3b82f6, #8b5cf6);
  color: white;
  padding: 20px 24px;
}

.modal-header h2 {
  color: white;
  font-size: 1.5rem;
  margin: 0;
  font-weight: 600;
}

.modal-header .close-btn {
  color: white;
  opacity: 0.8;
  transition: opacity 0.2s;
}

.modal-header .close-btn:hover {
  opacity: 1;
}

/* Modal body enhancements */
.modal-body {
  padding: 24px;
}

/* Modal footer enhancements */
.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f8fafc;
}

.modal-footer button {
  padding: 12px 20px;
  font-weight: 500;
}

/* Statistiques d'utilisation */
.usage-stats {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-summary {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.stat-card {
  background-color: #f8fafc;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 4px;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
}

.usage-details h3 {
  margin: 0 0 16px 0;
  color: #1e293b;
  font-size: 1.2rem;
}

.usage-table {
  width: 100%;
  border-collapse: collapse;
}

.usage-table th {
  padding: 12px;
  border-bottom: 2px solid #e2e8f0;
  text-align: left;
  color: #475569;
  font-weight: 500;
}

.usage-table td {
  padding: 12px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.usage-table tr:last-child td {
  border-bottom: none;
}

/* Responsive form adjustments */
@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 16px;
  }
  
  input, select, textarea {
    padding: 10px 14px;
    font-size: 0.95rem;
  }
  
  .modal-body {
    padding: 16px;
  }
  
  .modal-footer {
    padding: 12px 16px;
  }
  
  .stats-summary {
    grid-template-columns: 1fr;
  }
  
  .usage-table {
    display: block;
    overflow-x: auto;
  }
}

/* Notifications */
.notification {
  position: fixed;
  top: 80px; /* Ajusté pour apparaître sous la navbar */
  right: 20px;
  z-index: 999; /* Inférieur à la navbar */
  display: flex;
  align-items: center;
  gap: 12px;
  background: white;
  padding: 12px 16px;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  max-width: 350px;
  animation: slide-in 0.3s ease-out;
}

.notification i {
  font-size: 1.2rem;
}

.notification.success {
  border-left: 4px solid #10b981;
}

.notification.success i {
  color: #10b981;
}

.notification.error {
  border-left: 4px solid #ef4444;
}

.notification.error i {
  color: #ef4444;
}

.notification.info {
  border-left: 4px solid #3b82f6;
}

.notification.info i {
  color: #3b82f6;
}

.notification.warning {
  border-left: 4px solid #f59e0b;
}

.notification.warning i {
  color: #f59e0b;
}

.close-notification {
  background: none;
  border: none;
  font-size: 1rem;
  color: #94a3b8;
  cursor: pointer;
  margin-left: auto;
}

.close-notification:hover {
  color: #475569;
}

@keyframes slide-in {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* Responsive */
@media (max-width: 768px) {
  .promotions-page {
    padding: 15px;
    margin-top: 70px;
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 15px;
  }
  
  .actions {
    width: 100%;
    flex-direction: column;
  }
  
  .search-input {
    width: 100%;
  }
  
  .form-row {
    flex-direction: column;
    gap: 16px;
  }
  
  .stats-summary {
    grid-template-columns: 1fr;
  }
  
  .usage-table {
    display: block;
    overflow-x: auto;
  }
  
  .modal-content {
    max-width: 95%;
    margin: 10px 0;
    padding: 10px;
  }
}

/* Animation lors du chargement des promotions */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.promotions-grid .promotion-card:nth-child(2n) {
  animation-delay: 0.1s;
}

.promotions-grid .promotion-card:nth-child(3n) {
  animation-delay: 0.2s;
}

.promotions-grid .promotion-card:nth-child(4n) {
  animation-delay: 0.3s;
}

/* Styles pour le conteneur d'actions */
.promotions-actions {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin-top: 20px;
}

.action-buttons-container {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.btn-toggle {
  background-color: #f8fafc;
  color: #475569;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 10px 16px;
  font-weight: 500;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: all 0.2s;
}

.btn-toggle:hover {
  background-color: #f1f5f9;
  color: #334155;
  border-color: #cbd5e1;
}

/* Styles pour le tableau */
.promotions-table-container {
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  margin-top: 10px;
  animation: fadeIn 0.3s ease-out;
}

.promotions-table {
  width: 100%;
  border-collapse: collapse;
}

.promotions-table th {
  padding: 14px 16px;
  background-color: #f8fafc;
  text-align: left;
  font-weight: 600;
  color: #475569;
  border-bottom: 1px solid #e2e8f0;
}

.promotions-table td {
  padding: 12px 16px;
  border-bottom: 1px solid #e2e8f0;
  color: #334155;
}

.promotions-table tr:last-child td {
  border-bottom: none;
}

.promotions-table tr:hover td {
  background-color: #f8fafc;
}

.promotions-table code {
  font-family: monospace;
  background-color: #f1f5f9;
  padding: 2px 6px;
  border-radius: 4px;
  color: #3b82f6;
  font-size: 0.9em;
}

.status-badge {
  display: inline-block;
  padding: 4px 8px;
  border-radius: 9999px;
  font-size: 0.8rem;
  background-color: #f1f5f9;
  color: #64748b;
}

.status-badge.active {
  background-color: #dcfce7;
  color: #16a34a;
}

.actions-cell {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 768px) {
  .promotions-table-container {
    overflow-x: auto;
  }
  
  .promotions-table {
    min-width: 800px;
  }
  
  .actions-cell {
    min-width: 120px;
  }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  padding: 40px;
  margin: 20px 0;
  min-height: 300px;
  text-align: center;
}

.empty-state i {
  color: #3b82f6;
  margin-bottom: 16px;
}

.empty-state p {
  margin: 16px 0;
  color: #475569;
  font-size: 1.2rem;
  font-weight: 500;
}

.empty-state-buttons {
  display: flex;
  gap: 12px;
  margin-top: 16px;
  flex-wrap: wrap;
  justify-content: center;
}
</style> 