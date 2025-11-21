import { ref } from 'vue';

export const useNotification = () => {
  const notification = ref({
    show: false,
    message: '',
    type: 'info' // 'success', 'error', 'warning', 'info'
  });

  const showNotification = (message, type = 'info') => {
    notification.value = {
      show: true,
      message,
      type
    };

    // Masquer la notification après 3 secondes
    setTimeout(() => {
      notification.value.show = false;
    }, 3000);
  };

  return {
    notification,
    showNotification
  };
}; 