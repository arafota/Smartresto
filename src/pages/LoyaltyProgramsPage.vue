<template>
    
  <div class="loyalty-programs-page">
    <!-- Barre de progression de chargement -->
    <div class="progress-loader" v-if="loading">
      <div class="progress-bar-loader"></div>
    </div>

    <div class="page-header">
      <h1>Programmes de Fidélité</h1>
      <div class="actions">
        <div class="search-wrapper">
          <i class="fas fa-search"></i>
          <input type="text" v-model="searchQuery" placeholder="Rechercher un programme" class="search-input" />
          <span class="clear-search" v-if="searchQuery" @click="searchQuery = ''">
            <i class="fas fa-times"></i>
          </span>
        </div>
        <button class="btn-primary" @click="showAddModal = true">
          <i class="fas fa-plus"></i> Ajouter un programme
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
      <p>Chargement des programmes de fidélité...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="error-state">
      <i class="fas fa-exclamation-circle fa-3x"></i>
      <p>{{ error }}</p>
      <button @click="loadLoyaltyPrograms" class="btn-retry">
        <i class="fas fa-sync"></i>
        Réessayer
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="programs.length === 0" class="empty-state">
      <i class="fas fa-award fa-3x"></i>
      <p>Aucun programme de fidélité trouvé</p>
      <button @click="showAddModal = true" class="btn-primary">
        <i class="fas fa-plus"></i> Créer un programme
      </button>
    </div>

    <!-- Programs List -->
    <div v-else class="programs-list">
      <transition-group name="list" tag="div" class="programs-grid">
        <div class="program-card" v-for="program in filteredPrograms" :key="program.id">
          <div class="card-header">
            <div class="program-icon" :style="{ backgroundColor: getProgramColor(program.name) }">
              <i class="fas fa-award"></i>
            </div>
            <div class="program-info">
              <h3>{{ program.name }}</h3>
              <span class="program-status" :class="program.active ? 'active' : 'inactive'">
                {{ program.active ? 'Actif' : 'Inactif' }}
              </span>
            </div>
            <div class="program-actions">
              <button class="icon-btn" @click="viewAnalytics(program)" title="Voir les statistiques">
                <i class="fas fa-chart-bar"></i>
              </button>
              <button class="icon-btn" @click="editProgram(program)" title="Modifier">
                <i class="fas fa-edit"></i>
              </button>
              <button class="icon-btn danger" @click="confirmDeleteProgram(program)" title="Supprimer">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          <div class="card-body">
            <p class="program-description">{{ program.description || 'Aucune description' }}</p>
            <div class="tiers-section">
              <h4>Paliers</h4>
              <div class="tiers-list">
                <div v-if="!program.tiers || program.tiers.length === 0" class="no-tiers">
                  Aucun palier défini
                </div>
                <div v-else class="tier-item" v-for="tier in program.tiers" :key="tier.id">
                  <div class="tier-badge" :style="{ backgroundColor: getTierColor(tier.level) }">
                    {{ tier.level }}
                  </div>
                  <div class="tier-details">
                    <span class="tier-name">{{ tier.name }}</span>
                    <span class="tier-points">{{ tier.points }} points</span>
                  </div>
                </div>
              </div>
              <button @click="showAddTierModal(program)" class="btn-outline btn-small">
                <i class="fas fa-plus"></i> Ajouter un palier
              </button>
            </div>
          </div>
          <div class="card-footer">
            <div class="program-stats">
              <div class="stat-item">
                <i class="fas fa-users"></i>
                <span>{{ program.members_count || 0 }} membres</span>
              </div>
              <div class="stat-item">
                <i class="fas fa-calendar-alt"></i>
                <span>Créé le {{ new Date(program.created_at).toLocaleDateString() }}</span>
              </div>
            </div>
          </div>
        </div>
      </transition-group>
      
      <!-- Message si aucun résultat de recherche -->
      <div class="no-results" v-if="filteredPrograms.length === 0 && programs.length > 0">
        <i class="fas fa-search fa-3x"></i>
        <p>Aucun résultat pour "{{ searchQuery }}"</p>
        <button @click="searchQuery = ''" class="btn-outline">Effacer la recherche</button>
      </div>
    </div>

    <!-- Program Modal (Add/Edit) -->
    <div v-if="showAddModal || showEditModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>{{ showEditModal ? 'Modifier le programme' : 'Ajouter un programme' }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="showEditModal ? updateProgram() : createProgram()">
            <div class="form-group">
              <label for="name">Nom du programme</label>
              <input type="text" id="name" v-model="programForm.name" required />
            </div>
            <div class="form-group">
              <label for="tenant_id">Tenant ID (optionnel)</label>
              <input type="number" id="tenant_id" v-model="programForm.tenant_id" />
              <small>Laissez vide pour utiliser le tenant par défaut</small>
            </div>
            <div class="form-group">
              <label for="points_ratio">Ratio de points</label>
              <input type="number" id="points_ratio" v-model="programForm.points_ratio" required min="1" />
              <small>Nombre de points attribués pour chaque unité monétaire dépensée</small>
            </div>
            <div class="form-group">
              <label for="minimum_points_redemption">Points minimum pour échange</label>
              <input type="number" id="minimum_points_redemption" v-model="programForm.minimum_points_redemption" required min="0" />
              <small>Nombre minimum de points nécessaires pour un échange</small>
            </div>
            <div class="form-group">
              <label for="description">Description</label>
              <textarea id="description" v-model="programForm.description" rows="3"></textarea>
            </div>
            <div class="form-group">
              <label for="expiry_rules">Règles d'expiration (format JSON)</label>
              <textarea id="expiry_rules" v-model="programForm.expiry_rules" rows="2" required placeholder='Ex: ["Les points expirent après 365 jours"]'></textarea>
              <small>Liste des règles d'expiration au format JSON (tableau)</small>
            </div>
            <div class="form-group">
              <label for="benefits">Avantages (format JSON)</label>
              <textarea id="benefits" v-model="programForm.benefits" rows="3" required placeholder='Ex: ["Réductions", "cadeaux", "accès prioritaire"]'></textarea>
              <small>Liste des avantages au format JSON (tableau)</small>
            </div>
            <div class="form-group">
              <label for="terms_conditions">Termes et Conditions</label>
              <textarea id="terms_conditions" v-model="programForm.terms_conditions" rows="3" required placeholder="Conditions d'utilisation du programme"></textarea>
            </div>
            <div class="form-group">
              <label for="tiers">Paliers (format JSON)</label>
              <textarea id="tiers" v-model="programForm.tiers" rows="3" required placeholder='Ex: []'></textarea>
              <small>Liste des paliers au format JSON (tableau). Laissez [] pour un tableau vide.</small>
            </div>
            <div class="form-group">
              <label for="points_per_purchase">Points par achat (€)</label>
              <input type="number" id="points_per_purchase" v-model="programForm.points_per_purchase" min="0" step="1" />
              <small>Nombre de points accordés pour chaque euro dépensé</small>
            </div>
            <div class="form-group">
              <label for="status">Statut</label>
              <div class="status-toggle">
                <input type="radio" id="status-active" value="true" v-model="programForm.active">
                <label for="status-active" :class="{ active: programForm.active }">Actif</label>
                <input type="radio" id="status-inactive" value="false" v-model="programForm.active">
                <label for="status-inactive" :class="{ active: !programForm.active }">Inactif</label>
              </div>
            </div>
            <div class="form-group">
              <label for="coordinates">Coordonnées (format JSON)</label>
              <textarea id="coordinates" v-model="programForm.coordinates" rows="2" required placeholder='Ex: {"latitude": 0, "longitude": 0}'></textarea>
              <small>Coordonnées du programme</small>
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

    <!-- Add Tier Modal -->
    <div v-if="showTierModal" class="modal">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Ajouter un palier à {{ selectedProgram?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="addTier">
            <div class="form-group">
              <label for="tier-name">Nom du palier</label>
              <input type="text" id="tier-name" v-model="tierForm.name" required placeholder="Ex: Bronze, Silver, Gold..." />
            </div>
            <div class="form-group">
              <label for="tier-level">Niveau</label>
              <input type="number" id="tier-level" v-model="tierForm.level" min="1" required />
            </div>
            <div class="form-group">
              <label for="tier-points">Points requis</label>
              <input type="number" id="tier-points" v-model="tierForm.points" min="0" required />
            </div>
            <div class="form-group">
              <label for="tier-benefits">Avantages</label>
              <textarea id="tier-benefits" v-model="tierForm.benefits" rows="3" placeholder="Décrivez les avantages de ce palier..."></textarea>
            </div>
            <div class="modal-footer">
              <button type="button" @click="closeModals" class="btn-outline">Annuler</button>
              <button type="submit" class="btn-primary">Ajouter le palier</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Analytics Modal -->
    <div v-if="showAnalyticsModal" class="modal">
      <div class="modal-content modal-lg">
        <div class="modal-header">
          <h2>Statistiques - {{ selectedProgram?.name }}</h2>
          <button @click="closeModals" class="close-btn">&times;</button>
        </div>
        <div class="modal-body">
          <div v-if="loadingAnalytics" class="loading-container">
            <div class="spinner"></div>
            <p>Chargement des statistiques...</p>
          </div>
          <div v-else-if="analyticsError" class="error-state">
            <p>{{ analyticsError }}</p>
            <button @click="viewAnalytics(selectedProgram)" class="btn-outline">Réessayer</button>
          </div>
          <div v-else-if="!analytics" class="empty-state">
            <p>Aucune donnée statistique disponible</p>
          </div>
          <div v-else class="analytics-content">
            <div class="analytics-summary">
              <div class="analytics-card">
                <div class="analytics-value">{{ analytics.total_members || 0 }}</div>
                <div class="analytics-label">Membres inscrits</div>
              </div>
              <div class="analytics-card">
                <div class="analytics-value">{{ analytics.active_members || 0 }}</div>
                <div class="analytics-label">Membres actifs</div>
              </div>
              <div class="analytics-card">
                <div class="analytics-value">{{ analytics.total_points || 0 }}</div>
                <div class="analytics-label">Points distribués</div>
              </div>
              <div class="analytics-card">
                <div class="analytics-value">{{ analytics.points_redeemed || 0 }}</div>
                <div class="analytics-label">Points utilisés</div>
              </div>
            </div>
            <div class="analytics-details">
              <h3>Répartition par palier</h3>
              <table class="analytics-table">
                <thead>
                  <tr>
                    <th>Palier</th>
                    <th>Nombre de membres</th>
                    <th>% du total</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="tier in analytics.tiers" :key="tier.id">
                    <td>
                      <span class="tier-badge" :style="{ backgroundColor: getTierColor(tier.level) }">{{ tier.level }}</span>
                      {{ tier.name }}
                    </td>
                    <td>{{ tier.members_count }}</td>
                    <td>{{ ((tier.members_count / analytics.total_members) * 100).toFixed(1) }}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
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
          <p>Êtes-vous sûr de vouloir supprimer le programme "{{ selectedProgram?.name }}"?</p>
          <p class="warning-text">Cette action est irréversible et supprimera également tous les paliers associés.</p>
          <div class="modal-footer">
            <button @click="closeModals" class="btn-outline">Annuler</button>
            <button @click="deleteProgram" class="btn-danger">Supprimer</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePageLifecycle } from '@/mixins/page-lifecycle';
import loyaltyProgramService from '@/services/loyalty-program.service';

// Utilisation du composable de cycle de vie de page
const { loading, error, notify } = usePageLifecycle();

// Variables réactives
const programs = ref([]);
const searchQuery = ref('');
const notification = ref(null);

// État des modales
const showAddModal = ref(false);
const showEditModal = ref(false);
const showTierModal = ref(false);
const showAnalyticsModal = ref(false);
const showDeleteModal = ref(false);

// Données pour les analytics
const loadingAnalytics = ref(false);
const analyticsError = ref(null);
const analytics = ref(null);

// Programme et formulaires
const selectedProgram = ref(null);
const programForm = ref({
  name: 'Programme de fidélité standard',
  description: 'Programme de fidélité pour les clients réguliers',
  rules: 'Règles standard du programme',
  points_per_purchase: 10,
  active: true,
  tenant_id: '',
  points_ratio: 10,
  minimum_points_redemption: 100,
  expiry_rules: JSON.stringify(["365"]),
  tiers: JSON.stringify([]),
  benefits: JSON.stringify(["Réductions"]),
  terms_conditions: "Conditions standard",
  coordinates: JSON.stringify({"latitude": 0, "longitude": 0})
});

// Formulaire de palier
const tierForm = ref({
  name: '',
  level: 1,
  points: 0,
  benefits: ''
});

// Computed properties
const filteredPrograms = computed(() => {
  if (!programs.value || programs.value.length === 0) {
    return [];
  }
  
  if (!searchQuery.value) {
    return programs.value;
  }
  
  const query = searchQuery.value.toLowerCase();
  return programs.value.filter(program => {
    return (
      (program.name && program.name.toLowerCase().includes(query)) ||
      (program.description && program.description.toLowerCase().includes(query))
    );
  });
});

// Méthodes
const loadLoyaltyPrograms = async () => {
  loading.value = true;
  error.value = '';
  
  try {
    const response = await loyaltyProgramService.getLoyaltyPrograms();
    console.log('Réponse du serveur pour les programmes:', response);
    
    // Vérifier la structure de la réponse
    if (response && response.data) {
      programs.value = Array.isArray(response.data) ? response.data : [response.data];
    } else if (Array.isArray(response)) {
      programs.value = response;
    } else {
      programs.value = [];
    }
    
    console.log(`Chargé ${programs.value.length} programmes de fidélité:`, programs.value);
  } catch (err) {
    console.error('Erreur complète lors du chargement des programmes:', err);
    error.value = 'Erreur lors du chargement des programmes de fidélité. Veuillez réessayer.';
  } finally {
    loading.value = false;
  }
};

const createProgram = async () => {
  try {
    // Préparation des données avec un tiers par défaut
    const formattedData = {
      name: programForm.value.name || 'Programme de fidélité',
      description: programForm.value.description || 'Description du programme',
      points_ratio: Number(programForm.value.points_ratio) || 10,
      minimum_points_redemption: Number(programForm.value.minimum_points_redemption) || 100,
      expiry_rules: ["365"],
      benefits: ["Réductions"],
      terms_conditions: programForm.value.terms_conditions || 'Conditions standard',
      tiers: [
        {
          name: "Bronze",
          level: 1,
          points: 0,
          benefits: "Accès au programme de fidélité"
        }
      ],
      coordinates: {"latitude": 0, "longitude": 0}
    };

    // Tentative de parsing JSON pour les tiers si fourni
    try {
      if (programForm.value.tiers && programForm.value.tiers !== '[]') {
        const parsedTiers = JSON.parse(programForm.value.tiers);
        if (Array.isArray(parsedTiers) && parsedTiers.length > 0) {
          formattedData.tiers = parsedTiers;
        }
      }
    } catch (jsonError) {
      console.error('Erreur lors du parsing des tiers:', jsonError);
      // On garde le tiers par défaut en cas d'erreur
    }

    // Uniquement ajouter le tenant_id s'il est fourni par l'utilisateur
    if (programForm.value.tenant_id) {
      formattedData.tenant_id = Number(programForm.value.tenant_id);
    } else {
      formattedData.tenant_id = 1; // Utiliser le tenant par défaut
    }
    
    if (programForm.value.rules) {
      formattedData.rules = programForm.value.rules;
    }
    
    if (programForm.value.points_per_purchase) {
      formattedData.points_per_purchase = Number(programForm.value.points_per_purchase);
    }
    
    formattedData.active = Boolean(programForm.value.active);

    console.log('Données envoyées au serveur:', formattedData);
    
    const response = await loyaltyProgramService.createLoyaltyProgram(formattedData);
    console.log('Réponse du serveur:', response);

    // Ajouter le nouveau programme à la liste
    if (response && response.data) {
      const newProgram = response.data;
      programs.value = [...programs.value, newProgram];
    }

    notify('Programme de fidélité créé avec succès!', 'success');
    resetProgramForm();
    showAddModal.value = false;
    
    // Recharger la liste complète des programmes
    await loadLoyaltyPrograms();
  } catch (err) {
    console.error('Erreur complète:', err);
    console.error('Détails de l\'erreur:', err.response?.data);
    
    let errorMessage = 'Erreur lors de la création du programme de fidélité.';
    if (err.response?.status === 500) {
      errorMessage += ' Erreur serveur, veuillez contacter l\'administrateur.';
    } else if (err.response?.status === 422) {
      // Afficher les erreurs de validation
      const errors = err.response.data.errors;
      if (errors) {
        errorMessage += ' Erreurs de validation:';
        Object.keys(errors).forEach(key => {
          errorMessage += ` ${key}: ${errors[key].join(', ')}.`;
        });
      }
    } else if (err.response?.data?.message) {
      errorMessage += ' ' + err.response.data.message;
    }
    
    notify(errorMessage, 'error');
  }
};

const editProgram = (program) => {
  selectedProgram.value = program;
  programForm.value.name = program.name || '';
  programForm.value.description = program.description || '';
  programForm.value.rules = program.rules || '';
  programForm.value.points_per_purchase = program.points_per_purchase || 1;
  programForm.value.active = program.active || false;
  programForm.value.tenant_id = program.tenant_id || '';
  programForm.value.points_ratio = program.points_ratio || 10;
  programForm.value.minimum_points_redemption = program.minimum_points_redemption || 100;
  
  // Conversion des objets en chaînes JSON pour l'édition
  programForm.value.expiry_rules = program.expiry_rules ? JSON.stringify(program.expiry_rules) : JSON.stringify(["365"]);
  programForm.value.benefits = program.benefits ? JSON.stringify(program.benefits) : JSON.stringify(["Réductions"]);
  programForm.value.tiers = program.tiers ? JSON.stringify(program.tiers) : JSON.stringify([]);
  programForm.value.terms_conditions = program.terms_conditions || "Conditions standard";
  programForm.value.coordinates = program.coordinates ? JSON.stringify(program.coordinates) : JSON.stringify({"latitude": 0, "longitude": 0});
  
  showEditModal.value = true;
};

const updateProgram = async () => {
  try {
    const updatedProgram = {
      id: selectedProgram.value.id,
      name: programForm.value.name,
      description: programForm.value.description,
      rules: programForm.value.rules,
      points_per_purchase: programForm.value.points_per_purchase,
      active: programForm.value.active,
      points_ratio: Number(programForm.value.points_ratio) || Number(selectedProgram.value.points_ratio) || 10,
      minimum_points_redemption: Number(programForm.value.minimum_points_redemption) || Number(selectedProgram.value.minimum_points_redemption) || 100,
      tiers: [], // Assurer que tiers est toujours défini
      coordinates: {"latitude": 0, "longitude": 0} // Coordonnées par défaut
    };

    // Uniquement ajouter tenant_id s'il est fourni
    if (programForm.value.tenant_id) {
      updatedProgram.tenant_id = Number(programForm.value.tenant_id);
    } else if (selectedProgram.value.tenant_id) {
      updatedProgram.tenant_id = Number(selectedProgram.value.tenant_id);
    }
    // Ne pas définir de tenant_id par défaut si aucun n'est fourni

    // Gestion des champs JSON
    try {
      updatedProgram.expiry_rules = programForm.value.expiry_rules ? JSON.parse(programForm.value.expiry_rules) : selectedProgram.value.expiry_rules || ["365"];
      updatedProgram.benefits = programForm.value.benefits ? JSON.parse(programForm.value.benefits) : selectedProgram.value.benefits || ["Réductions"];
      updatedProgram.tiers = programForm.value.tiers ? JSON.parse(programForm.value.tiers) : selectedProgram.value.tiers || [];
      updatedProgram.terms_conditions = programForm.value.terms_conditions || selectedProgram.value.terms_conditions || "Conditions standard";
      updatedProgram.coordinates = programForm.value.coordinates ? JSON.parse(programForm.value.coordinates) : selectedProgram.value.coordinates || {"latitude": 0, "longitude": 0};
    } catch (jsonError) {
      console.error('Erreur lors du parsing JSON:', jsonError);
    }
    
    // S'assurer que tiers est au moins un tableau vide si non défini
    if (!updatedProgram.tiers || !Array.isArray(updatedProgram.tiers)) {
      updatedProgram.tiers = [];
    }
    
    console.log('Données envoyées au serveur pour mise à jour:', updatedProgram);
    
    await loyaltyProgramService.updateLoyaltyProgram(updatedProgram.id, updatedProgram);
    notify('Programme de fidélité mis à jour avec succès!', 'success');
    resetProgramForm();
    showEditModal.value = false;
    await loadLoyaltyPrograms();
  } catch (err) {
    let errorMessage = 'Erreur lors de la mise à jour du programme de fidélité.';
    if (err.response?.status === 422) {
      // Afficher les erreurs de validation
      const errors = err.response.data.errors;
      if (errors) {
        errorMessage += ' Erreurs de validation:';
        Object.keys(errors).forEach(key => {
          errorMessage += ` ${key}: ${errors[key].join(', ')}.`;
        });
      }
    }
    notify(errorMessage, 'error');
    console.error('Erreur mise à jour programme:', err);
  }
};

const confirmDeleteProgram = (program) => {
  selectedProgram.value = program;
  showDeleteModal.value = true;
};

const deleteProgram = async () => {
  try {
    await loyaltyProgramService.deleteLoyaltyProgram(selectedProgram.value.id);
    notify('Programme de fidélité supprimé avec succès!', 'success');
    showDeleteModal.value = false;
    await loadLoyaltyPrograms();
  } catch (err) {
    notify('Erreur lors de la suppression du programme de fidélité.', 'error');
    console.error('Erreur suppression programme:', err);
  }
};

const showAddTierModal = (program) => {
  selectedProgram.value = program;
  resetTierForm();
  showTierModal.value = true;
};

const addTier = async () => {
  try {
    const tierData = {
      name: tierForm.value.name,
      level: tierForm.value.level,
      points: tierForm.value.points,
      benefits: tierForm.value.benefits
    };
    
    await loyaltyProgramService.addTier(selectedProgram.value.id, tierData);
    notify('Palier ajouté avec succès!', 'success');
    resetTierForm();
    showTierModal.value = false;
    await loadLoyaltyPrograms();
  } catch (err) {
    notify('Erreur lors de l\'ajout du palier.', 'error');
    console.error('Erreur ajout palier:', err);
  }
};

const viewAnalytics = async (program) => {
  selectedProgram.value = program;
  showAnalyticsModal.value = true;
  loadingAnalytics.value = true;
  analyticsError.value = null;
  
  try {
    const response = await loyaltyProgramService.getProgramAnalytics(program.id);
    analytics.value = response.data || response;
  } catch (err) {
    analyticsError.value = 'Erreur lors du chargement des statistiques. Veuillez réessayer.';
    console.error('Erreur chargement analytics:', err);
  } finally {
    loadingAnalytics.value = false;
  }
};

// Réinitialiser les formulaires
const resetProgramForm = () => {
  programForm.value = {
    name: 'Programme de fidélité standard',
    description: 'Programme de fidélité pour les clients réguliers',
    rules: 'Règles standard du programme',
    points_per_purchase: 10,
    active: true,
    tenant_id: '',
    points_ratio: 10,
    minimum_points_redemption: 100,
    expiry_rules: JSON.stringify(["365"]),
    tiers: JSON.stringify([]),
    benefits: JSON.stringify(["Réductions"]),
    terms_conditions: "Conditions standard",
    coordinates: JSON.stringify({"latitude": 0, "longitude": 0})
  };
};

const resetTierForm = () => {
  tierForm.value = {
    name: '',
    level: 1,
    points: 0,
    benefits: ''
  };
};

// Fermer toutes les modales
const closeModals = () => {
  showAddModal.value = false;
  showEditModal.value = false;
  showTierModal.value = false;
  showAnalyticsModal.value = false;
  showDeleteModal.value = false;
  selectedProgram.value = null;
  resetProgramForm();
  resetTierForm();
};

// Fermer la notification
const closeNotification = () => {
  notification.value = null;
};

// Obtenir une couleur basée sur le nom du programme
const getProgramColor = (name) => {
  if (!name) return '#3b82f6';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const colors = [
    '#3b82f6', '#10b981', '#f59e0b', '#6366f1', 
    '#ec4899', '#8b5cf6', '#ef4444', '#0ea5e9'
  ];
  const index = Math.abs(hash % colors.length);
  return colors[index];
};

// Obtenir une couleur pour un palier
const getTierColor = (level) => {
  const colors = {
    1: '#9ca3af', // Gris pour niveau 1
    2: '#78716c', // Bronze
    3: '#94a3b8', // Argent
    4: '#fbbf24', // Or
    5: '#60a5fa'  // Platine
  };
  
  return colors[level] || '#3b82f6';
};

// Obtenir l'icône pour la notification
const getNotificationIcon = () => {
  const icons = {
    success: 'fas fa-check-circle',
    error: 'fas fa-exclamation-circle',
    info: 'fas fa-info-circle',
    warning: 'fas fa-exclamation-triangle'
  };
  return icons[notification.value?.type] || icons.info;
};

// Initialisation
onMounted(() => {
  loadLoyaltyPrograms();
});
</script>

<style scoped>
/* Styles généraux */
.loyalty-programs-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
  position: relative;
}

