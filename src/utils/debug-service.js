/**
 * Utilitaire de débogage pour les problèmes API
 */

// URL de l'API
const API_URL = process.env.VUE_APP_API_URL || 'http://localhost:8000/api/v1';

/**
 * Teste la disponibilité de l'API et analyse la réponse
 */
export async function testApiConnection() {
  console.log('🔎 Test de connexion à l\'API...');
  try {
    const response = await fetch(`${API_URL}/health`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json'
      }
    });
    
    const data = await response.json();
    console.log('✅ Connexion à l\'API réussie:', data);
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('❌ Erreur de connexion à l\'API:', error);
    return {
      success: false,
      error
    };
  }
}

/**
 * Récupère et affiche toutes les sections de menu disponibles
 */
export async function debugMenuSections() {
  console.log('🔎 Récupération des sections de menu...');
  
  try {
    // Récupérer le token d'authentification
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/menu-sections`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      }
    });
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('✅ Sections de menu disponibles:', data);
    console.table(data);
    
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('❌ Erreur lors de la récupération des sections de menu:', error);
    return {
      success: false,
      error
    };
  }
}

/**
 * Tente de créer un produit avec une section de menu spécifique
 * et analyse la réponse ou l'erreur
 */
export async function debugProductCreation(productData) {
  console.log('🔎 Test de création d\'un produit avec les données:', productData);
  
  const testProduct = productData || {
    name: "Test Product",
    description: "Test product for debugging",
    price: 9.99,
    category_id: 1,
    menu_section_id: 1
  };
  
  try {
    // Récupérer le token d'authentification
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify(testProduct)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error('❌ Erreur lors de la création du produit:', data);
      console.log('Statut de la réponse:', response.status);
      console.log('En-têtes de la réponse:', Object.fromEntries([...response.headers]));
      
      if (data.errors && data.errors.menu_section_id) {
        console.error('🚨 Erreur spécifique sur menu_section_id:', data.errors.menu_section_id);
      }
      
      return {
        success: false,
        status: response.status,
        data
      };
    }
    
    console.log('✅ Produit créé avec succès:', data);
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('❌ Erreur lors de la création du produit:', error);
    return {
      success: false,
      error
    };
  }
}

/**
 * Crée une section de menu directement via l'API pour test
 */
export async function createTestMenuSection() {
  console.log('🔎 Création d\'une section de menu de test...');
  
  const testSection = {
    name: "Section Test " + new Date().toISOString().substring(0, 19).replace('T', ' '),
    description: "Section de menu créée pour test",
    is_active: true
  };
  
  try {
    // Récupérer le token d'authentification
    const token = localStorage.getItem('token');
    
    const response = await fetch(`${API_URL}/menu-sections`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: JSON.stringify(testSection)
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      console.error('❌ Erreur lors de la création de la section de menu:', data);
      return {
        success: false,
        status: response.status,
        data
      };
    }
    
    console.log('✅ Section de menu créée avec succès:', data);
    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('❌ Erreur lors de la création de la section de menu:', error);
    return {
      success: false,
      error
    };
  }
}

export default {
  testApiConnection,
  debugMenuSections,
  debugProductCreation,
  createTestMenuSection
}; 