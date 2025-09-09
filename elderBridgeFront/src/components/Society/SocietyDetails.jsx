import {
  Box,
  Heading,
  Text,
  VStack,
  HStack,
  Button,
  Icon,
  Spinner,
  Center,
  Container,
  useBreakpointValue,
  Card,
  CardBody,
  CardHeader,
  useColorModeValue,
  Badge
} from "@chakra-ui/react";
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { FaMapMarkerAlt, FaEnvelope, FaCalendarAlt, FaList, FaFileAlt, FaUpload } from 'react-icons/fa';
import { useEffect, useState, useRef } from 'react';

const SocietyDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { idSociety } = useParams();
  const [society, setSociety] = useState(null);
  const [loading, setLoading] = useState(true);
  const hasInitialized = useRef(false);
  
  const isMember = location.state?.NotShowOpcions;

  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  useEffect(() => {
    // Evitar ejecuciones múltiples
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    // Intentar obtener la ONG del location.state primero
    if (location.state?.society) {
      setSociety(location.state.society);
      // Guardar en localStorage
      localStorage.setItem('currentSociety', JSON.stringify(location.state.society));
      setLoading(false);
    } else {
      // Si no hay state, intentar obtener del localStorage
      const savedSociety = localStorage.getItem('currentSociety');
      if (savedSociety) {
        const parsedSociety = JSON.parse(savedSociety);
        // Verificar que sea la misma ONG (por el idSociety)
        if (parsedSociety.idSociety === parseInt(idSociety)) {
          setSociety(parsedSociety);
          setLoading(false);
        } else {
          // Si es una ONG diferente, limpiar localStorage
          localStorage.removeItem('currentSociety');
          navigate('/showAvailablesSociety', { replace: true });
        }
      } else {
        // Si no hay datos guardados, redirigir
        navigate('/showAvailablesSociety', { replace: true });
      }
    }
  }, [location.state, idSociety, navigate]);

  const handleCreateEvent = () => {
    navigate(`/createEvent/${society.idSociety}`);
  };

  const handleViewEvents = () => {
    navigate(`/societyEvents/${society.idSociety}`, { state: { society } });
  };

  const handleViewFiles = () => {
    navigate(`/showAvailableFiles/${society.idSociety}`, { state: { society } });
  };

  const handleUploadFile = () => {
    navigate(`/uploadFile/${society.idSociety}`, { state: { society } });
  };

  // Mostrar spinner mientras carga
  if (loading) {
    return (
      <Box minH="100vh" bg={bgColor}>
        <Container maxW={containerMaxW} p={containerPadding}>
          <Center minH="80vh">
            <VStack spacing={4}>
              <Spinner size="xl" color="blue.500" />
              <Text>Cargando información de la ONG...</Text>
            </VStack>
          </Center>
        </Container>
      </Box>
    );
  }

  // Si no hay datos de la ONG, no renderizar
  if (!society) {
    return null;
  }

  return (
    <Box minH="100vh" bg={bgColor}>
      <Container maxW={containerMaxW} p={containerPadding}>
        <VStack spacing={8} align="stretch">
          {/* Header */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader>
              <HStack justify="space-between" align="center" wrap="wrap" gap={4}>
                <VStack align="flex-start" spacing={2}>
                  <Heading as="h1" size={headingSize} color="blue.600" _dark={{ color: "blue.400" }}>
                    {society.name}
                  </Heading>
                  <Badge colorScheme="blue" variant="solid" fontSize="sm">
                    Organización No Gubernamental
                  </Badge>
                </VStack>
                <HStack spacing={3} wrap="wrap">
                  <Button
                    variant="outline"
                    onClick={() => navigate(-1)}
                    size={buttonSize}
                    leftIcon={<Icon as={FaList} />}
                  >
                    Volver
                  </Button>
                </HStack>
              </HStack>
            </CardHeader>
          </Card>

          {/* Información de la ONG */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader>
              <Heading as="h2" size="md" color="gray.700" _dark={{ color: "gray.300" }}>
                Información de Contacto
              </Heading>
            </CardHeader>
            <CardBody>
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
              </VStack>
            </CardBody>
          </Card>

          {/* Descripción */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader>
              <Heading as="h2" size="md" color="gray.700" _dark={{ color: "gray.300" }}>
                Descripción
              </Heading>
            </CardHeader>
            <CardBody>
              <Text color="gray.600" _dark={{ color: "gray.400" }} lineHeight="1.6">
                {society.description || "No hay descripción disponible"}
              </Text>
            </CardBody>
          </Card>

          {/* Acciones */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader>
              <Heading as="h2" size="md" color="gray.700" _dark={{ color: "gray.300" }}>
                Acciones Disponibles
              </Heading>
            </CardHeader>
            <CardBody>
              <VStack spacing={4} align="stretch">
              {!isMember && (
                <HStack spacing={4} wrap="wrap">
                 
                    <Button
                      colorScheme="blue"
                      leftIcon={<Icon as={FaCalendarAlt} />}
                      onClick={handleCreateEvent}
                      size={buttonSize}
                      flex="1"
                      minW="200px"
                    >
                      Crear Evento
                    </Button>
                 
                  <Button
                    colorScheme="green"
                    leftIcon={<Icon as={FaList} />}
                    onClick={handleViewEvents}
                    size={buttonSize}
                    flex="1"
                    minW="200px"
                  >
                    Ver Eventos
                  </Button>
                  <Button
                    colorScheme="purple"
                    leftIcon={<Icon as={FaFileAlt} />}
                    onClick={handleViewFiles}
                    size={buttonSize}
                    flex="1"
                    minW="200px"
                  >
                    Ver Archivos
                  </Button>
                  <Button
                    colorScheme="orange"
                    leftIcon={<Icon as={FaUpload} />}
                    onClick={handleUploadFile}
                    size={buttonSize}
                    flex="1"
                    minW="200px"
                  >
                    Subir Archivo
                  </Button>
                
                </HStack>
              )}
              </VStack>
            </CardBody>
          </Card>
        </VStack>
      </Container>
    </Box>
  );
};

export default SocietyDetails;