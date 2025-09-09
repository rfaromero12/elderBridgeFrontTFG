// Configuración de la API
export const API_CONFIG = {
  // Volver a URL absoluta para que funcione el login
  BASE_URL: 'http://localhost:8080/services',
  
  // Endpoints de autenticación (no requieren JWT)
  AUTH: {
    LOGIN: '/user/auth/login',
    REGISTER: '/user/auth/signIn',
    RECOVER_PASSWORD: '/user/auth/recoverPassword',
    CHANGE_PASSWORD: '/user/auth/changePasswordRecover'
  },
  
  // Endpoints de eventos (requieren JWT)
  EVENTS: {
    SHOW_EVENTS_BY_SOCIETY: `/event/showSocietyEvent`,
    CREATE: '/event/create',
    EDIT:`/event/edit`,
    DELETE: `/event/delete`,
    JOIN: `/event/join`,
    UNJOIN:`/event/unjoin`,
    SHOW_SUB_LIST: '/event/showSubsEvent'
  },
  //Endpoints de archivos (requieren JWT)
  FILES: {
    DOWNLOAD: '/files/download',
    SHOW_AVAILABLE_FILE: '/files/showAvailableFile',
    UPLOAD: '/files/uploadFile'
  },
  
  // Endpoints de ONGs (requieren JWT)
  SOCIETY: {
    CREATE: '/society/create',
    EDIT: `/society/edit`,
    DELETE: `/society/delete`,
    JOIN: `/society/join`,
    UNJOIN: `/society/unjoin`,
    SHOW_AVAILABLE_LIST: '/society/showAvailableList',
    SHOW_SUB_LIST: '/society/showSubList'
  },
  
  // Endpoints de usuario (requieren JWT)
  USER: {
    UPDATE_PROFILE: '/user/editProfile',
    DELETE_PROFILE: '/user/deleteAccount'
  }
};

// Función helper para construir URLs completas
export const buildApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};