/* Loader */
.progress-loader {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 3px;
  z-index: 1000;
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
}

.page-header h1 {
  font-size: 1.8rem;
  margin: 0;
  color: #1a237e;
}

/* Barre de recherche */
.actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.search-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.search-wrapper i.fa-search {
  position: absolute;
  left: 12px;
  color: #9ca3af;
}

.search-input {
  padding: 10px 12px 10px 36px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  width: 250px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
  background: #f9fafb;
}

.search-input:focus {
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
  outline: none;
  background: white;
}

.clear-search {
  position: absolute;
  right: 12px;
  color: #9ca3af;
  cursor: pointer;
  transition: all 0.3s ease;
}

.clear-search:hover {
  color: #4b5563;
}

/* Boutons */
.btn-primary {
  background-color: #4CAF50;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary:hover {
  background-color: #388E3C;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.btn-outline {
  background-color: transparent;
  color: #4CAF50;
  border: 1px solid #4CAF50;
  padding: 8px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-outline:hover {
  background-color: rgba(76, 175, 80, 0.1);
}

.btn-danger {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
}

.btn-retry {
  background-color: #3b82f6;
  color: white;
  border: none;
  padding: 10px 16px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  transition: all 0.3s ease;
  margin-top: 16px;
}

.btn-small {
  padding: 6px 12px;
  font-size: 0.9rem;
}

/* Notifications */
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  padding: 12px 20px;
  border-radius: 8px;
  z-index: 1000;
  color: white;
  display: flex;
  align-items: center;
  gap: 10px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  animation: slide-in 0.5s ease forwards;
}

