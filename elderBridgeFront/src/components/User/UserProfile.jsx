import { useEffect, useState } from "react";
import { Box, Flex, Grid, Heading, Text, Button, useDisclosure, Modal, ModalOverlay, ModalContent, ModalHeader, ModalBody, ModalFooter, ModalCloseButton, useToast, Spinner, Center } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAuthenticatedFetch } from "../../hooks/useAuthenticatedFetch";
import { useUser } from "../../context/UserContext";
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const UserProfile =() => {
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();
  const { usuario, logout } = useUser();
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // Usar el usuario del contexto en lugar del localStorage
  const userData = usuario;

  // Verificar si el usuario está autenticado
  useEffect(() => {
    // Dar tiempo para que el contexto se actualice
    const timer = setTimeout(() => {
      if (!userData) {
        // Verificar también en localStorage como fallback
        const localUser = localStorage.getItem('user');
        if (!localUser) {
          navigate("/login");
        }
      }
      setIsCheckingAuth(false);
    }, 200); 

    return () => clearTimeout(timer);
  }, [userData, navigate]);

  // Mostrar spinner mientras se verifica la autenticación
  if (isCheckingAuth) {
    return (
      <Center minH="100vh">
        <Spinner size="xl" color="blue.500" />
      </Center>
    );
  }

  if (!userData) {
    return null;
  }

  const deleteAccount = async () => {
    try {
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.USER.DELETE_PROFILE), {
        method: 'POST',
        body: JSON.stringify({
          email: userData.email
        })
      });

      if (!response || !response.ok) {
        const errorData = response ? await response.json() : { message: "Error al eliminar la cuenta" };
        throw new Error(errorData.message || "Error al eliminar la cuenta");
      }

      toast({
        title: "Cuenta eliminada",
        description: "Tu cuenta ha sido eliminada correctamente",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      
      onClose();
      
      logout();
      navigate("/login");
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <div>
      <Flex
        height="calc(100vh - 64px)"
        alignItems="center"
        justifyContent="center"
        p={4}
        direction="column"
      >
        <Box
          w="100%"
          maxW="800px"
          p={8}
          borderWidth={1}
          borderRadius="lg"
          boxShadow="lg"
        >
          <Heading as="h2" size="lg" mb={6} textAlign="center">
            Mi perfil
          </Heading>
          <Grid templateColumns={{ base: "1fr", md: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" }} gap={6}>
            <Box p={4} borderWidth={1} borderRadius="md" boxShadow="md" bg="white">
              <Text fontSize="lg" fontWeight="bold" color="blue.600" mb={2}>
                Nombre:
              </Text>
              <Text fontSize="md">{userData.name || "No especificado"}</Text>
            </Box>
            <Box p={4} borderWidth={1} borderRadius="md" boxShadow="md" bg="white">
              <Text fontSize="lg" fontWeight="bold" color="blue.600" mb={2}>
                Apellidos:
              </Text>
              <Text fontSize="md">{userData.surname || "No especificado"}</Text>
            </Box>
            <Box p={4} borderWidth={1} borderRadius="md" boxShadow="md" bg="white">
              <Text fontSize="lg" fontWeight="bold" color="blue.600" mb={2}>
                Email:
              </Text>
              <Text fontSize="md" color="gray.700">{userData.email}</Text>
            </Box>
          </Grid>
        </Box>
  
        <Flex justifyContent="center" mt={10} w="100%" maxW="800px" flexWrap="wrap" gap={3}>
          <Button colorScheme="blue" onClick={() => navigate("/editProfile")}>
            Modificar Perfil
          </Button>
          <Button colorScheme="red" onClick={onOpen}>
            Eliminar cuenta
          </Button>
           <Button colorScheme="blue" onClick={()=>navigate("/dashboard")}>
            Volver al Inicio
          </Button>
        </Flex>

        <Modal isOpen={isOpen} onClose={onClose} isCentered>
          <ModalOverlay />
          <ModalContent>
            <ModalHeader color="red.600">⚠️ Confirmar eliminación de cuenta</ModalHeader>
            <ModalCloseButton />
            <ModalBody>
              <Text mb={4}>
                ¿Estás seguro de que quieres eliminar tu cuenta? Esta acción no se puede deshacer.
              </Text>
              <Text fontSize="sm" color="red.500" fontWeight="medium">
                Se eliminarán todos tus datos, eventos creados y suscripciones a ONGs.
              </Text>
            </ModalBody>

            <ModalFooter>
              <Button colorScheme="gray" mr={3} onClick={onClose} isDisabled={loading}>
                Cancelar
              </Button>
              <Button 
                colorScheme="red" 
                onClick={deleteAccount}
                isLoading={loading}
                loadingText="Eliminando cuenta..."
              >
                Eliminar cuenta
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      </Flex>
    </div>
  );
}

export default UserProfile;