import { API_CONFIG, buildApiUrl } from '../config/apiEndpoints';

class AuthService {
  // Obtener el token JWT del localStorage
  getToken() {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      return userData.token;
    }
    return null;
  }

  // Verificar si el usuario está autenticado
  isAuthenticated() {
    const token = this.getToken();
    return !!token;
  }

  // Obtener información del usuario
  getUser() {
    const user = localStorage.getItem('user');
    if (user) {
      return JSON.parse(user);
    }
    return null;
  }

  // Configuración base para todas las peticiones
  getBaseHeaders() {
    return {
      'Accept': 'application/json',
      'Origin': 'http://localhost:5173',
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'Content-Type, Authorization'
    };
  }

  // Hacer una petición autenticada
  async authenticatedRequest(url, options = {}) {
    const token = this.getToken();
    
    if (!token) {
      throw new Error('No hay token de autenticación');
    }

    const config = {
      ...options,
      mode: 'cors', // Forzar modo CORS
      credentials: 'include', // Incluir cookies si las usas
      headers: {
        ...this.getBaseHeaders(),
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };
    console.log(config);
    const response = await fetch(url, config);
    
    // Si el token ha expirado o es inválido
    if (response.status === 401) {
      this.logout();
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }

    // Si el servidor devuelve 403 (Forbidden) - sesión expirada o no autorizado
    if (response.status === 403) {
      this.logout();
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }

    return response;
  }

  async authenticatedRequestFormData(url, options = {}) {
    const token = this.getToken();
    
    if (!token) {
      throw new Error('No hay token de autenticación');
    }

    const config = {
      ...options,
      mode: 'cors', // Forzar modo CORS
      credentials: 'include', // Incluir cookies si las usas
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    };
    console.log(config);
    const response = await fetch(url, config);
    
    // Si el token ha expirado o es inválido
    if (response.status === 401) {
      this.logout();
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }

    // Si el servidor devuelve 403 (Forbidden) - sesión expirada o no autorizado
    if (response.status === 403) {
      this.logout();
      throw new Error('Sesión expirada. Por favor, inicia sesión nuevamente.');
    }

    return response;
  }


  // Login
  async login(email, password) {
    try {
      const response = await fetch(buildApiUrl(API_CONFIG.AUTH.LOGIN), {
        method: 'POST',
        mode: 'cors', // Forzar modo CORS
        credentials: 'include', // Incluir cookies si las usas
        headers: {
          ...this.getBaseHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          password
        })
      });

      let data;
      try {
        data = await response.json();
      } catch (parseError) {
        // Si no se puede parsear la respuesta JSON, usar el texto de la respuesta
        const textResponse = await response.text();
        throw new Error(`Error del servidor: ${response.status} - ${textResponse || 'Respuesta inválida'}`);
      }
      
      if (response.ok) {
        // Guardar usuario con token en localStorage
        localStorage.setItem('user', JSON.stringify(data));
        return data;
      } else {
        // Mostrar el mensaje de error específico de la API
        const errorMessage = data.errorMessage || `Error ${response.status}: ${response.statusText}`;
        throw new Error(errorMessage);
      }
    } catch (error) {
      // Si es un error de red o conexión
      if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Error de conexión. Verifica tu conexión a internet.');
      }
      // Si ya es un Error personalizado, re-lanzarlo
      if (error.message) {
        throw error;
      }
      // Error genérico
      throw new Error('Error al conectar con el servidor');
    }
  }

  // Logout
  logout() {
    localStorage.removeItem('user');
    // Redirigir al login
    window.location.href = '/login';
  }

  // Registrar usuario
  async register(userData) {
    try {
      const response = await fetch(buildApiUrl(API_CONFIG.AUTH.REGISTER), {
        method: 'POST',
        mode: 'cors', // Forzar modo CORS
        credentials: 'include', // Incluir cookies si las usas
        headers: {
          ...this.getBaseHeaders(),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();
      
      if (response.ok) {
        return data;
      } else {
        throw new Error(data.message || 'Error en el registro');
      }
    } catch (error) {
      throw new Error(error.message || 'Error al conectar con el servidor');
    }
  }
}

export default new AuthService();
