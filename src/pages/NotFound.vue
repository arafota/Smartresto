<template>
  <div class="not-found-container">
    <div class="not-found-content">
      <div class="error-code">404</div>
      <h1>Page non trouvée</h1>
      <p>La page que vous recherchez n'existe pas ou a été déplacée.</p>
      <div class="actions">
        <button @click="goBack" class="btn-back">
          <i class="fas fa-arrow-left"></i> Retour
        </button>
        <button @click="goHome" class="btn-home">
          <i class="fas fa-home"></i> Accueil
        </button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'NotFound',
  methods: {
    goBack() {
      this.$router.go(-1);
    },
    goHome() {
      this.$router.push('/dashboard');
    }
  }
}
</script>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f8f9fa;
  padding: 20px;
}

.not-found-content {
  text-align: center;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  padding: 40px;
  max-width: 500px;
  width: 100%;
}

.error-code {
  font-size: 120px;
  font-weight: bold;
  color: #dc3545;
  line-height: 1;
  margin-bottom: 20px;
}

h1 {
  font-size: 28px;
  margin-bottom: 15px;
  color: #333;
}

p {
  color: #6c757d;
  font-size: 16px;
  margin-bottom: 30px;
}

.actions {
  display: flex;
  justify-content: center;
  gap: 15px;
}

button {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.2s;
}

.btn-back {
  background-color: #f8f9fa;
  color: #495057;
  border: 1px solid #ced4da;
}

.btn-back:hover {
  background-color: #e9ecef;
}

.btn-home {
  background-color: #007bff;
  color: white;
}

.btn-home:hover {
  background-color: #0069d9;
}
</style> 