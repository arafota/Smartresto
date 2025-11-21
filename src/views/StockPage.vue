<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <h1 class="text-h4 mb-4">Gestion du Stock</h1>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Ajouter un produit</v-card-title>
          <v-card-text>
            <v-form @submit.prevent="addProduct">
              <v-text-field
                v-model="newProduct.name"
                label="Nom du produit"
                required
              ></v-text-field>
              <v-text-field
                v-model="newProduct.quantity"
                label="Quantité"
                type="number"
                required
              ></v-text-field>
              <v-text-field
                v-model="newProduct.unit"
                label="Unité"
                required
              ></v-text-field>
              <v-text-field
                v-model="newProduct.minQuantity"
                label="Quantité minimale"
                type="number"
                required
              ></v-text-field>
              <v-btn type="submit" color="primary">Ajouter</v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>Liste des produits</v-card-title>
          <v-card-text>
            <v-table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Quantité</th>
                  <th>Unité</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="product in products" :key="product.id">
                  <td>{{ product.name }}</td>
                  <td :class="{ 'text-red': product.quantity <= product.minQuantity }">
                    {{ product.quantity }}
                  </td>
                  <td>{{ product.unit }}</td>
                  <td>
                    <v-btn
                      icon="mdi-pencil"
                      variant="text"
                      @click="editProduct(product)"
                    ></v-btn>
                    <v-btn
                      icon="mdi-delete"
                      variant="text"
                      @click="deleteProduct(product)"
                    ></v-btn>
                  </td>
                </tr>
              </tbody>
            </v-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const products = ref([])
const newProduct = ref({
  name: '',
  quantity: 0,
  unit: '',
  minQuantity: 0
})

const fetchProducts = async () => {
  try {
    const response = await axios.get('/api/stock')
    products.value = response.data
  } catch (error) {
    console.error('Erreur lors de la récupération des produits:', error)
  }
}

const addProduct = async () => {
  try {
    await axios.post('/api/stock', newProduct.value)
    await fetchProducts()
    newProduct.value = {
      name: '',
      quantity: 0,
      unit: '',
      minQuantity: 0
    }
  } catch (error) {
    console.error('Erreur lors de l\'ajout du produit:', error)
  }
}

const editProduct = async (product) => {
  try {
    await axios.put(`/api/stock/${product.id}`, product)
    await fetchProducts()
  } catch (error) {
    console.error('Erreur lors de la modification du produit:', error)
  }
}

const deleteProduct = async (product) => {
  try {
    await axios.delete(`/api/stock/${product.id}`)
    await fetchProducts()
  } catch (error) {
    console.error('Erreur lors de la suppression du produit:', error)
  }
}

onMounted(() => {
  fetchProducts()
})
</script> 