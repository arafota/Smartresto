<template>
    <button @click="goHome" class="btn btn-secondary">Retour à l'Accueil</button>
  </template>
  
  <script>
  export default {
    methods: {
      goHome() {
        this.$router.push('/');
      }
    }
  };
  </script>
  
  <style scoped>
  button {
    margin-top: 20px;
  }
  </style>
  