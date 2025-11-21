<template>
    <div>
      <h2>Liste des commandes</h2>
      <ul>
        <li v-for="order in orders" :key="order.id">{{ order.id }} - {{ order.status }}</li>
      </ul>
    </div>
  </template>
  
  <script>
  export default {
    data() {
      return {
        orders: []
      }
    },
    mounted() {
      this.fetchOrders()
    },
    methods: {
      async fetchOrders() {
        const response = await axios.get('http://127.0.0.1:8000/api/orders')
        this.orders = response.data;
        console.table(this.orders);
      }
    }
  }
  </script>
  