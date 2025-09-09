import { useLocation, useNavigate } from 'react-router-dom';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
  Flex,
  Icon
} from '@chakra-ui/react';
import { FaExclamationTriangle, FaSignInAlt } from 'react-icons/fa';

const ErrorAuth = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Obtener el mensaje y la ruta de redirección del state
  const { message = "Debes iniciar sesión para acceder a esta página", redirectTo = "/login" } = location.state || {};

  const handleGoToLogin = () => {
    navigate(redirectTo);
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <Flex
      height="100vh"
      alignItems="center"
      justifyContent="center"
      bg="gray.50"
    >
      <Box
        maxW="500px"
        w="90%"
        p={8}
        bg="white"
        borderRadius="lg"
        boxShadow="xl"
        textAlign="center"
      >
        <VStack spacing={6}>
          <Icon
            as={FaExclamationTriangle}
            w={16}
            h={16}
            color="orange.500"
          />
          
          <Heading size="lg" color="gray.700">
            Acceso Requerido
          </Heading>
          
          <Text color="gray.600" fontSize="lg">
            {message}
          </Text>
          
          <VStack spacing={4} w="full">
            <Button
              leftIcon={<FaSignInAlt />}
              colorScheme="blue"
              size="lg"
              w="full"
              onClick={handleGoToLogin}
            >
              Iniciar Sesión
            </Button>
            
            <Button
              variant="outline"
              size="md"
              w="full"
              onClick={handleGoBack}
            >
              Volver Atrás
            </Button>
          </VStack>
          
          <Text fontSize="sm" color="gray.500">
            Si ya tienes una cuenta, inicia sesión para continuar
          </Text>
        </VStack>
      </Box>
    </Flex>
  );
};

export default ErrorAuth;
