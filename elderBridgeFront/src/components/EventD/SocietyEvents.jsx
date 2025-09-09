import { useEffect, useState } from 'react';
import {
  Heading,
  Text,
  VStack,
  Button,
  Spinner,
  useToast,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  Flex,
  Container,
  useBreakpointValue,
  Icon,
  Badge,
  Center,
  Box
} from "@chakra-ui/react";
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl, API_CONFIG } from '../../config/apiEndpoints';
import { FaArrowLeft } from 'react-icons/fa';

const SocietyEvents = () => {
  const [events, setEvents] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { society, isFromMySociety } = location.state || {};
  const toast = useToast();
  const { authenticatedFetch, loading, error } = useAuthenticatedFetch();

  // Responsive values
  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const gridColumns = useBreakpointValue({ base: 1, sm: 1, md: 1, lg: 2, xl: 2 });

  useEffect(() => {
    const fetchEvents = async () => {
      if (!society) return;

     
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.SHOW_EVENTS_BY_SOCIETY), {
        method: 'POST',
        body: JSON.stringify({
          name: society.name
        })
      });

      if (response && response.ok) {
        try {
          const data = await response.json();
          setEvents(data);
        } catch (parseError) {
          toast({
            title: "Error",
            description: "Error al procesar la respuesta del servidor",
            status: "error",
            duration: 5000,
            isClosable: true,
          });
        }
      }
    };

    fetchEvents();
  }, [society, authenticatedFetch, toast]);

  // Mostrar error si existe
  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  }, [error, toast]);

  const handleEventClick = (event) => {
    
    navigate(`/eventDetails/${event.idEvent}`, { state: { event } });
  };

  if (loading) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="80vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" />
            <Text color="gray.600" fontSize="lg">Cargando eventos...</Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  if (!society) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="50vh">
          <VStack spacing={4} textAlign="center">
            <Text fontSize="lg" color="gray.600">
              No se encontró la información de la ONG
            </Text>
            <Button 
              leftIcon={<Icon as={FaArrowLeft} />}
              onClick={() => navigate(-1)}
              size={buttonSize}
            >
              Volver
            </Button>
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
            Eventos de {society.name}
          </Heading>
          <Button
            variant="outline"
            onClick={() => {
              if (isFromMySociety) {
                navigate("/mySociety");
              } else {
                navigate(-1);
              }
            }}
            size={buttonSize}
            leftIcon={<Icon as={FaArrowLeft} />}
            _hover={{ bg: "gray.50" }}
            _dark={{ 
              borderColor: "gray.600",
              _hover: { bg: "gray.700" }
            }}
          >
            {isFromMySociety ? "Volver a Mi ONG" : "Volver"}
          </Button>
        </Flex>

        {/* Contenido */}
        {events.length === 0 ? (
          <Center minH="40vh">
            <VStack spacing={4} textAlign="center">
              <Text fontSize="lg" color="gray.600">
                No hay eventos disponibles en este momento
              </Text>
              <Text fontSize="sm" color="gray.500">
                Vuelve más tarde para ver nuevos eventos
              </Text>
            </VStack>
          </Center>
        ) : (
          <SimpleGrid columns={gridColumns} spacing={6}>
            {events.map((event, index) => (
              <Card 
                key={event.idEvent || `evento-${index}`}
                cursor="pointer"
                onClick={() => handleEventClick(event)}
                _hover={{ 
                  transform: 'translateY(-2px)', 
                  boxShadow: 'xl'
                }}
                transition="all 0.2s"
                bg="white"
                _dark={{ bg: "gray.800", borderColor: "gray.600" }}
                borderRadius="xl"
                overflow="hidden"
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
                      Activo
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
                    colorScheme="blue" 
                    width="full"
                    size="md"
                    onClick={() => handleEventClick(event)}
                    _hover={{ transform: "translateY(-1px)", boxShadow: "md" }}
                    _active={{ transform: "translateY(0)" }}
                    transition="all 0.2s"
                    fontWeight="semibold"
                  >
                    Ver detalles
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </SimpleGrid>
        )}
      </VStack>
    </Container>
  );
};

export default SocietyEvents;