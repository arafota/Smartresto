<template>
  <div class="pagination-container" v-if="totalPages > 1">
    <div class="pagination">
      <!-- Bouton précédent -->
      <button 
        @click="changePage(currentPage - 1)" 
        :disabled="currentPage === 1"
        class="pagination-button"
      >
        <i class="fas fa-chevron-left"></i>
      </button>
      
      <!-- Première page -->
      <button 
        v-if="showFirstButton" 
        @click="changePage(1)" 
        :class="['pagination-button', currentPage === 1 ? 'active' : '']"
      >
        1
      </button>
      
      <!-- Ellipsis pour début -->
      <span v-if="startEllipsis" class="ellipsis">...</span>
      
      <!-- Pages centrales -->
      <button 
        v-for="page in displayedPages" 
        :key="page" 
        @click="changePage(page)"
        :class="['pagination-button', currentPage === page ? 'active' : '']"
      >
        {{ page }}
      </button>
      
      <!-- Ellipsis pour fin -->
      <span v-if="endEllipsis" class="ellipsis">...</span>
      
      <!-- Dernière page -->
      <button 
        v-if="showLastButton" 
        @click="changePage(totalPages)" 
        :class="['pagination-button', currentPage === totalPages ? 'active' : '']"
      >
        {{ totalPages }}
      </button>
      
      <!-- Bouton suivant -->
      <button 
        @click="changePage(currentPage + 1)" 
        :disabled="currentPage === totalPages"
        class="pagination-button"
      >
        <i class="fas fa-chevron-right"></i>
      </button>
    </div>
    
    <!-- Sélecteur de pages par page si activé -->
    <div v-if="showItemsPerPage" class="items-per-page">
      <label for="itemsPerPage">Par page:</label>
      <select 
        id="itemsPerPage" 
        v-model="localItemsPerPage"
        @change="changeItemsPerPage"
      >
        <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
          {{ option }}
        </option>
      </select>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PagePagination',
  props: {
    // Nombre total d'éléments
    totalItems: {
      type: Number,
      required: true
    },
    // Nombre d'éléments par page
    itemsPerPage: {
      type: Number,
      default: 10
    },
    // Page courante
    currentPage: {
      type: Number,
      default: 1
    },
    // Nombre de pages à afficher avant et après la page courante
    maxPageButtons: {
      type: Number,
      default: 3
    },
    // Afficher le sélecteur d'éléments par page
    showItemsPerPage: {
      type: Boolean,
      default: true
    },
    // Options pour le sélecteur d'éléments par page
    itemsPerPageOptions: {
      type: Array,
      default: () => [5, 10, 20, 50, 100]
    }
  },
  data() {
    return {
      localItemsPerPage: this.itemsPerPage
    }
  },
  computed: {
    // Calcul du nombre total de pages
    totalPages() {
      return Math.ceil(this.totalItems / this.itemsPerPage)
    },
    
    // Pages à afficher dans la pagination
    displayedPages() {
      if (this.totalPages <= this.maxPageButtons * 2 + 1) {
        // Si on a peu de pages, on les affiche toutes
        return Array.from({ length: this.totalPages }, (_, i) => i + 1)
      }
      
      // Sinon, on affiche un nombre limité de pages autour de la page courante
      let startPage = Math.max(this.currentPage - this.maxPageButtons, 2)
      let endPage = Math.min(this.currentPage + this.maxPageButtons, this.totalPages - 1)
      
      // Ajustement pour garder le même nombre de boutons visibles
      const displayedCount = endPage - startPage + 1
      if (displayedCount < this.maxPageButtons * 2) {
        // Si on est près du début
        if (this.currentPage < this.totalPages / 2) {
          endPage = Math.min(startPage + this.maxPageButtons * 2 - 1, this.totalPages - 1)
        } 
        // Si on est près de la fin
        else {
          startPage = Math.max(endPage - this.maxPageButtons * 2 + 1, 2)
        }
      }
      
      return Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i)
    },
    
    // Afficher le bouton de la première page
    showFirstButton() {
      return this.totalPages > this.maxPageButtons * 2 + 1
    },
    
    // Afficher le bouton de la dernière page
    showLastButton() {
      return this.totalPages > this.maxPageButtons * 2 + 1
    },
    
    // Afficher l'ellipsis au début
    startEllipsis() {
      return this.totalPages > this.maxPageButtons * 2 + 1 && this.displayedPages[0] > 2
    },
    
    // Afficher l'ellipsis à la fin
    endEllipsis() {
      return this.totalPages > this.maxPageButtons * 2 + 1 && 
             this.displayedPages[this.displayedPages.length - 1] < this.totalPages - 1
    }
  },
  methods: {
    // Changer de page
    changePage(page) {
      if (page >= 1 && page <= this.totalPages) {
        this.$emit('page-changed', page)
      }
    },
    
    // Changer le nombre d'éléments par page
    changeItemsPerPage() {
      this.$emit('items-per-page-changed', this.localItemsPerPage)
    }
  }
}
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 20px 0;
  flex-wrap: wrap;
}

.pagination {
  display: flex;
  align-items: center;
  gap: 5px;
}

.pagination-button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  border-radius: 4px;
  border: 1px solid #ddd;
  background-color: #fff;
  color: #333;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pagination-button:hover:not(:disabled) {
  background-color: #f0f0f0;
  border-color: #bbb;
}

.pagination-button.active {
  background-color: #2196F3;
  color: #fff;
  border-color: #2196F3;
}

.pagination-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.ellipsis {
  margin: 0 5px;
  color: #666;
}

.items-per-page {
  display: flex;
  align-items: center;
  gap: 8px;
}

.items-per-page label {
  font-size: 14px;
  color: #666;
}

.items-per-page select {
  padding: 5px 10px;
  border-radius: 4px;
  border: 1px solid #ddd;
  background-color: #fff;
  color: #333;
  font-size: 14px;
  cursor: pointer;
}

@media (max-width: 576px) {
  .pagination-container {
    flex-direction: column;
    gap: 15px;
  }
  
  .pagination {
    width: 100%;
    justify-content: center;
  }
  
  .items-per-page {
    width: 100%;
    justify-content: center;
  }
}
</style> 