@keyframes slide-in {
  0% { transform: translateX(100%); opacity: 0; }
  100% { transform: translateX(0); opacity: 1; }
}

.notification.success {
  background-color: #4CAF50;
}

.notification.error {
  background-color: #f44336;
}

.close-notification {
  background: none;
  border: none;
  color: white;
  opacity: 0.7;
  cursor: pointer;
  transition: opacity 0.3s ease;
  padding: 0;
  margin-left: 8px;
}

/* États vides et chargement */
.loading-container, .error-state, .empty-state, .no-results {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 40px;
  text-align: center;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  margin-top: 20px;
}

.spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #4CAF50;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* Grille de programmes */
.programs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 20px;
}

.program-card {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  overflow: hidden;
  background: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.program-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.card-header {
  padding: 16px;
  border-bottom: 1px solid #f3f4f6;
  position: relative;
  display: flex;
  align-items: center;
}

.program-icon {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  margin-right: 12px;
  font-size: 16px;
}

.program-info {
  flex: 1;
  min-width: 0;
  padding-right: 60px;
}

.card-header h3 {
  margin: 0 0 8px 0;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1f2937;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.program-status {
  display: inline-block;
  font-size: 0.8rem;
  padding: 2px 8px;
  border-radius: 12px;
}

.program-status.active {
  background-color: #ecfdf5;
  color: #047857;
}

.program-status.inactive {
  background-color: #fef2f2;
  color: #b91c1c;
}

.program-actions {
  display: flex;
  gap: 8px;
  position: absolute;
  right: 16px;
  opacity: 0;
  transition: all 0.3s ease;
}

.program-card:hover .program-actions {
  opacity: 1;
}

.icon-btn {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f3f4f6;
  border: none;
  color: #4b5563;
  cursor: pointer;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  background: #e5e7eb;
  color: #1f2937;
  transform: scale(1.1);
}

.icon-btn.danger:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.card-body {
  padding: 16px;
}

.program-description {
  color: #4b5563;
  font-size: 0.95rem;
  margin-bottom: 16px;
}

.tiers-section {
  background: #f9fafb;
  padding: 12px;
  border-radius: 8px;
}

.tiers-section h4 {
  margin: 0 0 12px 0;
  font-size: 1rem;
  color: #374151;
}

.tiers-list {
  margin-bottom: 12px;
}

.no-tiers {
  color: #6b7280;
  font-style: italic;
  font-size: 0.9rem;
  text-align: center;
  margin: 10px 0;
}

.tier-item {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: 6px;
  margin-bottom: 6px;
  background: white;
  border: 1px solid #e5e7eb;
}

.tier-badge {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  font-size: 0.75rem;
  margin-right: 8px;
}

.tier-details {
  display: flex;
  flex-direction: column;
}

.tier-name {
  font-weight: 500;
  color: #374151;
  font-size: 0.9rem;
}

.tier-points {
  font-size: 0.8rem;
  color: #6b7280;
}

.card-footer {
  padding: 12px 16px;
  border-top: 1px solid #f3f4f6;
  background: #f9fafb;
}

.program-stats {
  display: flex;
  justify-content: space-between;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: #6b7280;
}

/* Modales */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  border-radius: 12px;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-content.modal-lg {
  max-width: 700px;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.25rem;
  color: #111827;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #9ca3af;
  padding: 0;
  line-height: 1;
}

.modal-body {
  padding: 20px;
  overflow-y: auto;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 20px;
  border-top: 1px solid #f3f4f6;
}

/* Formulaires */
.form-group {
  margin-bottom: 16px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 500;
  color: #4b5563;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 0.95rem;
  transition: all 0.3s ease;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  border-color: #4CAF50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.2);
  outline: none;
}

.form-group small {
  display: block;
  margin-top: 4px;
  color: #6b7280;
  font-size: 0.8rem;
}

/* Analytics */
.analytics-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.analytics-summary {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 16px;
}

.analytics-card {
  background: #f9fafb;
  border-radius: 8px;
  padding: 16px;
  text-align: center;
  border: 1px solid #e5e7eb;
}

.analytics-value {
  font-size: 1.8rem;
  font-weight: bold;
  color: #1f2937;
  margin-bottom: 4px;
}

.analytics-label {
  font-size: 0.9rem;
  color: #6b7280;
}

.analytics-details h3 {
  margin: 0 0 16px 0;
  font-size: 1.1rem;
  color: #374151;
}

.analytics-table {
  width: 100%;
  border-collapse: collapse;
}

.analytics-table th {
  background: #f9fafb;
  padding: 12px;
  text-align: left;
  font-weight: 600;
  color: #374151;
  border-bottom: 1px solid #e5e7eb;
}

.analytics-table td {
  padding: 12px;
  border-bottom: 1px solid #f3f4f6;
}

.warning-text {
  color: #b91c1c;
  font-size: 0.9rem;
  margin-top: 8px;
}

/* Responsive */
@media (max-width: 768px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }
  
  .actions {
    width: 100%;
    flex-direction: column;
  }
  
  .search-input {
    width: 100%;
  }
  
  .programs-grid {
    grid-template-columns: 1fr;
  }
  
  .analytics-summary {
    grid-template-columns: repeat(2, 1fr);
  }
}

/* Animations */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateY(30px);
}
.list-leave-to {
  opacity: 0;
  transform: translateY(-30px);
}
</style> 