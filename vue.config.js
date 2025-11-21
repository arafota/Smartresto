const { defineConfig } = require('@vue/cli-service')

module.exports = defineConfig({
  transpileDependencies: true,
  publicPath: '/',
  productionSourceMap: process.env.NODE_ENV !== 'production',
  
  // Configuration du serveur de développement
  devServer: {
    historyApiFallback: true, // Critique pour les applications SPA avec vue-router en mode history
    port: 8080,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true
      }
    }
  },
  
  // Configuration de l'affichage des routes en console
  chainWebpack: config => {
    if (process.env.NODE_ENV === 'development') {
      // Cette configuration permet de mieux debugger les problèmes de routes
      config.optimization.minimize(false);
    }
  }
})
