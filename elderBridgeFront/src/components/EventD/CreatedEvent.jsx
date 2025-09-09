import { useEffect, useState } from "react";
import {
  Heading,
  Text,
  Box,
  Spinner,
  VStack,
  Button,
  useToast,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton,
  Container,
  useBreakpointValue,
  Icon,
  Badge,
  Center,
  Flex
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAuthenticatedFetch } from "../../hooks/useAuthenticatedFetch";
import { FaArrowLeft, FaTrash } from 'react-icons/fa';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const CreatedEvent = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();

  // Responsive values
  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const gridColumns = useBreakpointValue({ base: 1, sm: 1, md: 1, lg: 2, xl: 2 });
  const modalSize = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem("user"));
        if (!userData) {
          throw new Error("No hay usuario autenticado");
        }

        const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.SHOW_SUB_LIST), {
          method: 'POST',
          body: JSON.stringify({
            userEmail: userData.email
          })
        });

        if (!response || !response.ok) {
          throw new Error("Error al obtener los eventos");
        }

        const data = await response.json();
        // Filtrar solo los eventos donde el userId del usuario actual coincida con el creatorId
        const filteredEvents = data.filter(event => event.creatorId == userData.userId);
        setEvents(filteredEvents);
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

    fetchEvents();
  }, [toast, authenticatedFetch]);


  const handleModify = (event) => {
    navigate(`/editEvent/${event.eventId}`, { state: { event } });
  };

  const handleDeleteClick = (event) => {
    setSelectedEvent(event);
    onOpen();
  };

  const handleDelete = async () => {
    try {
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.DELETE), {
        method: 'POST',
        body: JSON.stringify({
          name: selectedEvent.name
        })
      });

      if (!response || !response.ok) {
        throw new Error("Error al eliminar el evento");
      }

      setEvents(events.filter(event => event.eventId != selectedEvent.eventId));
      toast({
        title: "Evento eliminado",
        description: "El evento ha sido eliminado correctamente",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      onClose();
    }
  };

  if (loading) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="80vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" />
            <Text color="gray.600" fontSize="lg">Cargando tus eventos...</Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  return (
    <Container maxW={containerMaxW} p={containerPadding}>
      <VStack spacing={spacing} align="stretch">
        {/* Header */}
        <Flex 
          direction={{ base: "column", md: "row" }}
          justify="space-between" 
          align={{ base: "stretch", md: "center" }}
          gap={4}
        >
          <Heading 
            as="h1" 
            size={headingSize}
            color="blue.600"
            _dark={{ color: "blue.400" }}
            fontWeight="bold"
            textAlign={{ base: "center", md: "left" }}
          >
            Mis Eventos Creados
          </Heading>
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            size={buttonSize}
            leftIcon={<Icon as={FaArrowLeft} />}
            _hover={{ bg: "gray.50" }}
            _dark={{ 
              borderColor: "gray.600",
              _hover: { bg: "gray.700" }
            }}
          >
            Volver
          </Button>
        </Flex>

        {/* Contenido */}
        {events.length === 0 ? (
          <Center minH="40vh">
            <VStack spacing={4} textAlign="center">
              <Text fontSize="lg" color="gray.600">
                No has creado ningún evento todavía
              </Text>
              <Text fontSize="sm" color="gray.500">
                Crea tu primer evento para comenzar
              </Text>
            </VStack>
          </Center>
        ) : (
          <SimpleGrid columns={gridColumns} spacing={6}>
            {events.map((event, index) => (
              <Card 
                key={event.eventId || `evento-${index}`}
                bg="white"
                _dark={{ bg: "gray.800", borderColor: "gray.600" }}
                borderRadius="xl"
                overflow="hidden"
                transition="all 0.2s"
                _hover={{ 
                  transform: 'translateY(-2px)', 
                  boxShadow: 'xl'
                }}
              >
                <CardBody p={6}>
                  <VStack align="stretch" spacing={4}>
                    {/* Título */}
                    <Heading 
                      size="md" 
                      color="gray.800"
                      _dark={{ color: "gray.200" }}
                      fontWeight="bold"
                      noOfLines={1}
                    >
                      {event.name}
                    </Heading>

                    {/* Badge */}
                    <Badge 
                      colorScheme="blue" 
                      variant="solid"
                      fontSize="sm"
                      px={3}
                      py={1}
                      borderRadius="md"
                      w="fit-content"
                    >
                      Creado
                    </Badge>

                    {/* Descripción */}
                    <Text 
                      fontSize="md"
                      color="gray.600"
                      _dark={{ color: "gray.400" }}
                      noOfLines={3}
                      lineHeight="1.5"
                    >
                      {event.description}
                    </Text>

                    {/* Detalles del evento */}
                    <Box bg="gray.50" _dark={{ bg: "gray.700" }} p={3} borderRadius="md">
                      <VStack align="stretch" spacing={2}>
                        <Text fontSize="sm" color="gray.700" _dark={{ color: "gray.300" }}>
                          <strong>📅 Fecha:</strong> {new Date(event.eventDate).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </Text>
                        
                        <Text fontSize="sm" color="gray.700" _dark={{ color: "gray.300" }}>
                          <strong>🕐 Hora:</strong> {new Date(event.eventDate).toLocaleTimeString('es-ES', {
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </Text>
                        
                        <Text fontSize="sm" color="gray.700" _dark={{ color: "gray.300" }} noOfLines={1}>
                          <strong>📍 Lugar:</strong> {event.eventLocation}
                        </Text>
                      </VStack>
                    </Box>
                  </VStack>
                </CardBody>
                <CardFooter p={6} pt={0}>
                  <VStack spacing={3} w="full">
                    {/* Botón de editar */}
                    <Button
                      colorScheme="green"
                      width="full"
                      size="md"
                      onClick={() => handleModify(event)}
                      _hover={{ transform: "translateY(-1px)", boxShadow: "md" }}
                      _active={{ transform: "translateY(0)" }}
                      transition="all 0.2s"
                      fontWeight="semibold"
                    >
                      Editar
                    </Button>
                    
                    {/* Botón de eliminar */}
                    <Button
                      colorScheme="red"
                      variant="outline"
                      width="full"
                      size="md"
                      onClick={() => handleDeleteClick(event)}
                      _hover={{ 
                        bg: "red.50",
                        borderColor: "red.300",
                        transform: "translateY(-1px)"
                      }}
                      _active={{ transform: "translateY(0)" }}
                      _dark={{
                        borderColor: "red.400",
                        color: "red.400",
                        _hover: { bg: "red.900" }
                      }}
                      transition="all 0.2s"
                      fontWeight="semibold"
                    >
                      Eliminar Evento
                    </Button>
                  </VStack>
                </CardFooter>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </VStack>

      {/* Modal de confirmación */}
      <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600" _dark={{ color: "red.400" }}>
            Confirmar eliminación
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              ¿Estás seguro de que quieres cancelar el evento <strong>{selectedEvent?.name || 'este evento'}</strong>? 
              Esta acción no se puede deshacer.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose} size={buttonSize}>
              Cancelar
            </Button>
            <Button 
              colorScheme="red" 
              onClick={handleDelete}
              size={buttonSize}
              leftIcon={<Icon as={FaTrash} />}
            >
              Eliminar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default CreatedEvent;