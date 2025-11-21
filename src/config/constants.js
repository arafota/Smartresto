export const ORDER_STATUS = {
  ALL: 'all',
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
};

export const STATUS_TRANSLATIONS = {
  [ORDER_STATUS.ALL]: 'Toutes',
  [ORDER_STATUS.PENDING]: 'En attente',
  [ORDER_STATUS.PROCESSING]: 'En préparation',
  [ORDER_STATUS.COMPLETED]: 'Terminée',
  [ORDER_STATUS.CANCELLED]: 'Annulée'
};

export const STATUS_COLORS = {
  [ORDER_STATUS.PENDING]: {
    bg: '#fff3cd',
    text: '#856404'
  },
  [ORDER_STATUS.PROCESSING]: {
    bg: '#d1ecf1',
    text: '#0c5460'
  },
  [ORDER_STATUS.COMPLETED]: {
    bg: '#d4edda',
    text: '#155724'
  },
  [ORDER_STATUS.CANCELLED]: {
    bg: '#f8d7da',
    text: '#721c24'
  }
}; 