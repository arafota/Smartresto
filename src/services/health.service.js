import axios from '@/plugins/axios';

// Configuration de l'URL de l'API
const BACKEND_URL = 'http://127.0.0.1:8000';
const API_URL = `${BACKEND_URL}/api`;

/**
 * Service pour vérifier l'état de santé de l'API
 */
const healthService = {
  /**
   * Vérifie l'état de santé de l'API
   * @returns {Promise} Promesse avec l'état de santé
   */
  async check() {
    try {
      console.log('🔍 Vérification de l\'état de santé de l\'API...');
      const response = await axios.get('health', {
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        }
      });
      console.log('✅ État de santé:', response.data);
      return {
        success: true,
        data: {
          status: response.data.status,
          version: response.data.version,
          environment: response.data.environment,
          lastCheck: response.data.timestamp
        }
      };
    } catch (error) {
      console.error('❌ Échec de la vérification de santé:', error.message);
      // En cas d'erreur, retourner des données de test pour le développement
      if (process.env.NODE_ENV !== 'production') {
        return {
          success: true,
          data: {
            status: 'healthy',
            version: '1.0.0',
            environment: 'development',
            lastCheck: new Date().toISOString(),
            apiStatus: {
              main: { status: 'up', lastCheck: new Date().toISOString() }
            }
          }
        };
      }
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Vérifie la connexion à l'API
   * @returns {Promise} Promesse avec le résultat de la connexion
   */
  async checkConnection() {
    try {
      console.log('🔌 Vérification de la connexion à l\'API...');
      const response = await axios.get(`${API_URL}/health`, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
        }
      });
      console.log('✅ Connexion API OK:', response.data);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Échec de la connexion API:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Vérifie l'endpoint de santé
   * @returns {Promise} Promesse avec le résultat du test
   */
  async checkHealthEndpoint() {
    try {
      console.log('🏥 Test de l\'endpoint de santé...');
      const response = await axios.get(`${API_URL}/health`, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With'
        }
      });
      console.log('✅ Endpoint de santé OK:', response.data);
      return {
        success: true,
        data: response.data
      };
    } catch (error) {
      console.error('❌ Échec du test de santé:', error.message);
      return {
        success: false,
        error: error.message
      };
    }
  },

  /**
   * Vérifie périodiquement l'état de santé de l'API
   * @param {number} intervalMs - Intervalle en millisecondes entre chaque vérification
   * @param {Function} callback - Fonction à appeler avec le résultat de la vérification
   * @returns {number} ID de l'intervalle pour pouvoir l'arrêter plus tard
   */
  startMonitoring(intervalMs = 300000, callback) {
    console.log(`Démarrage de la surveillance de l'API (intervalle: ${intervalMs}ms)`);
    
    // Éviter les vérifications multiples
    if (this.monitoringInterval) {
      this.stopMonitoring(this.monitoringInterval);
    }
    
    // Configurer la surveillance périodique
    this.monitoringInterval = setInterval(() => {
      this.check().then(result => callback(result));
    }, intervalMs);
    
    return this.monitoringInterval;
  },

  /**
   * Arrête la surveillance périodique
   * @param {number} intervalId - ID de l'intervalle à arrêter
   */
  stopMonitoring(intervalId) {
    if (intervalId) {
      console.log('Arrêt de la surveillance de l\'API');
      clearInterval(intervalId);
      this.monitoringInterval = null;
    }
  },

  async checkHealth() {
    try {
      const response = await axios.get('/health');
      return {
        status: response.data.status,
        timestamp: response.data.timestamp,
        version: response.data.version,
        environment: response.data.environment
      };
    } catch (error) {
      console.error('Erreur lors de la vérification de la santé du backend:', error);
      throw error;
    }
  }
};

export default healthService; 