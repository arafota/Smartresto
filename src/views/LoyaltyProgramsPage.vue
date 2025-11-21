<template>
  <div class="container">
    <h2>Programmes de fidélité</h2>
    
    <div class="card mb-4">
      <div class="card-body">
        <h3>Créer un nouveau programme</h3>
        <form @submit.prevent="createProgram">
          <div class="form-group">
            <label for="name">Nom du programme</label>
            <input type="text" id="name" v-model="form.name" class="form-control" required>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea id="description" v-model="form.description" class="form-control" required></textarea>
          </div>

          <div class="form-group">
            <label for="tiers">Paliers</label>
            <textarea 
              id="tiers" 
              v-model="form.tiers" 
              class="form-control" 
              :class="{'is-invalid': errors.tiers}"
              placeholder="Ex: [{'name': 'Bronze', 'points': 100}, {'name': 'Silver', 'points': 500}]"
              @input="validateTiers"
              required
            ></textarea>
            <div class="invalid-feedback" v-if="errors.tiers">
              {{ errors.tiers }}
            </div>
            <small class="form-text text-muted">
              Format JSON requis. Exemple: [{"name": "Bronze", "points": 100}, {"name": "Silver", "points": 500}]
            </small>
          </div>

          <button type="submit" class="btn btn-primary">Créer le programme</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      form: {
        name: '',
        description: '',
        tiers: ''
      },
      errors: {
        tiers: null
      }
    };
  },
  methods: {
    validateTiers() {
      try {
        const tiers = JSON.parse(this.form.tiers);
        if (!Array.isArray(tiers)) {
          this.errors.tiers = "Les paliers doivent être un tableau";
          return false;
        }
        for (const tier of tiers) {
          if (!tier.name || !tier.points) {
            this.errors.tiers = "Chaque palier doit avoir un nom et des points";
            return false;
          }
        }
        this.errors.tiers = null;
        return true;
      } catch (e) {
        this.errors.tiers = "Format JSON invalide";
        return false;
      }
    },
    async createProgram() {
      if (!this.validateTiers()) {
        return;
      }
      try {
        const response = await loyaltyProgramService.createLoyaltyProgram(this.form);
        this.$toast.success('Programme créé avec succès');
        this.resetForm();
      } catch (error) {
        this.$toast.error('Erreur lors de la création du programme');
        console.error(error);
      }
    },
    resetForm() {
      this.form = {
        name: '',
        description: '',
        tiers: ''
      };
      this.errors.tiers = null;
    }
  }
};
</script> 