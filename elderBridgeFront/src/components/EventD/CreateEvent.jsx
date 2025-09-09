import  { useState } from 'react';
import { 
  Box, 
  Button, 
  FormControl, 
  FormLabel, 
  Input, 
  Textarea, 
  useToast,
  Container,
  useBreakpointValue,
  VStack,
  Heading,
  Flex
} from '@chakra-ui/react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { useUser } from '../../context/UserContext';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const CreateEvent = () => {
  const [eventName, setEventName] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [localizacion, setLocalizacion] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { idSociety } = useParams();
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();
  const { usuario } = useUser();
  const { isFromMySociety } = location.state || {};
  
  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const inputSize = useBreakpointValue({ base: "md", md: "lg" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 3, md: 4, lg: 6 });


  const handleCreateEvent = async () => {
    if (!eventName.trim() || !description.trim() || !date || !time || !localizacion.trim()) {
      toast({
        title: "Error",
        description: "Todos los campos son obligatorios",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    try {
      // Convertir la fecha y hora a formato LocalDateTime (YYYY-MM-DDTHH:mm)
      const fechaHora = date + 'T' + time;
      
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.EVENTS.CREATE), {
        method: 'POST',
        body: JSON.stringify({
          name: eventName,
          description: description,
          eventDate: fechaHora,
          eventLocation: localizacion,
          societyId: idSociety,
          userId: usuario.userId
        })
      });

      if (!response || !response.ok) {
        const errorData = await response.json();
        
        const errorMessage = errorData.errorMessage;
        throw new Error(errorMessage);
      }

      toast({
        title: "Evento creado.",
        description: "El evento ha sido creado exitosamente.",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      setEventName('');
      setDescription('');
      setDate('');
      setTime('');
      setLocalizacion('');
      
      if (isFromMySociety) {
        navigate("/mySociety");
      } else {
        navigate(`/societyDetails/${idSociety}`);
      }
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
        maxW="600px"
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
            color="teal.600"
            _dark={{ color: "teal.400" }}
            fontWeight="bold"
          >
            Crear Nuevo Evento
          </Heading>

          <VStack spacing={spacing} w="full">
            <FormControl isRequired>
              <FormLabel 
                fontSize="sm" 
                fontWeight="medium"
                color="gray.700"
                _dark={{ color: "gray.300" }}
              >
                Nombre del Evento
              </FormLabel>
              <Input
                placeholder="Nombre del Evento"
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                size={inputSize}
                _focus={{ 
                  borderColor: "teal.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-teal-500)"
                }}
                _dark={{ 
                  borderColor: "gray.600",
                  _focus: { borderColor: "teal.400" }
                }}
              />
            </FormControl>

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
                placeholder="Descripción del evento"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                size={inputSize}
                rows={4}
                resize="vertical"
                _focus={{ 
                  borderColor: "teal.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-teal-500)"
                }}
                _dark={{ 
                  borderColor: "gray.600",
                  _focus: { borderColor: "teal.400" }
                }}
              />
            </FormControl>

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
                >
                  Fecha
                </FormLabel>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  size={inputSize}
                  _focus={{ 
                    borderColor: "teal.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-teal-500)"
                  }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _focus: { borderColor: "teal.400" }
                  }}
                />
              </FormControl>

              <FormControl isRequired flex={1}>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Hora
                </FormLabel>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  size={inputSize}
                  _focus={{ 
                    borderColor: "teal.500",
                    boxShadow: "0 0 0 1px var(--chakra-colors-teal-500)"
                  }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _focus: { borderColor: "teal.400" }
                  }}
                />
              </FormControl>
            </Flex>

            <FormControl isRequired>
              <FormLabel 
                fontSize="sm" 
                fontWeight="medium"
                color="gray.700"
                _dark={{ color: "gray.300" }}
              >
                Localización del Evento
              </FormLabel>
              <Input
                placeholder="Ubicación del evento"
                value={localizacion}
                onChange={(e) => setLocalizacion(e.target.value)}
                size={inputSize}
                _focus={{ 
                  borderColor: "teal.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-teal-500)"
                }}
                _dark={{ 
                  borderColor: "gray.600",
                  _focus: { borderColor: "teal.400" }
                }}
              />
            </FormControl>

            <VStack spacing={3} w="full" mt={4}>
              <Button 
                colorScheme="teal" 
                onClick={handleCreateEvent}
                isLoading={loading}
                loadingText="Creando evento..."
                width="full"
                size={buttonSize}
                fontWeight="semibold"
                _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                _active={{ transform: "translateY(0)" }}
                transition="all 0.2s"
              >
                Crear Evento
              </Button>
              <Button
                variant="outline"
                width="full"
                size={buttonSize}
                onClick={() => {
                  if (isFromMySociety) {
                    navigate("/mySociety");
                  } else {
                    navigate(`/societyDetails/${idSociety}`);
                  }
                }}
                _hover={{ bg: "gray.50" }}
                _dark={{ 
                  borderColor: "gray.600",
                  _hover: { bg: "gray.700" }
                }}
              >
                {isFromMySociety ? "Volver a Mi ONG" : "Volver a la ONG"}
              </Button>
            </VStack>
          </VStack>
        </VStack>
      </Box>
    </Container>
  );
};

export default CreateEvent;