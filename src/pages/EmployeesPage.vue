<template>
  <div class="employees-page">
    <h1 class="page-title">Gestion des Employés</h1>

    <!-- Barre d'actions -->
    <div class="action-bar">
      <div class="search-filter">
        <input
          type="text"
          v-model="searchQuery"
          placeholder="Rechercher un employé..."
          class="search-input"
        />
        <select v-model="statusFilter" class="filter-select">
          <option value="all">Tous les statuts</option>
          <option value="active">Actifs</option>
          <option value="inactive">Inactifs</option>
        </select>
      </div>
      <button @click="createNewEmployee()" class="btn btn-primary">
        <i class="fas fa-plus"></i> Nouvel Employé
      </button>
    </div>

    <!-- Notifications -->
    <div v-if="notification.show" :class="['notification', notification.type]">
      {{ notification.message }}
    </div>

    <!-- Chargement -->
    <div v-if="loading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>Chargement des employés...</p>
    </div>

    <!-- État vide -->
    <div v-else-if="filteredEmployees.length === 0" class="empty-state">
      <i class="fas fa-user-tie empty-icon"></i>
      <p>Aucun employé trouvé. Ajoutez-en un nouveau!</p>
    </div>

    <!-- Liste des employés -->
    <div v-else class="employees-list">
      <div v-for="employee in filteredEmployees" :key="employee.id" class="employee-card">
        <div class="employee-header">
          <div class="employee-avatar">
            <img :src="employee.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(employee.name) + '&background=random'" :alt="employee.name">
          </div>
          <div class="employee-info">
            <h3>{{ employee.name }}</h3>
            <p class="employee-role">{{ employee.role || 'Sans rôle' }}</p>
            <div class="status-badge" :class="employee.active ? 'active' : 'inactive'">
              {{ employee.active ? 'Actif' : 'Inactif' }}
            </div>
          </div>
        </div>
        
        <div class="employee-body">
          <div class="info-row">
            <i class="fas fa-envelope"></i>
            <span>{{ employee.email || 'Email non défini' }}</span>
          </div>
          <div class="info-row">
            <i class="fas fa-phone"></i>
            <span>{{ employee.phone || 'Téléphone non défini' }}</span>
          </div>
          <div class="info-row">
            <i class="fas fa-calendar-alt"></i>
            <span>Embauché le {{ formatDate(employee.hired_at) }}</span>
          </div>
        </div>
        
        <div class="employee-actions">
          <button @click="editEmployee(employee)" class="btn btn-edit" title="Modifier">
            <i class="fas fa-edit"></i>
          </button>
          <button @click="openScheduleForm(employee)" class="btn btn-schedule" title="Horaire">
            <i class="fas fa-calendar"></i>
          </button>
          <button @click="openAttendanceForm(employee)" class="btn btn-attendance" title="Présence">
            <i class="fas fa-user-clock"></i>
          </button>
          <button @click="viewPerformance(employee)" class="btn btn-performance" title="Performance">
            <i class="fas fa-chart-line"></i>
          </button>
          <button @click="confirmDelete(employee)" class="btn btn-delete" title="Supprimer">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Modal de création/édition d'employé -->
    <div v-if="showForm" class="modal-overlay" @click.self="showForm = false">
      <div class="modal-container">
        <div class="modal-header">
          <h2>{{ editingEmployee ? 'Modifier l\'employé' : 'Ajouter un nouvel employé' }}</h2>
          <button @click="showForm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        
        <div class="modal-body">
          <div class="form-group">
            <label for="name">Nom complet</label>
            <input 
              id="name" 
              type="text" 
              v-model="newEmployee.name" 
              class="form-control"
              placeholder="Nom et prénom"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="email">Email</label>
            <input 
              id="email" 
              type="email" 
              v-model="newEmployee.email" 
              class="form-control"
              placeholder="email@example.com"
            />
          </div>
          
          <div class="form-group">
            <label for="phone">Téléphone</label>
            <input 
              id="phone" 
              type="tel" 
              v-model="newEmployee.phone" 
              class="form-control"
              placeholder="0123456789"
            />
          </div>
          
          <div class="form-group">
            <label for="role">Rôle / Poste</label>
            <input 
              id="role" 
              type="text" 
              v-model="newEmployee.role" 
              class="form-control"
              placeholder="Ex: Chef de cuisine, Serveur, etc."
            />
          </div>
          
          <div class="form-group">
            <label for="hired_at">Date d'embauche</label>
            <input 
              id="hired_at" 
              type="date" 
              v-model="newEmployee.hired_at" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="restaurant_id">Restaurant</label>
            <select v-model="newEmployee.restaurant_id" class="form-control">
              <option v-for="restaurant in restaurants" :key="restaurant.id" :value="restaurant.id">{{ restaurant.name }}</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="user_id">Utilisateur</label>
            <select v-model="newEmployee.user_id" class="form-control">
              <option v-for="user in users" :key="user.id" :value="user.id">{{ user.name }}</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="employee_number">Numéro d'employé</label>
            <input 
              id="employee_number" 
              type="text" 
              v-model="newEmployee.employee_number" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="position">Poste occupé</label>
            <input 
              id="position" 
              type="text" 
              v-model="newEmployee.position" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="department">Département</label>
            <input 
              id="department" 
              type="text" 
              v-model="newEmployee.department" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="start_date">Date de début</label>
            <input 
              id="start_date" 
              type="date" 
              v-model="newEmployee.start_date" 
              class="form-control"
            />
          </div>
          
          <div class="form-group">
            <label for="contract_type">Type de contrat</label>
            <select v-model="newEmployee.contract_type" class="form-control">
              <option v-for="contract in contractTypes" :key="contract" :value="contract">{{ contract }}</option>
            </select>
          </div>
          
          <div class="form-group form-checkbox">
            <input 
              id="active" 
              type="checkbox" 
              v-model="newEmployee.active" 
            />
            <label for="active">Employé actif</label>
          </div>
        </div>
        
        <div class="modal-footer">
          <button @click="showForm = false" class="btn-cancel">Annuler</button>
          <button @click="saveEmployee()" class="btn-save">Enregistrer</button>
        </div>
      </div>
    </div>

    <!-- Modal de confirmation de suppression -->
    <div v-if="showDeleteConfirm" class="modal-overlay">
      <div class="modal-container delete-modal">
        <div class="modal-header">
          <h2>Confirmer la suppression</h2>
          <button @click="showDeleteConfirm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="warning-icon">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <p>Êtes-vous sûr de vouloir supprimer l'employé <strong>{{ selectedEmployee?.name }}</strong> ?</p>
          <p class="warning-text">Cette action est irréversible et supprimera toutes les données liées à cet employé.</p>
        </div>
        <div class="modal-footer">
          <button @click="showDeleteConfirm = false" class="btn-cancel">Annuler</button>
          <button @click="deleteEmployee()" class="btn-delete">Supprimer</button>
        </div>
      </div>
    </div>
    
    <!-- Modal d'horaire -->
    <div v-if="showScheduleForm" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <h2>Horaire de {{ selectedEmployee?.name }}</h2>
          <button @click="showScheduleForm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Jours de travail</label>
            <div class="days-checkboxes">
              <div v-for="day in ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche']" 
                 :key="day" class="day-checkbox">
                <input type="checkbox" :id="'day-' + day" :value="day" v-model="scheduleData.days">
                <label :for="'day-' + day">{{ day }}</label>
              </div>
            </div>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="start_time">Heure de début</label>
              <input type="time" id="start_time" v-model="scheduleData.start_time" class="form-control">
            </div>
            
            <div class="form-group">
              <label for="end_time">Heure de fin</label>
              <input type="time" id="end_time" v-model="scheduleData.end_time" class="form-control">
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showScheduleForm = false" class="btn-cancel">Annuler</button>
          <button @click="saveSchedule()" class="btn-save">Enregistrer</button>
        </div>
      </div>
    </div>
    
    <!-- Modal de présence -->
    <div v-if="showAttendanceForm" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <h2>Présence de {{ selectedEmployee?.name }}</h2>
          <button @click="showAttendanceForm = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="attendance_date">Date</label>
            <input type="date" id="attendance_date" v-model="attendanceData.date" class="form-control">
          </div>
          
          <div class="form-group">
            <label for="attendance_status">Statut</label>
            <select id="attendance_status" v-model="attendanceData.status" class="form-control">
              <option value="present">Présent</option>
              <option value="absent">Absent</option>
              <option value="late">En retard</option>
              <option value="leave">Congé</option>
              <option value="sick">Maladie</option>
            </select>
          </div>
          
          <div class="form-group">
            <label for="attendance_notes">Notes</label>
            <textarea id="attendance_notes" v-model="attendanceData.notes" rows="3" class="form-control"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button @click="showAttendanceForm = false" class="btn-cancel">Annuler</button>
          <button @click="saveAttendance()" class="btn-save">Enregistrer</button>
        </div>
      </div>
    </div>
    
    <!-- Modal de performance -->
    <div v-if="showPerformanceData" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <h2>Performance de {{ selectedEmployee?.name }}</h2>
          <button @click="showPerformanceData = false" class="close-btn">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="modal-body">
          <div v-if="performanceData" class="performance-stats">
            <div class="performance-item">
              <div class="performance-label">Évaluation moyenne</div>
              <div class="performance-value">
                <i class="fas fa-star"></i> {{ performanceData.ratings }}/5
              </div>
            </div>
            
            <div class="performance-item">
              <div class="performance-label">Commandes traitées</div>
              <div class="performance-value">
                <i class="fas fa-tasks"></i> {{ performanceData.ordersHandled }}
              </div>
            </div>
            
            <div class="performance-item">
              <div class="performance-label">Temps de service moyen</div>
              <div class="performance-value">
                <i class="fas fa-clock"></i> {{ performanceData.averageServiceTime }} min
              </div>
            </div>
            
            <div class="performance-item">
              <div class="performance-label">Satisfaction client</div>
              <div class="performance-value">
                <i class="fas fa-smile"></i> {{ performanceData.customerSatisfaction }}%
              </div>
            </div>
          </div>
          <div v-else class="loading-spinner-sm"></div>
        </div>
        <div class="modal-footer">
          <button @click="showPerformanceData = false" class="btn-cancel">Fermer</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import apiService from '@/services/api';
