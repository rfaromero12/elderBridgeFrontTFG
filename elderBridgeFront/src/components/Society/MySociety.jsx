import { useEffect, useState } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Icon,
  Divider,
  Spinner,
  Center,
  Container,
  useBreakpointValue,
  Card,
  CardBody,
  CardHeader,
  useColorModeValue,
  Badge,
  SimpleGrid,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  useToast
} from "@chakra-ui/react";
import { useNavigate } from 'react-router-dom';
import { 
  FaMapMarkerAlt, 
  FaEnvelope, 
  FaEdit,
  FaTrash,
  FaBuilding,
  FaArrowLeft,
  FaUsers,
  FaCalendarAlt,
  FaList,
  FaFileAlt,
  FaUpload
} from 'react-icons/fa';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl, API_CONFIG } from '../../config/apiEndpoints';

const MySociety = () => {
  const [society, setSociety] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();
  const { authenticatedFetch } = useAuthenticatedFetch();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg", xl: "xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  useEffect(() => {
    const fetchMySociety = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem("user"));
        if (!userData) {
          throw new Error("No hay usuario autenticado");
        }

        // Buscar la ONG del usuario en las ONGs suscritas
        const response = await authenticatedFetch(
          buildApiUrl(API_CONFIG.SOCIETY.SHOW_SUB_LIST),{
            method: 'POST',
            body: JSON.stringify({
              email: userData.email
            })
        });

        if (response.ok) {
          const societies = await response.json();
          const mySociety = societies.find(society => society.idUserCreator == userData.userId);
          
          if (mySociety) {
            setSociety(mySociety);
          } else {
            // Si no encuentra ONG propia, mostrar mensaje
            setSociety(null);
          }
        } else {
          throw new Error("Error al cargar las ONGs");
        }
      } catch (error) {
        console.error("Error al obtener mi ONG:", error);
        setSociety(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMySociety();
  }, [authenticatedFetch]);

  const handleDeleteClick = () => {
    onOpen();
  };

  const handleDeleteSociety = async () => {
    if (!society) return;
    setIsDeleting(true);
    try {
      const response = await authenticatedFetch(
        buildApiUrl(API_CONFIG.SOCIETY.DELETE),
        {
          method: 'POST',
          body: JSON.stringify({
            idSociety: society.idSociety
          })
        }
      );

      if (!response || !response.ok) {
        throw new Error("Error al eliminar la ONG");
      }

      toast({
        title: "ONG eliminada",
        description: "La ONG ha sido eliminada correctamente",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      // Redirigir al dashboard después de eliminar
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsDeleting(false);
      onClose();
    }
  };

  const handleEditSociety = () => {
    if (society) {
      navigate(`/editSociety/${society.idSociety}`, { state: { society: society } });
    }
  };

  const handleViewEvents = () => {
    if (society) {
      navigate(`/societyEvents/${society.idSociety}`, { state: { society: society, isFromMySociety: true } });
    }
  };

  const handleCreateEvent = () => {
    if (society) {
      navigate(`/createEvent/${society.idSociety}`, { state: { isFromMySociety: true } });
    }
  };

  const handleViewFiles = () => {
    if (society) {
      navigate(`/showAvailableFiles/${society.idSociety}`, { state: { society: society, isFromMySociety: true } });
    }
  };

  const handleUploadFiles = () => {
    if (society) {
      navigate(`/uploadFile/${society.idSociety}`, { state: { society: society, isFromMySociety: true } });
    }
  };

  // Mostrar spinner mientras carga
  if (loading) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Container maxW={containerMaxW} p={containerPadding}>
          <Center minH="80vh">
            <VStack spacing={4}>
              <Spinner size="xl" color="blue.500" />
              <Text>Cargando tu ONG...</Text>
            </VStack>
          </Center>
        </Container>
      </Box>
    );
  }

  // Si no tiene ONG propia
  if (!society) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Container maxW={containerMaxW} p={containerPadding}>
          <VStack spacing={8} align="stretch">
            <Card bg={cardBg} borderColor={borderColor} shadow="lg">
              <CardHeader>
                <HStack justify="space-between" align="center">
                  <Heading as="h1" size={headingSize} color="blue.600" _dark={{ color: "blue.400" }}>
                    Mi ONG
                  </Heading>
                  <Button
                    leftIcon={<Icon as={FaArrowLeft} />}
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                    size={buttonSize}
                  >
                    Volver al Dashboard
                  </Button>
                </HStack>
              </CardHeader>
              <CardBody>
                <VStack spacing={6} textAlign="center">
                  <Icon as={FaBuilding} boxSize={20} color="gray.400" />
                  <Heading as="h2" size="lg" color="gray.600" _dark={{ color: "gray.400" }}>
                    No tienes una ONG propia
                  </Heading>
                  <Text color="gray.600" _dark={{ color: "gray.400" }} maxW="500px">
                    Para gestionar tu propia ONG, primero necesitas crear una.
                  </Text>
                  <HStack spacing={4}>
                    <Button
                      colorScheme="blue"
                      leftIcon={<Icon as={FaBuilding} />}
                      onClick={() => navigate("/createSociety")}
                      size="lg"
                    >
                      Crear ONG
                    </Button>
                    <Button
                      colorScheme="green"
                      leftIcon={<Icon as={FaUsers} />}
                      onClick={() => navigate("/showAvailablesSociety")}
                      size="lg"
                      variant="outline"
                    >
                      Explorar ONGs
                    </Button>
                  </HStack>
                </VStack>
              </CardBody>
            </Card>
          </VStack>
        </Container>
      </Box>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW={containerMaxW} p={containerPadding}>
        <VStack spacing={8} align="stretch">
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader>
              <HStack justify="space-between" align="center" wrap="wrap" gap={4}>
                <VStack align="flex-start" spacing={2}>
                  <Heading as="h1" size={headingSize} color="blue.600" _dark={{ color: "blue.400" }}>
                    {society.name}
                  </Heading>
                  <Badge colorScheme="green" variant="solid" fontSize="sm">
                    Tu ONG
                  </Badge>
                </VStack>
                <HStack spacing={3} wrap="wrap">
                  <Button
                    leftIcon={<Icon as={FaArrowLeft} />}
                    variant="outline"
                    onClick={() => navigate("/dashboard")}
                    size={buttonSize}
                  >
                    Dashboard
                  </Button>
                </HStack>
              </HStack>
            </CardHeader>
            <CardBody>
              <VStack spacing={6} align="stretch">
                {/* Información básica */}
                <Box>
                  <Heading as="h2" size="md" mb={4} color="gray.700" _dark={{ color: "gray.300" }}>
                    Información de la ONG
                  </Heading>
                  <VStack align="stretch" spacing={4}>
                    <HStack>
                      <Icon as={FaMapMarkerAlt} color="blue.500" boxSize={5} />
                      <Text fontWeight="medium">Ubicación:</Text>
                      <Text>{society.location || "No especificada"}</Text>
                    </HStack>
                    <HStack>
                      <Icon as={FaEnvelope} color="blue.500" boxSize={5} />
                      <Text fontWeight="medium">Email:</Text>
                      <Text>{society.email || "No especificado"}</Text>
                    </HStack>
                    <HStack>
                      <Icon as={FaBuilding} color="blue.500" boxSize={5} />
                      <Text fontWeight="medium">ID de la ONG:</Text>
                      <Text fontFamily="mono">{society.idSociety}</Text>
                    </HStack>
                  </VStack>
                </Box>

                <Divider />

                {/* Descripción */}
                <Box>
                  <Heading as="h2" size="md" mb={4} color="gray.700" _dark={{ color: "gray.300" }}>
                    Descripción
                  </Heading>
                  <Text color="gray.600" _dark={{ color: "gray.400" }}>
                    {society.description || "No hay descripción disponible"}
                  </Text>
                </Box>

                <Divider />

                {/* Acciones de gestión */}
                <Box>
                  <Heading as="h2" size="md" mb={4} color="gray.700" _dark={{ color: "gray.300" }}>
                    Gestión de la ONG
                  </Heading>
                  <VStack spacing={4} align="stretch">
                    <SimpleGrid columns={{ base: 1, sm: 2, md: 3, lg: 4 }} spacing={3}>
                      <Button
                        colorScheme="blue"
                        leftIcon={<Icon as={FaCalendarAlt} />}
                        onClick={handleCreateEvent}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Crear Evento</Text>
                      </Button>
                      <Button
                        colorScheme="green"
                        leftIcon={<Icon as={FaList} />}
                        onClick={handleViewEvents}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Ver Eventos</Text>
                      </Button>
                      <Button
                        colorScheme="purple"
                        leftIcon={<Icon as={FaFileAlt} />}
                        onClick={handleViewFiles}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Ver Archivos</Text>
                      </Button>
                      <Button
                        colorScheme="orange"
                        leftIcon={<Icon as={FaUpload} />}
                        onClick={handleUploadFiles}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Subir Archivo</Text>
                      </Button>
                    </SimpleGrid>
                  </VStack>
                </Box>

                <Divider />

                {/* Acciones administrativas */}
                <Box>
                  <Heading as="h2" size="md" mb={4} color="gray.700" _dark={{ color: "gray.300" }}>
                    Administración
                  </Heading>
                  <VStack spacing={4} align="stretch">
                    <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={3}>
                      <Button
                        colorScheme="purple"
                        leftIcon={<Icon as={FaEdit} />}
                        onClick={handleEditSociety}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Editar ONG</Text>
                      </Button>
                      <Button
                        colorScheme="red"
                        leftIcon={<Icon as={FaTrash} />}
                        onClick={handleDeleteClick}
                        size="lg"
                        h="60px"
                        flexDirection="column"
                        gap={2}
                      >
                        <Text fontSize="sm" fontWeight="semibold">Eliminar ONG</Text>
                      </Button>
                    </SimpleGrid>
                  </VStack>
                </Box>
              </VStack>
            </CardBody>
          </Card>
        </VStack>
      </Container>

      {/* Modal de confirmación */}
      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600" _dark={{ color: "red.400" }}>
            Confirmar eliminación
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              ¿Estás seguro de que quieres eliminar la ONG <strong>{society?.name || 'esta ONG'}</strong>? 
              Esta acción no se puede deshacer y se eliminarán todos los datos asociados.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose} size="md" disabled={isDeleting}>
              Cancelar
            </Button>
            <Button 
              colorScheme="red" 
              onClick={handleDeleteSociety}
              size="md"
              leftIcon={<Icon as={FaTrash} />}
              isLoading={isDeleting}
              loadingText="Eliminando..."
            >
              Eliminar ONG
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default MySociety;
