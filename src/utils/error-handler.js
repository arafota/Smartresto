/**
 * Gère les erreurs provenant des appels API
 * @param {Error} error - L'erreur à traiter
 * @returns {Object} Un objet contenant les détails de l'erreur formatés
 */
export function handleApiError(error) {
  // Objet de base pour les erreurs
  const errorResponse = {
    success: false,
    status: null,
    message: 'Une erreur inconnue est survenue',
    errors: null,
    originalError: error
  };

  if (!error.response) {
    // Erreur réseau (pas de réponse du serveur)
    errorResponse.message = 'Impossible de communiquer avec le serveur';
    console.error('Erreur réseau:', error.message);
    return errorResponse;
  }

  // Récupérer le statut HTTP
  errorResponse.status = error.response.status;

  // Traiter différents types d'erreurs en fonction du code de statut
  switch (error.response.status) {
    case 401:
      errorResponse.message = 'Non autorisé. Veuillez vous reconnecter.';
      break;
    case 403:
      errorResponse.message = 'Accès refusé. Vous n\'avez pas les droits nécessaires.';
      break;
    case 404:
      errorResponse.message = 'Ressource non trouvée.';
      break;
    case 422:
      errorResponse.message = 'Données invalides.';
      if (error.response.data && error.response.data.errors) {
        errorResponse.errors = error.response.data.errors;
        
        // Formater les erreurs de validation pour l'affichage
        const formattedErrors = [];
        for (const field in error.response.data.errors) {
          const messages = error.response.data.errors[field];
          if (Array.isArray(messages)) {
            formattedErrors.push(`${field}: ${messages.join(', ')}`);
          } else {
            formattedErrors.push(`${field}: ${messages}`);
          }
        }
        errorResponse.formattedValidationErrors = formattedErrors;
      }
      break;
    case 500:
      errorResponse.message = 'Erreur serveur. Veuillez réessayer plus tard.';
      break;
    default:
      // Si le serveur a renvoyé un message d'erreur, l'utiliser
      if (error.response.data && error.response.data.message) {
        errorResponse.message = error.response.data.message;
      }
  }

  console.error(`Erreur API [${error.response.status}]:`, errorResponse.message);
  return errorResponse;
}

/**
 * Extrait un message d'erreur lisible par l'utilisateur à partir d'une réponse d'erreur
 * @param {Object} error - L'objet d'erreur retourné par handleApiError
 * @returns {string} Un message d'erreur lisible
 */
export function getReadableErrorMessage(error) {
  if (error.formattedValidationErrors && error.formattedValidationErrors.length > 0) {
    return error.formattedValidationErrors.join('\n');
  }
  
  return error.message || 'Une erreur inconnue est survenue';
}

/**
 * Journalise une erreur avec des informations contextuelles
 * @param {string} context - Le contexte dans lequel l'erreur s'est produite
 * @param {Error} error - L'erreur à journaliser
 */
export function logError(context, error) {
  console.group(`Erreur dans ${context}`);
  console.error('Message:', error.message || 'Aucun message d\'erreur');
  
  if (error.response) {
    console.error('Statut:', error.response.status);
    console.error('Données:', error.response.data);
  }
  
  console.error('Stack trace:', error.stack);
  console.groupEnd();
} 