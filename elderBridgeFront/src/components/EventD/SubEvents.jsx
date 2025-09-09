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
  Container,
  useBreakpointValue,
  Icon,
  Badge,
  Center,
  Flex,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  ModalCloseButton
} from "@chakra-ui/react";
import { useNavigate } from 'react-router-dom';
import { useAuthenticatedFetch } from "../../hooks/useAuthenticatedFetch";
import { API_CONFIG } from "../../config/apiEndpoints";
import { buildApiUrl } from "../../config/apiEndpoints";
import { FaArrowLeft } from 'react-icons/fa';

const SubEvents = () => {
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const gridColumns = useBreakpointValue({ base: 1, sm: 1, md: 1, lg: 2, xl: 2 });

  useEffect(() => {
    const fetchSubEvents = async () => {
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
        // Filtrar solo los eventos donde el userId del usuario actual NO coincida con el creatorId
        const filteredEvents = data.filter(event => event.creatorId != userData.userId);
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

    fetchSubEvents();
  }, [toast, authenticatedFetch]);

  const handleUnsubscribeClick = (event) => {
    setSelectedEvent(event);
    onOpen();
  };

  const handleUnsubscribe = async () => {
    if (!selectedEvent) return;
    const userData = JSON.parse(localStorage.getItem("user"));

    try {
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.UNJOIN), {
        method: 'POST',
        body: JSON.stringify({
          name: selectedEvent.name,
          userEmail: userData.email
        })
      });

      if (!response || !response.ok) {
        throw new Error("Error al desuscribirse del evento");
      }

      toast({
        title: "Desuscripción exitosa",
        description: "Te has desuscrito del evento correctamente",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      // Actualizar la lista removiendo el evento desuscrito
      setEvents(events.filter(e => e.eventId !== selectedEvent.eventId));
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
            <Text color="gray.600" fontSize="lg">Cargando eventos suscritos...</Text>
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
            Eventos Suscritos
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
                No estás suscrito a ningún evento
              </Text>
              <Text fontSize="sm" color="gray.500">
                Explora los eventos disponibles para suscribirte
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
                      colorScheme="green" 
                      variant="solid"
                      fontSize="sm"
                      px={3}
                      py={1}
                      borderRadius="md"
                      w="fit-content"
                    >
                      Suscrito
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
                  <Button
                    colorScheme="red"
                    width="full"
                    size="md"
                    onClick={() => handleUnsubscribeClick(event)}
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
                    variant="outline"
                    fontWeight="semibold"
                  >
                    Desuscribirse
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </VStack>

      {/* Modal de confirmación */}
      <Modal isOpen={isOpen} onClose={onClose} size="md">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600" _dark={{ color: "red.400" }}>
            Confirmar desuscripción
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              ¿Estás seguro de que quieres desuscribirte del evento <strong>{selectedEvent?.name || 'este evento'}</strong>? 
              Ya no recibirás actualizaciones sobre este evento.
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose} size="md">
              Cancelar
            </Button>
            <Button 
              colorScheme="red" 
              onClick={handleUnsubscribe}
              size="md"
              fontWeight="semibold"
            >
              Desuscribirse
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default SubEvents;