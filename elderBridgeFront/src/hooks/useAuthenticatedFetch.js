import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@chakra-ui/react';
import authService from '../services/authService';

export const useAuthenticatedFetch = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();

  const authenticatedFetch = useCallback(async (url, options = {}) => {
    setLoading(true);
    setError(null);

    try {
      // Verificar si el usuario está autenticado
      if (!authService.isAuthenticated()) {
        toast({
          title: "Error de autenticación",
          description: "Debes iniciar sesión para acceder a este recurso",
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        navigate('/login');
        return null;
      }

      // Hacer la petición autenticada
      const response = await authService.authenticatedRequest(url, options);
      return response;
    } catch (error) {
      if (error.message.includes('Sesión expirada')) {
        // Redirigir a ErrorAuth con mensaje de sesión expirada
        navigate('/error-auth', { 
          state: { 
            message: "Tu sesión ha expirado. Por favor, inicia sesión nuevamente.",
            redirectTo: "/login"
          }
        });
      } else {
        setError(error.message);
        toast({
          title: "Error",
          description: error.message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [navigate, toast]);

  return {
    authenticatedFetch,
    loading,
    error,
    setError
  };
};
