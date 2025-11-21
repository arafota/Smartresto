<template>
  <div class="diagnostic-page">
    <h1>Diagnostic API - Problème menu_section_id</h1>
    
    <div class="tools-section">
      <div class="tool-card">
        <h2>1. Vérifier la connexion à l'API</h2>
        <p>Teste si l'API répond correctement</p>
        <button @click="testConnection" class="btn primary">
          <i class="fas fa-network-wired"></i> Tester la connexion
        </button>
        <div v-if="connectionResult" class="result-box" :class="connectionResult.success ? 'success' : 'error'">
          <pre>{{ connectionResult.data || connectionResult.error }}</pre>
        </div>
      </div>
      
      <div class="tool-card">
        <h2>2. Vérifier les sections de menu</h2>
        <p>Récupère et affiche les sections de menu disponibles</p>
        <button @click="checkMenuSections" class="btn primary">
          <i class="fas fa-list"></i> Lister les sections
        </button>
        <div v-if="menuSectionsResult" class="result-box" :class="menuSectionsResult.success ? 'success' : 'error'">
          <div v-if="menuSectionsResult.success">
            <h3>Sections disponibles</h3>
            <table v-if="menuSectionsResult.data?.length > 0">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nom</th>
                  <th>Description</th>
                  <th>Actif</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="section in menuSectionsResult.data" :key="section.id">
                  <td>{{ section.id }}</td>
                  <td>{{ section.name }}</td>
                  <td>{{ section.description || '-' }}</td>
                  <td>{{ section.is_active ? 'Oui' : 'Non' }}</td>
                </tr>
              </tbody>
            </table>
            <div v-else class="warning-box">
              <i class="fas fa-exclamation-triangle"></i>
              <p>Aucune section de menu trouvée! Cela pourrait être la cause de votre erreur.</p>
            </div>
          </div>
          <div v-else>
            <pre>{{ menuSectionsResult.error }}</pre>
          </div>
        </div>
      </div>
      
      <div class="tool-card">
        <h2>3. Créer une section de menu test</h2>
        <p>Crée directement une section de menu via l'API</p>
        <button @click="createMenuSection" class="btn primary">
          <i class="fas fa-plus-circle"></i> Créer une section de test
        </button>
        <div v-if="createSectionResult" class="result-box" :class="createSectionResult.success ? 'success' : 'error'">
          <pre>{{ JSON.stringify(createSectionResult.data || createSectionResult.error, null, 2) }}</pre>
        </div>
      </div>
      
      <div class="tool-card">
        <h2>4. Tester la création d'un produit</h2>
        <p>Essaie de créer un produit avec une section de menu spécifique</p>
        
        <div class="form-group">
          <label>ID de section à utiliser:</label>
          <input v-model="testSectionId" type="number" class="form-control" min="1" />
        </div>
        
        <button @click="testProductCreation" class="btn primary">
          <i class="fas fa-vial"></i> Tester la création de produit
        </button>
        
        <div v-if="createProductResult" class="result-box" :class="createProductResult.success ? 'success' : 'error'">
          <div v-if="createProductResult.success">
            <h3>Produit créé avec succès!</h3>
            <pre>{{ JSON.stringify(createProductResult.data, null, 2) }}</pre>
          </div>
          <div v-else>
            <h3>Erreur lors de la création du produit</h3>
            <pre>{{ JSON.stringify(createProductResult.data || createProductResult.error, null, 2) }}</pre>
          </div>
        </div>
      </div>
      
      <div class="tool-card solutions-card">
        <h2>Solutions possibles</h2>
        <div class="solution" v-if="menuSectionsResult && !menuSectionsResult.success">
          <h3>1. Problème d'accès à l'API des sections</h3>
          <p>L'API pour les sections de menu n'est pas accessible. Vérifiez:</p>
          <ul>
            <li>Le backend est-il en cours d'exécution?</li>
            <li>L'URL de l'API est-elle correcte?</li>
            <li>Les routes pour les sections de menu sont-elles définies dans le backend?</li>
          </ul>
        </div>
        
        <div class="solution" v-if="menuSectionsResult && menuSectionsResult.success && menuSectionsResult.data?.length === 0">
          <h3>2. Aucune section de menu n'existe</h3>
          <p>Vous devez créer des sections de menu avant de pouvoir ajouter des produits.</p>
          <p>Solution: Utilisez le bouton "Créer une section de test" ci-dessus ou créez-en une depuis l'interface utilisateur.</p>
        </div>
        
        <div class="solution" v-if="createProductResult && !createProductResult.success">
          <h3>3. Format de données incorrect</h3>
          <p>Le format des données envoyées pour menu_section_id pourrait être incorrect.</p>
          <p>Solutions:</p>
          <ul>
            <li>Assurez-vous que menu_section_id est envoyé comme un nombre entier, pas comme une chaîne</li>
            <li>Vérifiez la migration de base de données pour vous assurer que le champ est défini correctement</li>
          </ul>
        </div>
        
        <div class="solution">
          <h3>4. Solution manuelle</h3>
          <p>Si les solutions automatiques ne fonctionnent pas, essayez de:</p>
          <ol>
            <li>Vérifier le modèle Product dans le backend pour comprendre la validation</li>
            <li>Regarder les logs du serveur backend pour plus de détails sur l'erreur</li>
            <li>Vérifier la table des sections de menu dans la base de données</li>
          </ol>
        </div>
        
        <div class="actions">
          <button @click="navigateToMenuSections" class="btn secondary">
            <i class="fas fa-external-link-alt"></i> Aller à la page des sections
          </button>
          <button @click="navigateBack" class="btn secondary">
            <i class="fas fa-arrow-left"></i> Retour au formulaire de produit
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import debugService from '@/utils/debug-service';

