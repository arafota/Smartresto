/**
 * Mixin pour gérer le cycle de vie des pages (Options API)
 * Fournit des méthodes communes pour l'initialisation des pages
 */
export default {
  data() {
    return {
      isLoading: false,
      hasError: false,
      errorMessage: '',
      isInitialized: false
    };
  },

  methods: {
    /**
     * Initialise la page
     * Cette méthode devrait être surchargée dans les composants
     */
    async initPage() {
      this.isInitialized = true;
    },

    /**
     * Méthode pour charger des données avec gestion d'état
     * @param {Function} loadingFunction - Fonction qui retourne une promesse
     * @param {Object} options - Options de configuration
     * @param {Boolean} options.showLoader - Afficher le loader pendant le chargement
     * @param {String} options.errorMsg - Message d'erreur personnalisé
     * @returns {Promise} - Résultat de la fonction de chargement
     */
    async loadData(loadingFunction, options = {}) {
      const { 
        showLoader = true, 
        errorMsg = 'Une erreur est survenue lors du chargement des données.'
      } = options;

      try {
        if (showLoader) {
          this.isLoading = true;
        }
        this.hasError = false;
        this.errorMessage = '';
        
        return await loadingFunction();
      } catch (error) {
        console.error('Erreur de chargement:', error);
        this.hasError = true;
        this.errorMessage = errorMsg;
        throw error;
      } finally {
        if (showLoader) {
          this.isLoading = false;
        }
      }
    },

    /**
     * Réinitialise l'état de la page
     */
    resetPageState() {
      this.isLoading = false;
      this.hasError = false;
      this.errorMessage = '';
      this.isInitialized = false;
    }
  },

  created() {
    // Initialise automatiquement la page lors de la création du composant
    this.initPage().catch(error => {
      console.error('Erreur lors de l\'initialisation de la page:', error);
      this.hasError = true;
      this.errorMessage = 'Impossible d\'initialiser la page. Veuillez réessayer.';
    });
  }
};

/**
 * Composable pour gérer le cycle de vie des pages (Composition API)
 * Version Vue 3 du mixin page-lifecycle
 */
import { ref } from 'vue';

export const usePageLifecycle = () => {
  const isLoading = ref(false);
  const hasError = ref(false);
  const errorMessage = ref('');
  const isInitialized = ref(false);

  // Pour les composants qui utilisent l'API de composition
  const pageInitialized = ref(false);
  const loading = ref(false);
  const error = ref(false);
  const showNotification = ref(false);
  const notificationMessage = ref('');
  const notificationVariant = ref('info');

  /**
   * Initialise la page
   */
  const initPage = async (initFunction = null) => {
    if (isLoading.value) return;

    isLoading.value = true;
    loading.value = true;
    hasError.value = false;
    error.value = false;
    errorMessage.value = '';

    try {
      if (typeof initFunction === 'function') {
        await initFunction();
      }
      isInitialized.value = true;
      pageInitialized.value = true;
    } catch (err) {
      console.error('Erreur lors de l\'initialisation de la page:', err);
      hasError.value = true;
      error.value = true;
      errorMessage.value = 'Impossible d\'initialiser la page. Veuillez réessayer.';
    } finally {
      isLoading.value = false;
      loading.value = false;
    }
  };

  /**
   * Charge des données avec gestion d'état
   * @param {Function} loadingFunction - Fonction qui retourne une promesse
   * @param {Object} options - Options de configuration
   */
  const loadData = async (loadingFunction, options = {}) => {
    const { 
      showLoader = true, 
      errorMsg = 'Une erreur est survenue lors du chargement des données.'
    } = options;

    try {
      if (showLoader) {
        isLoading.value = true;
        loading.value = true;
      }
      hasError.value = false;
      error.value = false;
      errorMessage.value = '';
      
      return await loadingFunction();
    } catch (err) {
      console.error('Erreur de chargement:', err);
      hasError.value = true;
      error.value = true;
      errorMessage.value = errorMsg;
      throw err;
    } finally {
      if (showLoader) {
        isLoading.value = false;
        loading.value = false;
      }
    }
  };

  /**
   * Réinitialise l'état de la page
   */
  const resetPageState = () => {
    isLoading.value = false;
    loading.value = false;
    hasError.value = false;
    error.value = false;
    errorMessage.value = '';
    isInitialized.value = false;
    pageInitialized.value = false;
  };

  /**
   * Affiche une notification
   * @param {String} message - Message à afficher
   * @param {String} variant - Type de notification (success, error, info, warning)
   * @param {Number} timeout - Délai avant la disparition automatique en ms
   */
  const notify = (message, variant = 'info', timeout = 3000) => {
    notificationMessage.value = message;
    notificationVariant.value = variant;
    showNotification.value = true;

    if (timeout > 0) {
      setTimeout(() => {
        showNotification.value = false;
      }, timeout);
    }
  };

  return {
    // État
    isLoading,
    hasError,
    errorMessage,
    isInitialized,
    pageInitialized,
    loading,
    error,
    showNotification,
    notificationMessage,
    notificationVariant,

    // Méthodes
    initPage,
    loadData,
    resetPageState,
    notify
  };
}; 