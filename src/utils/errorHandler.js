/**
 * Traite une réponse d'erreur de validation du backend
 * et la transforme en objet d'erreurs utilisable par les formulaires
 * 
 * @param {Object} errorResponse L'objet d'erreur retourné par le backend
 * @param {Object} formErrors L'objet d'erreurs du formulaire à mettre à jour
 * @returns {Object} L'objet d'erreurs mis à jour
 */
export const handleValidationErrors = (errorResponse, formErrors = {}) => {
  // Réinitialiser les erreurs existantes
  for (const key in formErrors) {
    formErrors[key] = '';
  }
  
  if (!errorResponse || !errorResponse.response || !errorResponse.response.data) {
    return formErrors;
  }
  
  const { data } = errorResponse.response;
  
  // Traiter les erreurs sous format Laravel (errors: { field: [messages] })
  if (data.errors) {
    for (const field in data.errors) {
      // Si le champ existe dans notre objet d'erreurs, lui assigner le premier message
      if (field in formErrors) {
        formErrors[field] = Array.isArray(data.errors[field]) 
          ? data.errors[field][0] 
          : data.errors[field];
      }
    }
  }
  
  // Traitement alternatif si les erreurs sont sous un autre format
  else if (data.message && typeof data.message === 'string') {
    // Tenter d'extraire un champ et un message du format "field: message"
    const match = data.message.match(/^([^:]+):\s*(.+)$/);
    if (match && match[1] in formErrors) {
      formErrors[match[1]] = match[2];
    }
  }
  
  return formErrors;
};

/**
 * Vérifie si un objet d'erreurs contient des erreurs
 * 
 * @param {Object} errors Objet d'erreurs du formulaire
 * @returns {boolean} True si des erreurs sont présentes
 */
export const hasErrors = (errors) => {
  return Object.values(errors).some(error => error !== '' && error !== null && error !== undefined);
};

/**
 * Affiche la première erreur dans la vue (scrolle vers le champ avec erreur)
 * 
 * @param {Object} errors Objet d'erreurs du formulaire
 */
export const scrollToFirstError = () => {
  setTimeout(() => {
    const errorElement = document.querySelector('.has-error');
    if (errorElement) {
      errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 100);
};

export default {
  handleValidationErrors,
  hasErrors,
  scrollToFirstError
}; 