// État
const router = useRouter();
const connectionResult = ref(null);
const menuSectionsResult = ref(null);
const createSectionResult = ref(null);
const createProductResult = ref(null);
const testSectionId = ref(1);

// Fonctions de diagnostic
const testConnection = async () => {
  connectionResult.value = await debugService.testApiConnection();
};

const checkMenuSections = async () => {
  menuSectionsResult.value = await debugService.debugMenuSections();
  
  // Si des sections sont trouvées, prendre le premier ID pour le test
  if (menuSectionsResult.value.success && 
      menuSectionsResult.value.data && 
      menuSectionsResult.value.data.length > 0) {
    testSectionId.value = menuSectionsResult.value.data[0].id;
  }
};

const createMenuSection = async () => {
  createSectionResult.value = await debugService.createTestMenuSection();
  
  // Si la création réussit, mettre à jour la liste des sections
  if (createSectionResult.value.success) {
    await checkMenuSections();
  }
};

const testProductCreation = async () => {
  // Créer un produit de test avec l'ID de section spécifié
  createProductResult.value = await debugService.debugProductCreation({
    name: "Produit Test",
    description: "Produit créé pour tester le menu_section_id",
    price: 9.99,
    category_id: 1,
    menu_section_id: parseInt(testSectionId.value, 10)
  });
};

// Navigation
const navigateToMenuSections = () => {
  router.push('/menu-sections');
};

const navigateBack = () => {
  router.go(-1);
};
</script>

<style scoped>
.diagnostic-page {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

h1 {
  color: #333;
  margin-bottom: 20px;
  border-bottom: 2px solid #eee;
  padding-bottom: 10px;
}

.tools-section {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(500px, 1fr));
  gap: 20px;
}

.tool-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  padding: 20px;
  margin-bottom: 20px;
}

.tool-card h2 {
  margin-top: 0;
  color: #1976d2;
  font-size: 1.3rem;
  margin-bottom: 10px;
}

.solutions-card {
  grid-column: 1 / -1;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: 4px;
  border: none;
  font-weight: 500;
  cursor: pointer;
  margin-top: 10px;
}

.btn i {
  font-size: 0.9rem;
}

.primary {
  background-color: #1976d2;
  color: white;
}

.primary:hover {
  background-color: #1565c0;
}

.secondary {
  background-color: #f1f1f1;
  color: #333;
}

.secondary:hover {
  background-color: #e5e5e5;
}

.result-box {
  margin-top: 15px;
  padding: 15px;
  border-radius: 4px;
  max-height: 300px;
  overflow: auto;
}

.success {
  background-color: #e8f5e9;
  border: 1px solid #c8e6c9;
}

.error {
  background-color: #ffebee;
  border: 1px solid #ffcdd2;
}

pre {
  white-space: pre-wrap;
  margin: 0;
  font-family: monospace;
  font-size: 0.9rem;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}

th, td {
  padding: 8px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

th {
  background-color: #f5f5f5;
  font-weight: 600;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-control {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 16px;
}

.warning-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background-color: #fff3e0;
  padding: 10px;
  border-radius: 4px;
  margin-top: 10px;
}

.warning-box i {
  color: #ff9800;
  font-size: 1.2rem;
}

.solution {
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #eee;
}

.solution h3 {
  color: #e74c3c;
  margin-bottom: 10px;
  font-size: 1.1rem;
}

.solution ul, .solution ol {
  margin-left: 20px;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
</style> 