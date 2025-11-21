<template>
  <div class="chart-container">
    <canvas ref="chart"></canvas>
  </div>
</template>

<script>
import { Chart, registerables } from 'chart.js';

// Enregistrer tous les composants nécessaires
Chart.register(...registerables);

export default {
  props: {
    data: {
      type: Object,
      required: true
    },
    type: {
      type: String,
      default: 'line',
      validator: value => ['line', 'bar', 'pie'].includes(value)
    }
  },
  data() {
    return {
      chart: null
    };
  },
  methods: {
    createChart() {
      const ctx = this.$refs.chart.getContext('2d');
      
      const config = {
        data: {
          labels: this.data.labels,
          datasets: this.getDatasets()
        },
        options: this.getChartOptions()
      };

      // Détruire le graphique existant s'il y en a un
      if (this.chart) {
        this.chart.destroy();
      }

      // Créer le nouveau graphique selon le type
      this.chart = new Chart(ctx, {
        type: this.type,
        ...config
      });
    },
    getDatasets() {
      switch (this.type) {
        case 'line':
          return [{
            label: 'Ventes',
            data: this.data.values,
            borderColor: '#42A5F5',
            backgroundColor: 'rgba(66, 165, 245, 0.1)',
            fill: true,
            tension: 0.4
          }];
        case 'bar':
          return [{
            label: 'Ventes par produit',
            data: this.data.values,
            backgroundColor: '#42A5F5',
            borderRadius: 4
          }];
        case 'pie':
          return [{
            data: this.data.values,
            backgroundColor: [
              '#42A5F5',
              '#66BB6A',
              '#FFA726',
              '#EF5350',
              '#AB47BC'
            ]
          }];
        default:
          return [];
      }
    },
    getChartOptions() {
      const commonOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: this.type === 'pie' ? 'right' : 'top'
          }
        }
      };

      switch (this.type) {
        case 'line':
          return {
            ...commonOptions,
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: value => `${value}€`
                }
              }
            }
          };
        case 'bar':
          return {
            ...commonOptions,
            scales: {
              y: {
                beginAtZero: true,
                ticks: {
                  callback: value => `${value}€`
                }
              }
            }
          };
        case 'pie':
          return commonOptions;
        default:
          return commonOptions;
      }
    }
  },
  mounted() {
    this.createChart();
  },
  watch: {
    data: {
      handler() {
        this.createChart();
      },
      deep: true
    },
    type() {
      this.createChart();
    }
  }
};
</script>

<style scoped>
.chart-container {
  position: relative;
  height: 300px;
  width: 100%;
}
</style>
  