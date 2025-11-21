<template>
  <div class="pagination-container">
    <div class="pagination-controls">
      <button 
        class="pagination-btn" 
        :disabled="currentPage === 1" 
        @click="onPageChange(currentPage - 1)"
      >
        <i class="fas fa-chevron-left"></i>
      </button>
      
      <div class="pagination-pages">
        <template v-for="page in displayedPages" :key="page">
          <button 
            v-if="page !== '...'" 
            class="pagination-page" 
            :class="{ active: page === currentPage }"
            @click="onPageChange(page)"
          >
            {{ page }}
          </button>
          <span v-else class="pagination-ellipsis">...</span>
        </template>
      </div>
      
      <button 
        class="pagination-btn" 
        :disabled="currentPage === totalPages" 
        @click="onPageChange(currentPage + 1)"
      >
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>
    
    <div class="pagination-items-per-page">
      <span>Éléments par page:</span>
      <select v-model="localItemsPerPage" @change="onItemsPerPageChange">
        <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
export default {
  name: 'Pagination',
  props: {
    totalItems: {
      type: Number,
      required: true
    },
    currentPage: {
      type: Number,
      required: true
    },
    itemsPerPage: {
      type: Number,
      default: 10
    }
  },
  data() {
    return {
      localItemsPerPage: this.itemsPerPage,
      itemsPerPageOptions: [6, 12, 24, 48]
    }
  },
  computed: {
    totalPages() {
      return Math.ceil(this.totalItems / this.itemsPerPage) || 1
    },
    displayedPages() {
      const maxVisiblePages = 5
      const pages = []
      
      if (this.totalPages <= maxVisiblePages) {
        // Si peu de pages, afficher toutes les pages
        for (let i = 1; i <= this.totalPages; i++) {
          pages.push(i)
        }
      } else {
        // Toujours afficher la première page
        pages.push(1)
        
        // Calculer les pages du milieu
        const startPage = Math.max(2, this.currentPage - 1)
        const endPage = Math.min(this.totalPages - 1, this.currentPage + 1)
        
        // Ajouter des ellipses si nécessaire
        if (startPage > 2) {
          pages.push('...')
        }
        
        // Ajouter les pages du milieu
        for (let i = startPage; i <= endPage; i++) {
          pages.push(i)
        }
        
        // Ajouter des ellipses si nécessaire
        if (endPage < this.totalPages - 1) {
          pages.push('...')
        }
        
        // Toujours afficher la dernière page
        pages.push(this.totalPages)
      }
      
      return pages
    }
  },
  methods: {
    onPageChange(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.$emit('page-change', page)
      }
    },
    onItemsPerPageChange() {
      this.$emit('items-per-page-change', this.localItemsPerPage)
    }
  }
}
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 20px;
  flex-wrap: wrap;
  gap: 15px;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-pages {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-btn, .pagination-page {
  min-width: 36px;
  height: 36px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: white;
  border: 1px solid #dcdfe6;
  cursor: pointer;
  transition: all 0.3s;
}

.pagination-btn:hover:not(:disabled), 
.pagination-page:hover:not(.active) {
  background: #f5f7fa;
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.pagination-page.active {
  background: #409eff;
  color: white;
  border-color: #409eff;
}

.pagination-ellipsis {
  padding: 0 5px;
}

.pagination-items-per-page {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pagination-items-per-page select {
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  background: white;
}
</style> 