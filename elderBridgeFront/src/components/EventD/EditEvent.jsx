import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  useToast,
  VStack,
  Heading,
  Flex,
  Text,
  Container,
  useBreakpointValue,
  Icon
} from '@chakra-ui/react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { FaEdit, FaArrowLeft, FaCalendarAlt, FaClock, FaMapMarkerAlt } from 'react-icons/fa';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";


const EditEvent = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    eventDate: '',
    eventTime: '',
    eventLocation: '',
    requirements: '',
    capacity: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { idEvent } = useParams();
  const { event } = location.state || {};
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const inputSize = useBreakpointValue({ base: "md", md: "lg" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 3, md: 4, lg: 6 });

  useEffect(() => {
    if (event) {
      setFormData({
        name: event.name || '',
        description: event.description || '',
        eventDate: event.eventDate ? new Date(event.eventDate).toISOString().split('T')[0] : '',
        eventTime: event.eventDate ? new Date(event.eventDate).toTimeString().slice(0, 5) : '',
        eventLocation: event.eventLocation || '',
        requirements: event.requirements || '',
        capacity: event.capacity || ''
      });
    }
  }, [event]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Convertir la fecha y hora a formato LocalDateTime (YYYY-MM-DDTHH:mm)
      const fechaHora = formData.eventDate + 'T' + formData.eventTime;
      console.log(fechaHora);
      console.log(idEvent); 
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.EDIT), {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
          eventDate: fechaHora,
          eventId: idEvent
        })
      });

      if (!response || !response.ok) {
        // Intentar extraer el mensaje de error del response
        let errorMessage = "Error al modificar el evento";
        try {
          const errorData = await response.json();
          errorMessage = errorData.errorMessage || errorData.message || errorData.error || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      toast({
        title: "Evento modificado",
        description: "Los cambios se han guardado correctamente",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      navigate(-1);
    } catch (error) {
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Container
      maxW={containerMaxW}
      minH="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      px={containerPadding}
      py={8}
    >
      <Box
        w="full"
        maxW="700px"
        borderWidth="1px"
        borderRadius="xl"
        overflow="hidden"
        p={containerPadding}
        boxShadow="xl"
        bg="white"
        _dark={{ bg: "gray.800" }}
      >
        <VStack spacing={spacing}>
          <Heading 
            as="h1" 
            size={headingSize} 
            textAlign="center"
            color="blue.600"
            _dark={{ color: "blue.400" }}
            fontWeight="bold"
            display="flex"
            alignItems="center"
            gap={2}
          >
            <Icon as={FaEdit} />
            Modificar Evento
          </Heading>

          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <VStack spacing={spacing}>
              {/* Nombre del evento (readonly) */}
              <FormControl isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                  display="flex"
                  alignItems="center"
                  gap={2}
                >
                  <Icon as={FaEdit} />
                  Nombre del Evento
                </FormLabel>
                <Input
                  name="name"
                  value={formData.name}
                  isReadOnly
                  bg="gray.50"
                  _readOnly={{
                    bg: "gray.50",
                    cursor: "not-allowed",
                    borderColor: "gray.300"
                  }}
                  _dark={{
                    bg: "gray.700",
                    borderColor: "gray.600",
                    color: "gray.400"
                  }}
                  placeholder="Nombre del Evento"
                  size={inputSize}
                />
                <Text fontSize="sm" color="gray.500" mt={1} display="flex" alignItems="center" gap={1}>
                  <Icon as={FaEdit} boxSize={3} />
                  El nombre del evento no se puede modificar
                </Text>
              </FormControl>

              {/* Descripción */}
              <FormControl isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Descripción
                </FormLabel>
                <Textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Descripción del evento"
                  size={inputSize}
                  rows={4}
                  resize="vertical"
                  _focus={{ 
                    borderColor: "blue.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                  }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _focus: { borderColor: "blue.400" }
                  }}
                />
              </FormControl>

              {/* Fecha y Hora en fila responsive */}
              <Flex 
                direction={{ base: "column", md: "row" }} 
                gap={spacing} 
                w="full"
              >
                <FormControl isRequired flex={1}>
                  <FormLabel 
                    fontSize="sm" 
                    fontWeight="medium"
                    color="gray.700"
                    _dark={{ color: "gray.300" }}
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Icon as={FaCalendarAlt} />
                    Fecha
                  </FormLabel>
                  <Input
                    type="date"
                    name="eventDate"
                    value={formData.eventDate}
                    onChange={handleChange}
                    size={inputSize}
                    _focus={{ 
                      borderColor: "blue.500",
                      boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                    }}
                    _dark={{ 
                      borderColor: "gray.600",
                      _focus: { borderColor: "blue.400" }
                    }}
                  />
                </FormControl>

                <FormControl isRequired flex={1}>
                  <FormLabel 
                    fontSize="sm" 
                    fontWeight="medium"
                    color="gray.700"
                    _dark={{ color: "gray.300" }}
                    display="flex"
                    alignItems="center"
                    gap={2}
                  >
                    <Icon as={FaClock} />
                    Hora
                  </FormLabel>
                  <Input
                    type="time"
                    name="eventTime"
                    value={formData.eventTime}
                    onChange={handleChange}
                    size={inputSize}
                    _focus={{ 
                      borderColor: "blue.500",
                      boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                    }}
                    _dark={{ 
                      borderColor: "gray.600",
                      _focus: { borderColor: "blue.400" }
                    }}
                  />
                </FormControl>
              </Flex>

              {/* Lugar */}
              <FormControl isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                  display="flex"
                  alignItems="center"
                  gap={2}
                >
                  <Icon as={FaMapMarkerAlt} />
                  Lugar
                </FormLabel>
                <Input
                  name="eventLocation"
                  value={formData.eventLocation}
                  onChange={handleChange}
                  placeholder="Lugar del evento"
                  size={inputSize}
                  _focus={{ 
                    borderColor: "blue.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                  }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _focus: { borderColor: "blue.400" }
                  }}
                />
              </FormControl>

              {/* Botones */}
              <VStack spacing={3} w="full" mt={4}>
                <Button
                  type="submit"
                  colorScheme="blue"
                  width="full"
                  size={buttonSize}
                  isLoading={isSubmitting || loading}
                  loadingText="Guardando..."
                  leftIcon={<Icon as={FaEdit} />}
                  fontWeight="semibold"
                  _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                  _active={{ transform: "translateY(0)" }}
                  transition="all 0.2s"
                >
                  Guardar cambios
                </Button>

                <Button
                  variant="outline"
                  width="full"
                  size={buttonSize}
                  onClick={() => navigate(-1)}
                  leftIcon={<Icon as={FaArrowLeft} />}
                  _hover={{ bg: "gray.50" }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _hover: { bg: "gray.700" }
                  }}
                >
                  Volver
                </Button>
              </VStack>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Container>
  );
};

export default EditEvent; 