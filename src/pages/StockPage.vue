<template>
  <div class="stock-page">
    <div class="page-header">
      <h1>Gestion du Stock</h1>
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        Ajouter un article
      </el-button>
    </div>

    <!-- Filtres -->
    <div class="filters">
      <el-input
        v-model="searchQuery"
        placeholder="Rechercher un article..."
        class="search-input"
        clearable
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>

      <el-select v-model="categoryFilter" placeholder="Catégorie" clearable>
        <el-option
          v-for="category in categories"
          :key="category.id"
          :label="category.name"
          :value="category.id"
        />
      </el-select>
    </div>

    <!-- Tableau des articles -->
    <el-table
      :data="filteredItems"
      style="width: 100%"
      v-loading="loading"
      border
    >
      <el-table-column prop="name" label="Nom" sortable />
      <el-table-column prop="category" label="Catégorie" sortable />
      <el-table-column prop="quantity" label="Quantité" sortable />
      <el-table-column prop="unit" label="Unité" />
      <el-table-column prop="minQuantity" label="Quantité minimale" />
      <el-table-column label="Actions" width="200">
        <template #default="{ row }">
          <el-button-group>
            <el-button
              type="primary"
              size="small"
              @click="showEditDialog(row)"
            >
              <el-icon><Edit /></el-icon>
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="openQuantityDialog(row)"
            >
              <el-icon><Plus /></el-icon>
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="confirmDelete(row)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
          </el-button-group>
        </template>
      </el-table-column>
    </el-table>

    <!-- Dialog d'ajout/modification -->
    <el-dialog
      :title="editingItem ? 'Modifier l\'article' : 'Ajouter un article'"
      v-model="showAddDialog"
      width="500px"
    >
      <el-form :model="itemForm" label-width="120px">
        <el-form-item label="Nom">
          <el-input v-model="itemForm.name" />
        </el-form-item>
        <el-form-item label="Catégorie">
          <el-select v-model="itemForm.categoryId" placeholder="Sélectionner une catégorie">
            <el-option
              v-for="category in categories"
              :key="category.id"
              :label="category.name"
              :value="category.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="Quantité">
          <el-input-number v-model="itemForm.quantity" :min="0" />
        </el-form-item>
        <el-form-item label="Unité">
          <el-input v-model="itemForm.unit" />
        </el-form-item>
        <el-form-item label="Quantité minimale">
          <el-input-number v-model="itemForm.minQuantity" :min="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showAddDialog = false">Annuler</el-button>
          <el-button type="primary" @click="saveItem">
            {{ editingItem ? 'Modifier' : 'Ajouter' }}
          </el-button>
        </span>
      </template>
    </el-dialog>

    <!-- Dialog de mise à jour de quantité -->
    <el-dialog
      title="Mettre à jour la quantité"
      v-model="showQuantityDialog"
      width="400px"
    >
      <el-form :model="quantityForm" label-width="120px">
        <el-form-item label="Quantité">
          <el-input-number
            v-model="quantityForm.quantity"
            :min="0"
            :step="1"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="showQuantityDialog = false">Annuler</el-button>
          <el-button type="primary" @click="updateQuantity">
            Mettre à jour
          </el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Edit, Delete } from '@element-plus/icons-vue'
import { stockService } from '@/services/stockService'

// États
const items = ref([])
const loading = ref(false)
const searchQuery = ref('')
const categoryFilter = ref('')
const showAddDialog = ref(false)
const showQuantityDialog = ref(false)
const editingItem = ref(null)
const categories = ref([
  { id: 1, name: 'Boissons' },
  { id: 2, name: 'Aliments' },
  { id: 3, name: 'Équipement' }
])

// Formulaires
const itemForm = ref({
  name: '',
  categoryId: '',
  quantity: 0,
  unit: '',
  minQuantity: 0
})

const quantityForm = ref({
  quantity: 0
})

// Filtrage des articles
const filteredItems = computed(() => {
  return items.value.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchesCategory = !categoryFilter.value || item.categoryId === categoryFilter.value
    return matchesSearch && matchesCategory
  })
})

// Chargement des données
const loadItems = async () => {
  loading.value = true
  try {
    items.value = await stockService.getAll()
  } catch (error) {
    ElMessage.error('Erreur lors du chargement des articles')
  } finally {
    loading.value = false
  }
}

// Gestion des articles
const saveItem = async () => {
  try {
    if (editingItem.value) {
      await stockService.update(editingItem.value.id, itemForm.value)
      ElMessage.success('Article modifié avec succès')
    } else {
      await stockService.create(itemForm.value)
      ElMessage.success('Article ajouté avec succès')
    }
    showAddDialog.value = false
    loadItems()
  } catch (error) {
    ElMessage.error('Erreur lors de la sauvegarde de l\'article')
  }
}

const showEditDialog = (item) => {
  editingItem.value = item
  itemForm.value = { ...item }
  showAddDialog.value = true
}

const confirmDelete = async (item) => {
  try {
    await ElMessageBox.confirm(
      'Êtes-vous sûr de vouloir supprimer cet article ?',
      'Confirmation',
      {
        confirmButtonText: 'Oui',
        cancelButtonText: 'Non',
        type: 'warning'
      }
    )
    await stockService.delete(item.id)
    ElMessage.success('Article supprimé avec succès')
    loadItems()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('Erreur lors de la suppression de l\'article')
    }
  }
}

// Gestion des quantités
const openQuantityDialog = (item) => {
  editingItem.value = item
  quantityForm.value.quantity = item.quantity
  showQuantityDialog.value = true
}

const updateQuantity = async () => {
  try {
    await stockService.updateStockQuantity(editingItem.value.id, quantityForm.value.quantity)
    ElMessage.success('Quantité mise à jour avec succès')
    showQuantityDialog.value = false
    loadItems()
  } catch (error) {
    ElMessage.error('Erreur lors de la mise à jour de la quantité')
  }
}

// Initialisation
onMounted(() => {
  loadItems()
})
</script>

<style scoped>
.stock-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.filters {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}

.search-input {
  width: 300px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style> 