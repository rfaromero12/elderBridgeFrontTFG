import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../../context/UserContext';
import { Spinner, Flex } from '@chakra-ui/react';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, checkAuthStatus } = useUser();
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      const authenticated = checkAuthStatus();
      if (!authenticated) {
        navigate('/login', { 
          state: { 
            message: 'Debes iniciar sesión para acceder a esta página' 
          } 
        });
      }
    };

    verifyAuth();
  }, [isAuthenticated, checkAuthStatus, navigate]);

  // Mostrar spinner mientras se verifica la autenticación
  if (!isAuthenticated) {
    return (
      <Flex height="80vh" align="center" justify="center">
        <Spinner size="xl" color="blue.500" />
      </Flex>
    );
  }

  return children;
};

export default ProtectedRoute;
