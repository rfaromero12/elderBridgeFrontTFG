import { useEffect, useState } from 'react';
import { 
  Flex, 
  Heading, 
  HStack,
  Text, 
  Spinner, 
  Button, 
  useToast,
  SimpleGrid,
  Card,
  CardBody,
  CardFooter,
  VStack,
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
  Center
} from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl, API_CONFIG } from '../../config/apiEndpoints';
import { FaBuilding, FaArrowLeft, FaEye, FaUserMinus } from 'react-icons/fa';

const SubSociety = () => {
  const [societies, setSocieties] = useState([]);
  const [selectedSociety, setSelectedSociety] = useState(null);
  const navigate = useNavigate();
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg", xl: "xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const gridColumns = useBreakpointValue({ base: 1, sm: 1, md: 2, lg: 3, xl: 4 });
  const modalSize = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });

  useEffect(() => {
    const fetchSociety = async () => {
      try {
        const userData = JSON.parse(localStorage.getItem("user"));
        if (!userData) {
          throw new Error("No hay usuario autenticado");
        }

        const response = await authenticatedFetch(
          buildApiUrl(API_CONFIG.SOCIETY.SHOW_SUB_LIST),
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              email: userData.email
            })
          }
        );

        if (response && response.ok) {
          const data = await response.json();
          // Filtrar las ONGs donde el idUserCreator NO sea igual al userId del usuario actual
          const filteredSocieties = data.filter(society => society.idUserCreator != userData.userId);
          setSocieties(filteredSocieties);
        }
      } catch (error) {
        toast({
          title: "Error",
          description: error.message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
        navigate("/dashboard");
      }
    };

    fetchSociety();
  }, [authenticatedFetch, navigate, toast]);

  const handleSocietyClick = (society) => {
    navigate(`/societyDetails/${society.idSociety}`, { state: { society } });
  };

  const handleUnsubscribeClick = (society) => {
    setSelectedSociety(society);
    onOpen();
  };

  const handleConfirmUnsubscribe = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      
      const response = await authenticatedFetch(
        buildApiUrl(API_CONFIG.SOCIETY.UNJOIN),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: userData.email,
            name: selectedSociety.name
          })
        }
      );

      if (response && response.ok) {
        toast({
          title: "¡Éxito!",
          description: `Te has desuscrito de ${selectedSociety.name}`,
          status: "success",
          duration: 5000,
          isClosable: true,
        });

        onClose();
        
        navigate("/dashboard");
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

  if (loading) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="80vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" />
            <Text color="gray.600" fontSize="lg">Cargando tus ONGs...</Text>
          </VStack>
        </Center>
      </Container>
    );
  }

  if (societies.length === 0) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="80vh">
          <VStack spacing={6} textAlign="center">
            <Icon as={FaBuilding} boxSize={16} color="gray.400" />
            <Heading as="h2" size="lg" color="gray.600">
              No estás suscrito a ninguna ONG
            </Heading>
            <Text color="gray.500">
              Explora las ONGs disponibles y encuentra una que se ajuste a tus intereses
            </Text>
            <Flex 
              direction={{ base: "column", md: "row" }} 
              gap={4}
              justify="center"
            >
              <Button 
                colorScheme="blue" 
                onClick={() => navigate("/showAvailablesSociety")}
                size={buttonSize}
                leftIcon={<Icon as={FaBuilding} />}
              >
                Ver ONGs disponibles
              </Button>
              <Button 
                variant="outline" 
                onClick={() => navigate("/dashboard")}
                size={buttonSize}
                leftIcon={<Icon as={FaArrowLeft} />}
              >
                Volver al inicio
              </Button>
            </Flex>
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
            as="h2" 
            size={headingSize}
            color="blue.600"
            _dark={{ color: "blue.400" }}
            fontWeight="bold"
            textAlign={{ base: "center", md: "left" }}
            display="flex"
            alignItems="center"
            gap={2}
          >
            <Icon as={FaBuilding} />
            ONGs a las que estás suscrito
          </Heading>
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
            Volver al inicio
          </Button>
        </Flex>
        
        {/* Grid de ONGs */}
        <SimpleGrid columns={gridColumns} spacing={6} minChildWidth="300px">
          {societies.map((society) => (
            <Card 
              key={society.idSociety}
              bg="white"
              _dark={{ bg: "gray.800", borderColor: "gray.600" }}
              borderRadius="xl"
              border="1px solid"
              borderColor="gray.200"
              overflow="hidden"
              transition="all 0.3s ease"
              _hover={{ 
                transform: 'translateY(-8px)', 
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                borderColor: "blue.300"
              }}
              h="fit-content"
            >
              <CardBody p={6}>
                <VStack align="stretch" spacing={4} h="full">
                  {/* Header con título y badge */}
                  <Flex justify="space-between" align="start" gap={3} mb={2}>
                    <Heading 
                      size="md" 
                      color="blue.600"
                      _dark={{ color: "blue.400" }}
                      fontWeight="bold"
                      noOfLines={2}
                      flex="1"
                      lineHeight="1.3"
                    >
                      {society.name}
                    </Heading>
                    <Badge 
                      colorScheme="blue" 
                      variant="solid"
                      fontSize="xs"
                      px={3}
                      py={1}
                      borderRadius="full"
                      fontWeight="semibold"
                      flexShrink={0}
                    >
                      Suscrito
                    </Badge>
                  </Flex>

                  {/* Descripción */}
                  <Text 
                    fontSize="sm"
                    color="gray.600"
                    _dark={{ color: "gray.300" }}
                    noOfLines={4}
                    lineHeight="1.6"
                    flex="1"
                    minH="80px"
                  >
                    {society.description || "Sin descripción disponible"}
                  </Text>
                </VStack>
              </CardBody>
              
              <CardFooter p={6} pt={0} bg="gray.50" _dark={{ bg: "gray.700" }}>
                <HStack spacing={3} w="full">
                  <Button 
                    colorScheme="blue" 
                    flex={1}
                    size="md"
                    leftIcon={<Icon as={FaEye} />}
                    onClick={() => handleSocietyClick(society)}
                    _hover={{ 
                      transform: "translateY(-2px)", 
                      boxShadow: "lg",
                      bg: "blue.600"
                    }}
                    _active={{ transform: "translateY(0)" }}
                    transition="all 0.2s"
                    fontWeight="semibold"
                    borderRadius="lg"
                  >
                    Ver detalles
                  </Button>
                  <Button 
                    colorScheme="red" 
                    flex={1}
                    size="md"
                    leftIcon={<Icon as={FaUserMinus} />}
                    onClick={() => handleUnsubscribeClick(society)}
                    _hover={{ 
                      transform: "translateY(-2px)", 
                      boxShadow: "lg",
                      bg: "red.600"
                    }}
                    _active={{ transform: "translateY(0)" }}
                    transition="all 0.2s"
                    fontWeight="semibold"
                    borderRadius="lg"
                  >
                    Desuscribirse
                  </Button>
                </HStack>
              </CardFooter>
            </Card>
          ))}
        </SimpleGrid>
      </VStack>

      {/* Modal de confirmación para desuscripción */}
      <Modal isOpen={isOpen} onClose={onClose} size={modalSize}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader color="red.600" _dark={{ color: "red.400" }}>
            Confirmar desuscripción
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <Text>
              ¿Estás seguro de que quieres desuscribirte de <strong>&ldquo;{selectedSociety?.name}&rdquo;</strong>?
            </Text>
          </ModalBody>
          <ModalFooter>
            <Button variant="ghost" mr={3} onClick={onClose} size={buttonSize}>
              Cancelar
            </Button>
            <Button 
              colorScheme="red" 
              onClick={handleConfirmUnsubscribe}
              size={buttonSize}
              leftIcon={<Icon as={FaUserMinus} />}
            >
              Confirmar
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Container>
  );
};

export default SubSociety; 