import axios from 'axios';

export default {
  name: 'EmployeesPage',
  data() {
    return {
      employees: [],
      loading: true,
      searchQuery: '',
      statusFilter: 'all',
      showForm: false,
      showScheduleForm: false,
      showAttendanceForm: false,
      showPerformanceData: false,
      showDeleteConfirm: false,
      editingEmployee: null,
      selectedEmployee: null,
      newEmployee: {
        name: '',
        email: '',
        phone: '',
        role: '',
        active: true,
        hired_at: new Date().toISOString().split('T')[0],
        restaurant_id: 1,
        user_id: 1,
        employee_number: '',
        position: '',
        department: '',
        start_date: new Date().toISOString().split('T')[0],
        contract_type: 'CDI',
        employee_id: null
      },
      scheduleData: {
        days: [],
        start_time: '09:00',
        end_time: '17:00',
        employee_id: null
      },
      attendanceData: {
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        notes: '',
        employee_id: null
      },
      performanceData: null,
      notification: {
        show: false,
        message: '',
        type: 'success',
        timeout: null
      },
      departments: ['Cuisine', 'Service', 'Bar', 'Administration', 'Réception'],
      contractTypes: ['CDI', 'CDD', 'Intérim', 'Stage', 'Alternance'],
      restaurants: [{ id: 1, name: 'Restaurant Principal' }],
      users: [{ id: 1, name: 'Admin' }]
    };
  },
  computed: {
    filteredEmployees() {
      if (!this.searchQuery && this.statusFilter === 'all') return this.employees;
      
      return this.employees.filter(employee => {
        // Filtre par recherche
        const matchesSearch = !this.searchQuery || 
          employee.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
          (employee.email && employee.email.toLowerCase().includes(this.searchQuery.toLowerCase())) ||
          (employee.role && employee.role.toLowerCase().includes(this.searchQuery.toLowerCase()));
        
        // Filtre par statut
        const matchesStatus = this.statusFilter === 'all' || 
          (this.statusFilter === 'active' && employee.active) ||
          (this.statusFilter === 'inactive' && !employee.active);
        
        return matchesSearch && matchesStatus;
      });
    }
  },
  created() {
    console.log('EmployeesPage created');
    this.fetchEmployees();
    this.fetchRestaurants();
    this.fetchUsers();
  },
  mounted() {
    console.log('EmployeesPage mounted');
    console.log('État initial du composant:', {
      showForm: this.showForm,
      employees: this.employees,
      newEmployee: this.newEmployee
    });
  },
  methods: {
    async fetchRestaurants() {
      try {
        // Récupération des restaurants depuis l'API
        const response = await apiService.restaurants.getAll();
        if (response && response.data) {
          this.restaurants = response.data;
        }
      } catch (error) {
        console.error('Erreur lors du chargement des restaurants:', error);
        // Garder les données de test
      }
    },
    
    async fetchUsers() {
      try {
        // Récupération des utilisateurs depuis l'API (si vous avez un endpoint pour cela)
        // const response = await apiService.users.getAll();
        // if (response && response.data) {
        //   this.users = response.data;
        // }
        
        // Ou utilisez des données de test si l'API n'est pas disponible
        this.users = [
          { id: 1, name: 'Admin' },
          { id: 2, name: 'Manager' },
          { id: 3, name: 'Utilisateur 1' }
        ];
      } catch (error) {
        console.error('Erreur lors du chargement des utilisateurs:', error);
      }
    },
    
    async fetchEmployees() {
      this.loading = true;
      try {
        const response = await apiService.employees.getAll();
        this.employees = response.data;
      } catch (error) {
        console.error('Erreur lors du chargement des employés:', error);
        this.showNotification('Erreur lors du chargement des employés', 'error');
        
        // Ajouter des données de test en développement
        if (process.env.NODE_ENV === 'development') {
          this.addMockEmployees();
        }
      } finally {
        this.loading = false;
      }
    },
    
    addMockEmployees() {
      this.employees = [
        {
          id: 1,
          name: 'Jean Dupont',
          email: 'jean.dupont@example.com',
          phone: '0123456789',
          role: 'Chef de cuisine',
          active: true,
          hired_at: '2021-05-15',
          restaurant_id: 1,
          user_id: 1,
          employee_number: 'EMP-2105-001',
          position: 'Chef de cuisine',
          department: 'Cuisine',
          start_date: '2021-05-15',
          contract_type: 'CDI',
          employee_id: 1
        },
        {
          id: 2,
          name: 'Marie Lambert',
          email: 'marie.lambert@example.com',
          phone: '0987654321',
          role: 'Serveuse',
          active: true,
          hired_at: '2022-01-10',
          restaurant_id: 1,
          user_id: 2,
          employee_number: 'EMP-2201-002',
          position: 'Serveuse',
          department: 'Service',
          start_date: '2022-01-10',
          contract_type: 'CDD',
          employee_id: 2
        },
        {
          id: 3,
          name: 'Pierre Martin',
          email: 'pierre.martin@example.com',
          phone: '0567891234',
          role: 'Barman',
          active: false,
          hired_at: '2020-11-20',
          restaurant_id: 1,
          user_id: 3,
          employee_number: 'EMP-2011-003',
          position: 'Barman',
          department: 'Bar',
          start_date: '2020-11-20',
          contract_type: 'CDI',
          employee_id: 3
        }
      ];
    },
    
    formatDate(dateString) {
      if (!dateString) return 'Date non définie';
      
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      return new Date(dateString).toLocaleDateString('fr-FR', options);
    },
    
    generateEmployeeNumber() {
      // Génération d'un numéro d'employé unique basé sur la date et un nombre aléatoire
      const date = new Date();
      const year = date.getFullYear().toString().substr(-2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
      return `EMP-${year}${month}-${random}`;
    },
    
    createNewEmployee() {
      console.log('Début de createNewEmployee');
      console.log('État initial:', {
        showForm: this.showForm,
        editingEmployee: this.editingEmployee,
        newEmployee: this.newEmployee
      });
      
      // Réinitialiser le formulaire avec des valeurs par défaut
      this.$set(this, 'newEmployee', {
        name: '',
        email: '',
        phone: '',
        role: '',
        active: true,
        hired_at: new Date().toISOString().split('T')[0],
        restaurant_id: this.restaurants.length > 0 ? this.restaurants[0].id : 1,
        user_id: this.users.length > 0 ? this.users[0].id : 1,
        employee_number: this.generateEmployeeNumber(),
        position: '',
        department: this.departments[0] || '',
        start_date: new Date().toISOString().split('T')[0],
        contract_type: this.contractTypes[0] || 'CDI',
        employee_id: null
      });
      
      console.log('Formulaire réinitialisé:', this.newEmployee);
      
      // Indiquer qu'on crée un nouvel employé (pas d'édition)
      this.$set(this, 'editingEmployee', null);
      
      // Afficher le formulaire
      this.$set(this, 'showForm', true);
      
      console.log('État final:', {
        showForm: this.showForm,
        editingEmployee: this.editingEmployee,
        newEmployee: this.newEmployee
      });
    },
    
    editEmployee(employee) {
      this.editingEmployee = employee;
      // Créer une copie des données pour éviter les modifications directes
      this.newEmployee = {
        name: employee.name,
        email: employee.email || '',
        phone: employee.phone || '',
        role: employee.role || '',
        active: employee.active,
        hired_at: employee.hired_at || new Date().toISOString().split('T')[0],
        restaurant_id: employee.restaurant_id || (this.restaurants.length > 0 ? this.restaurants[0].id : 1),
        user_id: employee.user_id || (this.users.length > 0 ? this.users[0].id : 1),
        employee_number: employee.employee_number || this.generateEmployeeNumber(),
        position: employee.position || '',
        department: employee.department || (this.departments.length > 0 ? this.departments[0] : ''),
        start_date: employee.start_date || new Date().toISOString().split('T')[0],
        contract_type: employee.contract_type || (this.contractTypes.length > 0 ? this.contractTypes[0] : 'CDI'),
        employee_id: employee.employee_id
      };
      // Afficher le formulaire d'édition
      this.showForm = true;
      
      console.log('Édition de l\'employé', employee.id, this.newEmployee);
    },
    
    openScheduleForm(employee) {
      this.selectedEmployee = employee;
      this.scheduleData = {
        days: [],
        start_time: '09:00',
        end_time: '17:00',
        employee_id: employee.employee_id
      };
      this.showScheduleForm = true;
    },
    
    openAttendanceForm(employee) {
      this.selectedEmployee = employee;
      this.attendanceData = {
        date: new Date().toISOString().split('T')[0],
        status: 'present',
        notes: '',
        employee_id: employee.employee_id
      };
      this.showAttendanceForm = true;
    },
    
    async viewPerformance(employee) {
      this.selectedEmployee = employee;
      this.loading = true;
      
      try {
        const response = await apiService.employees.getPerformance(employee.id);
        this.performanceData = response.data;
        this.showPerformanceData = true;
      } catch (error) {
        console.error('Erreur lors du chargement des performances:', error);
        this.showNotification('Erreur lors du chargement des données de performance', 'error');
        
        // Données de test en développement
        if (process.env.NODE_ENV === 'development') {
          this.performanceData = {
            ratings: 4.5,
            ordersHandled: 256,
            averageServiceTime: 15,
            customerSatisfaction: 92
          };
          this.showPerformanceData = true;
        }
      } finally {
        this.loading = false;
      }
    },
    
    confirmDelete(employee) {
      this.selectedEmployee = employee;
      this.showDeleteConfirm = true;
    },
    
    async saveEmployee() {
      // Vérification des champs requis
      const requiredFields = [
        { field: 'name', label: "Le nom de l'employé" },
        { field: 'email', label: "L'email de l'employé" },
        { field: 'restaurant_id', label: "Le restaurant" },
        { field: 'user_id', label: "L'utilisateur associé" },
        { field: 'employee_number', label: "Le numéro d'employé" },
        { field: 'position', label: "Le poste" },
        { field: 'department', label: "Le département" },
        { field: 'start_date', label: "La date de début" },
        { field: 'contract_type', label: "Le type de contrat" }
      ];
      
      for (const field of requiredFields) {
        if (!this.newEmployee[field.field]) {
          this.showNotification(`${field.label} est requis`, 'error');
          return;
        }
      }
      
      // Mise en forme des données avant l'envoi
      const employeeData = {
        ...this.newEmployee,
        // S'assurer que les champs sont dans le bon format
        name: this.newEmployee.name.trim(),
        email: this.newEmployee.email.trim(),
        phone: this.newEmployee.phone ? this.newEmployee.phone.trim() : '',
        role: this.newEmployee.role ? this.newEmployee.role.trim() : '',
        hired_at: this.newEmployee.hired_at,
        start_date: this.newEmployee.start_date,
        active: this.newEmployee.active === true,
        restaurant_id: Number(this.newEmployee.restaurant_id),
        user_id: Number(this.newEmployee.user_id),
        employee_number: this.newEmployee.employee_number.trim(),
        position: this.newEmployee.position.trim(),
        department: this.newEmployee.department.trim(),
        contract_type: this.newEmployee.contract_type.trim()
      };
      
      this.loading = true;
      
      try {
        let newEmployeeData;
        
        if (this.editingEmployee) {
          // Mise à jour d'un employé existant
          console.log('Mise à jour de l\'employé ID:', this.editingEmployee.id, employeeData);
          
          const response = await apiService.employees.update(this.editingEmployee.id, employeeData);
          newEmployeeData = response.data;
          console.log('Réponse API (update):', newEmployeeData);
          
          // Mise à jour locale
          const index = this.employees.findIndex(e => e.id === this.editingEmployee.id);
          if (index !== -1) {
            this.employees[index] = {
              ...this.employees[index],
              ...employeeData,
              id: this.editingEmployee.id
            };
          }
          
          this.showNotification(`L'employé ${employeeData.name} a été mis à jour avec succès`, 'success');
        } else {
          // Création d'un nouvel employé
          console.log('Création d\'un nouvel employé:', employeeData);
          
          const response = await apiService.employees.create(employeeData);
          newEmployeeData = response.data;
          console.log('Réponse API (create):', newEmployeeData);
          
          // Ajout local avec les données renvoyées par l'API
          if (newEmployeeData) {
            this.employees.push(newEmployeeData);
            this.showNotification(`L'employé ${employeeData.name} a été créé avec succès`, 'success');
          } else {
            throw new Error('Aucune donnée reçue de l\'API après création');
          }
        }
        
        this.showForm = false;
        this.editingEmployee = null;
      } catch (error) {
        console.error("Erreur lors de l'enregistrement de l'employé:", error);
        
        // Extraction et affichage des erreurs de validation (422)
        if (error.response && error.response.status === 422 && error.response.data.errors) {
          const validationErrors = Object.values(error.response.data.errors).flat().join(', ');
          this.showNotification(`Erreur de validation: ${validationErrors}`, 'error');
        } else {
          this.showNotification(`Erreur lors de l'enregistrement: ${error.message || 'Veuillez réessayer'}`, 'error');
        }
        
        // Mode développement - simulation
        if (process.env.NODE_ENV === 'development' && !this.editingEmployee) {
          console.log('Mode développement - création simulée malgré l\'erreur');
          const mockEmployee = {
            ...employeeData,
            id: Math.floor(Math.random() * 1000) + 10,
            created_at: new Date().toISOString()
          };
          
          this.employees.push(mockEmployee);
          this.showNotification(`[Mode dev] L'employé ${employeeData.name} a été créé localement`, 'success');
          this.showForm = false;
          this.editingEmployee = null;
        }
      } finally {
        this.loading = false;
      }
    },
    
    async saveSchedule() {
      if (!this.selectedEmployee) {
        this.showError('Veuillez sélectionner un employé.');
        return;
      }
      
      // Assurez-vous que employee_id est défini
      this.scheduleData.employee_id = this.selectedEmployee.id;
      
      // Créer l'objet de planification à envoyer
      const scheduleToSend = {
        employee_id: this.scheduleData.employee_id,
        monday: this.scheduleData.monday,
        tuesday: this.scheduleData.tuesday,
        wednesday: this.scheduleData.wednesday,
        thursday: this.scheduleData.thursday,
        friday: this.scheduleData.friday,
        saturday: this.scheduleData.saturday,
        sunday: this.scheduleData.sunday,
        monday_start: this.scheduleData.monday_start,
        monday_end: this.scheduleData.monday_end,
        tuesday_start: this.scheduleData.tuesday_start,
        tuesday_end: this.scheduleData.tuesday_end,
        wednesday_start: this.scheduleData.wednesday_start,
        wednesday_end: this.scheduleData.wednesday_end,
        thursday_start: this.scheduleData.thursday_start,
        thursday_end: this.scheduleData.thursday_end,
        friday_start: this.scheduleData.friday_start,
        friday_end: this.scheduleData.friday_end,
        saturday_start: this.scheduleData.saturday_start,
        saturday_end: this.scheduleData.saturday_end,
        sunday_start: this.scheduleData.sunday_start,
        sunday_end: this.scheduleData.sunday_end
      };
      
      this.isLoading = true;
      
      // Si c'est un nouvel horaire
      axios.post('/schedules', scheduleToSend)
        .then(() => {
          this.showSuccess('Horaire enregistré avec succès');
          this.closeScheduleModal();
          this.isLoading = false;
        })
        .catch(error => {
          this.isLoading = false;
          if (error.response && error.response.status === 422) {
            // Gestion des erreurs de validation
            const errors = error.response.data.errors;
            let errorMessage = 'Erreurs de validation:';
            for (const field in errors) {
              errorMessage += `\n- ${errors[field].join(', ')}`;
            }
            this.showError(errorMessage);
          } else {
            this.showError('Erreur lors de l\'enregistrement de l\'horaire');
            console.error('Erreur lors de l\'enregistrement de l\'horaire:', error);
          }
        });
    },
    
    saveAttendance() {
      if (!this.selectedEmployee) {
        this.showError('Veuillez sélectionner un employé.');
        return;
      }
      
      // Assurez-vous que employee_id est défini
      this.attendanceData.employee_id = this.selectedEmployee.id;
      
      // Créer l'objet de présence à envoyer
      const attendanceToSend = {
        employee_id: this.attendanceData.employee_id,
        date: this.attendanceData.date,
        status: this.attendanceData.status,
        notes: this.attendanceData.notes
      };
      
      this.isLoading = true;
      
      // Si c'est une nouvelle présence
      axios.post('/attendances', attendanceToSend)
        .then(() => {
          this.showSuccess('Présence enregistrée avec succès');
          this.closeAttendanceModal();
          this.isLoading = false;
        })
        .catch(error => {
          this.isLoading = false;
          if (error.response && error.response.status === 422) {
            // Gestion des erreurs de validation
            const errors = error.response.data.errors;
            let errorMessage = 'Erreurs de validation:';
            for (const field in errors) {
              errorMessage += `\n- ${errors[field].join(', ')}`;
            }
            this.showError(errorMessage);
          } else {
            this.showError('Erreur lors de l\'enregistrement de la présence');
            console.error('Erreur lors de l\'enregistrement de la présence:', error);
          }
        });
    },
    
    async deleteEmployee() {
      if (!this.selectedEmployee) {
        this.showNotification('Erreur: Aucun employé sélectionné', 'error');
        return;
      }
      
      try {
        if (process.env.NODE_ENV === 'development') {
          console.log('Mode développement: Simulation de suppression de l\'employé', this.selectedEmployee.id);
          // En développement, on peut simuler la suppression
          await new Promise(resolve => setTimeout(resolve, 500)); // Simuler un délai réseau
        } else {
          // En production, appel API réel
          await apiService.employees.delete(this.selectedEmployee.id);
        }
        
        // Suppression locale
        this.employees = this.employees.filter(e => e.id !== this.selectedEmployee.id);
        
        this.showNotification(`L'employé ${this.selectedEmployee.name} a été supprimé`, 'success');
        this.showDeleteConfirm = false;
        this.selectedEmployee = null;
      } catch (error) {
        console.error("Erreur lors de la suppression de l'employé:", error);
        
        if (process.env.NODE_ENV === 'development') {
          // En mode développement, on supprime quand même de la liste locale
          this.employees = this.employees.filter(e => e.id !== this.selectedEmployee.id);
          this.showNotification(`[Mode dev] L'employé ${this.selectedEmployee.name} a été supprimé localement`, 'success');
          this.showDeleteConfirm = false;
          this.selectedEmployee = null;
        } else {
          this.showNotification("Erreur lors de la suppression de l'employé", 'error');
        }
      }
    },
    
    showNotification(message, type = 'success') {
      if (this.notification.timeout) {
        clearTimeout(this.notification.timeout);
      }
      
      this.notification = {
        show: true,
        message,
        type,
        timeout: setTimeout(() => {
          this.notification.show = false;
        }, 3000)
      };
    },
    showError(message) {
      this.showNotification(message, 'error');
    },
    showSuccess(message) {
      this.showNotification(message, 'success');
    },
    closeScheduleModal() {
      this.showScheduleForm = false;
    },
    closeAttendanceModal() {
      this.showAttendanceForm = false;
    }
  }
};
</script>

<style scoped>
.employees-page {
  padding: 1.5rem;
}

.page-title {
  margin-bottom: 1.5rem;
  color: #333;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.search-filter {
  display: flex;
  gap: 1rem;
  flex: 1;
  max-width: 600px;
}

.search-input {
  flex: 1;
  padding: 0.6rem 1rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 0.9rem;
}

.filter-select {
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  min-width: 150px;
}

.btn-primary {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary:hover {
  background-color: #388e3c;
}

.notification {
  padding: 1rem 1.5rem;
  border-radius: 4px;
  margin-bottom: 1.5rem;
  font-weight: 500;
}

.notification.success {
  background-color: #e8f5e9;
  color: #2e7d32;
  border-left: 4px solid #2e7d32;
}

.notification.error {
  background-color: #ffebee;
  color: #c62828;
  border-left: 4px solid #c62828;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 2rem;
  color: #666;
}

.loading-spinner {
  border: 4px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 4px solid #4caf50;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  color: #9e9e9e;
  text-align: center;
}

.empty-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.employees-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.employee-card {
  border-radius: 8px;
  overflow: hidden;
  background-color: white;
  border: 1px solid #e0e0e0;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.employee-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(0, 0, 0, 0.1);
}

.employee-header {
  display: flex;
  padding: 1.2rem;
  background-color: #f5f5f5;
  border-bottom: 1px solid #e0e0e0;
}

.employee-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  overflow: hidden;
  margin-right: 1rem;
  border: 2px solid white;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.employee-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.employee-info {
  flex: 1;
}

.employee-info h3 {
  margin: 0 0 0.25rem 0;
  font-size: 1.2rem;
  color: #333;
}

.employee-role {
  margin: 0 0 0.5rem 0;
  color: #666;
  font-size: 0.9rem;
}

.status-badge {
  display: inline-block;
  padding: 0.2rem 0.6rem;
  border-radius: 50px;
  font-size: 0.75rem;
  font-weight: 500;
}

.status-badge.active {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.status-badge.inactive {
  background-color: #f5f5f5;
  color: #616161;
}

.employee-body {
  padding: 1.2rem;
}

.info-row {
  display: flex;
  align-items: center;
  margin-bottom: 0.8rem;
}

.info-row i {
  width: 20px;
  color: #666;
  margin-right: 0.8rem;
}

.employee-actions {
  display: flex;
  padding: 0.8rem;
  background-color: #fafafa;
  border-top: 1px solid #e0e0e0;
  justify-content: space-around;
}

.btn {
  border: none;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem;
  min-width: 35px;
  min-height: 35px;
  font-size: 0.9rem;
  transition: all 0.2s ease;
}

.btn-edit {
  background-color: #e3f2fd;
  color: #1976d2;
}

.btn-edit:hover {
  background-color: #bbdefb;
}

.btn-schedule {
  background-color: #e8f5e9;
  color: #2e7d32;
}

.btn-schedule:hover {
  background-color: #c8e6c9;
}

.btn-attendance {
  background-color: #e0f7fa;
  color: #0097a7;
}

.btn-attendance:hover {
  background-color: #b2ebf2;
}

.btn-performance {
  background-color: #fff8e1;
  color: #ff8f00;
}

.btn-performance:hover {
  background-color: #ffecb3;
}

.btn-delete {
  background-color: #ffebee;
  color: #c62828;
}

.btn-delete:hover {
  background-color: #ffcdd2;
}

@media (max-width: 768px) {
  .employees-list {
    grid-template-columns: 1fr;
  }
  
  .search-filter {
    flex-direction: column;
    gap: 0.5rem;
  }
}

/* Ajouts pour les modaux */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal-container {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.delete-modal {
  max-width: 450px;
}

.modal-header {
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-header h2 {
  margin: 0;
  font-size: 1.3rem;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.2rem;
  color: #666;
}

.modal-body {
  padding: 1.5rem;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 500;
  color: #555;
}

.form-control {
  width: 100%;
  padding: 0.6rem;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 1rem;
}

.form-checkbox {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.form-checkbox label {
  margin-bottom: 0;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
}

.btn-cancel {
  background-color: #f5f5f5;
  color: #616161;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-cancel:hover {
  background-color: #e0e0e0;
}

.btn-save {
  background-color: #4caf50;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-save:hover {
  background-color: #388e3c;
}

.btn-delete {
  background-color: #f44336;
  color: white;
  border: none;
  padding: 0.6rem 1.2rem;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
}

.btn-delete:hover {
  background-color: #d32f2f;
}

.warning-icon {
  display: flex;
  justify-content: center;
  margin-bottom: 1rem;
}

.warning-icon i {
  font-size: 3rem;
  color: #f44336;
}

.delete-modal .modal-body p {
  text-align: center;
  margin-bottom: 1rem;
}

.warning-text {
  color: #d32f2f;
  font-size: 0.9rem;
}

/* Styles pour les nouveaux composants */
.days-checkboxes {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 5px;
}

.day-checkbox {
  display: flex;
  align-items: center;
  gap: 5px;
}

.form-row {
  display: flex;
  gap: 20px;
}

.form-row .form-group {
  flex: 1;
}

.performance-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.performance-item {
  background-color: #f9f9f9;
  border-radius: 8px;
  padding: 15px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.performance-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.performance-value {
  font-size: 22px;
  font-weight: bold;
  color: #333;
}

.performance-value i {
  color: #4caf50;
  margin-right: 5px;
}

.loading-spinner-sm {
  border: 3px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top: 3px solid #4caf50;
  width: 25px;
  height: 25px;
  animation: spin 1s linear infinite;
  margin: 20px auto;
}
</style>
