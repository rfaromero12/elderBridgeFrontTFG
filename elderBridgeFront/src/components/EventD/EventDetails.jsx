import { useState } from 'react';
import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  useToast,
  Divider,
  Container,
  useBreakpointValue,
  Flex,
  Icon
} from "@chakra-ui/react";
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl } from '../../config/apiEndpoints';
import { API_CONFIG } from '../../config/apiEndpoints';
import { FaArrowLeft } from 'react-icons/fa';

const EventDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { event } = location.state || {};
  const toast = useToast();
  const [isSubscribing, setIsSubscribing] = useState(false);
  const { authenticatedFetch, loading } = useAuthenticatedFetch();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });

  if (!event) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Flex
          minH="50vh"
          align="center"
          justify="center"
          direction="column"
          textAlign="center"
        >
          <Text fontSize="lg" color="gray.600" mb={4}>
            No se encontró la información del evento
          </Text>
          <Button 
            leftIcon={<Icon as={FaArrowLeft} />}
            onClick={() => navigate(-1)}
            size={buttonSize}
          >
            Volver
          </Button>
        </Flex>
      </Container>
    );
  }

  const handleSubscribe = async () => {
    try {
      setIsSubscribing(true);
      const userData = JSON.parse(localStorage.getItem("user"));
      
      if (!userData) {
        throw new Error("Debes iniciar sesión para suscribirte al evento");
      }

      if (!userData.email) {
        throw new Error("No se encontró el email del usuario");
      }

      if (!event.name) {
        throw new Error("No se encontró el nombre del evento");
      }

      const requestBody = {
        userEmail: userData.email,
        name: event.name
      };

      console.log('Enviando solicitud:', requestBody);

      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.JOIN), {
        method: 'POST',
        body: JSON.stringify(requestBody)
      });

      if (!response || !response.ok) {
        let errorMessage = "Error al suscribirse al evento";
        try {
          const responseData = await response.json();
          errorMessage = responseData.errorMessage || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      toast({
        title: "¡Éxito!",
        description: "Te has suscrito correctamente al evento",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      // Esperar un momento antes de navegar para que el usuario vea el mensaje de éxito
      setTimeout(() => {
        navigate(-2);
      }, 1000);

    } catch (error) {
      console.error('Error en la suscripción:', error);
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubscribing(false);
    }
  };

  return (
    <Container maxW={containerMaxW} p={containerPadding}>
      <VStack spacing={spacing} align="stretch">
        {/* Header con título y botones */}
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
            {event.name}
          </Heading>
          
          <HStack 
            spacing={3}
            justify={{ base: "center", md: "flex-end" }}
            flexWrap="wrap"
          >
            <Button
              colorScheme="blue"
              onClick={handleSubscribe}
              isLoading={isSubscribing || loading}
              loadingText="Suscribiendo..."
              size={buttonSize}
              _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
              _active={{ transform: "translateY(0)" }}
              transition="all 0.2s"
              fontWeight="semibold"
            >
              Suscribirse al evento
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate("/dashboard")}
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
          </HStack>
        </Flex>

        <Divider />

        {/* Detalles del evento */}
        <Box
          p={6}
          borderWidth="1px"
          borderRadius="xl"
          bg="white"
          _dark={{ bg: "gray.800", borderColor: "gray.600" }}
          boxShadow="md"
        >
          <Heading 
            as="h2" 
            size="lg" 
            mb={6}
            color="gray.700"
            _dark={{ color: "gray.300" }}
          >
            Detalles del Evento
          </Heading>
          
          <Box bg="gray.50" _dark={{ bg: "gray.700" }} p={4} borderRadius="md">
            <VStack align="stretch" spacing={3}>
              <Text fontSize="md" color="gray.700" _dark={{ color: "gray.300" }}>
                <strong>📅 Fecha:</strong> {new Date(event.eventDate).toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </Text>
              
              <Text fontSize="md" color="gray.700" _dark={{ color: "gray.300" }}>
                <strong>🕐 Hora:</strong> {new Date(event.eventDate).toLocaleTimeString('es-ES', {
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </Text>
              
              <Text fontSize="md" color="gray.700" _dark={{ color: "gray.300" }}>
                <strong>📍 Lugar:</strong> {event.eventLocation}
              </Text>
            </VStack>
          </Box>
        </Box>

        {/* Descripción */}
        <Box
          p={6}
          borderWidth="1px"
          borderRadius="xl"
          bg="white"
          _dark={{ bg: "gray.800", borderColor: "gray.600" }}
          boxShadow="md"
        >
          <Heading 
            as="h2" 
            size="lg" 
            mb={4}
            color="gray.700"
            _dark={{ color: "gray.300" }}
          >
            Descripción
          </Heading>
          <Text 
            fontSize="lg"
            lineHeight="1.6"
            color="gray.600"
            _dark={{ color: "gray.400" }}
            whiteSpace="pre-wrap"
          >
            {event.description}
          </Text>
        </Box>
      </VStack>
    </Container>
  );
};

export default EventDetails;