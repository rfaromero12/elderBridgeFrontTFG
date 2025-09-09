import { useState, useEffect } from 'react';
import {
  Heading,
  Text,
  Box,
  VStack,
  HStack,
  Button,
  Icon,
  useToast,
  Flex,
  Spinner,
  Card,
  CardBody,
  CardFooter,
  SimpleGrid,
  Badge,
  Container,
  useBreakpointValue,
  Center
} from '@chakra-ui/react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { FaArrowLeft, FaDownload, FaFileAlt, FaCalendarAlt, FaUser } from 'react-icons/fa';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const ShowAvailableFiles = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState({});
  const navigate = useNavigate();
  const location = useLocation();
  const { idSociety } = useParams();
  const {society, isFromMySociety } = location.state || {};
  const toast = useToast();
  const { authenticatedFetch } = useAuthenticatedFetch();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "sm", md: "md" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const gridColumns = useBreakpointValue({ base: 1, sm: 1, md: 1, lg: 2, xl: 2 });
  const iconSize = useBreakpointValue({ base: "xs", md: "sm" });
 

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setLoading(true);
        
        const response = await authenticatedFetch(buildApiUrl(API_CONFIG.FILES.SHOW_AVAILABLE_FILE), {
          method: 'POST',
          body: JSON.stringify({
            idSociety: idSociety
          })
        });

        if (!response || !response.ok) {
          let errorMessage = "Error al obtener los archivos";
          try {
            const errorData = await response.json();
            errorMessage = errorData.errorMessage || errorMessage;
          } catch (parseError) {
            errorMessage = response.statusText || errorMessage;
          }
          throw new Error(errorMessage);
        }

        const data = await response.json();
        setFiles(data);
      } catch (error) {
        console.error('Error al obtener archivos:', error);
        toast({
          title: "Error",
          description: error.message,
          status: "error",
          duration: 5000,
          isClosable: true,
        });
      } finally {
        setLoading(false);
      }
    };

    if (idSociety) {
      fetchFiles();
    }
  }, [idSociety, authenticatedFetch, toast]);

  const handleDownload = async (file) => {
    try {
      setDownloading(prev => ({ ...prev, [file.idFile]: true }));
        console.log(file);
      const response = await authenticatedFetch(buildApiUrl(API_CONFIG.FILES.DOWNLOAD), {
        method: 'POST',
        body: JSON.stringify({
            idFile: file.idFile,
        })
      });

      if (!response || !response.ok) {
        let errorMessage = "Error al descargar el archivo";
        try {
          const errorData = await response.json();
          errorMessage = errorData.errorMessage || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      // Obtener el blob del archivo
      const blob = await response.blob();
      
      // Crear URL del blob
      const url = window.URL.createObjectURL(blob);
      
      // Crear elemento de descarga
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast({
        title: "¡Descarga iniciada!",
        description: `El archivo "${file.name}" se está descargando`,
        status: "success",
        duration: 3000,
        isClosable: true,
      });

    } catch (error) {
      console.error('Error en la descarga:', error);
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setDownloading(prev => ({ ...prev, [file.fileName]: false }));
    }
  };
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

  if (loading) {
    return (
      <Container maxW={containerMaxW} p={containerPadding}>
        <Center minH="80vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" />
            <Text color="gray.600" fontSize="lg">Cargando archivos disponibles...</Text>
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
            display="flex"
            alignItems="center"
            gap={2}
            noOfLines={1}
          >
            <Icon as={FaFileAlt} />
            Archivos de {society.name}
          </Heading>
          <Button
            variant="outline"
            leftIcon={<Icon as={FaArrowLeft} />}
            onClick={() => {
              if (isFromMySociety) {
                navigate("/mySociety");
              } else {
                navigate(`/societyDetails/${idSociety}`);
              }
            }}
            size={buttonSize}
            _hover={{ bg: "gray.50" }}
            _dark={{ 
              borderColor: "gray.600",
              _hover: { bg: "gray.700" }
            }}
          >
            {isFromMySociety ? "Volver a Mi ONG" : "Volver a la ONG"}
          </Button>
        </Flex>

        {files.length === 0 ? (
          <Center minH="40vh">
            <VStack spacing={6} textAlign="center">
              <Icon as={FaFileAlt} boxSize={16} color="gray.400" />
              <Heading as="h2" size="md" color="gray.600">
                No hay Archivos disponibles
              </Heading>
              <Text color="gray.500">
                Esta ONG aún no ha subido ningún archivo para descargar.
              </Text>
              <Button
                colorScheme="blue"
                onClick={() => {
                  if (isFromMySociety) {
                    navigate("/mySociety");
                  } else {
                    navigate(`/societyDetails/${idSociety}`);
                  }
                }}
                size={buttonSize}
                leftIcon={<Icon as={FaArrowLeft} />}
              >
                {isFromMySociety ? "Volver a Mi ONG" : "Volver a la ONG"}
              </Button>
            </VStack>
          </Center>
        ) : (
          <>
            <Text color="gray.600" textAlign="center" fontSize="lg">
              Archivos disponibles para descargar ({files.length})
            </Text>

            <SimpleGrid columns={gridColumns} spacing={6}>
              {files.map((file, index) => (
                <Card 
                  key={file.fileName || index} 
                  bg="white"
                  _dark={{ bg: "gray.800", borderColor: "gray.600" }}
                  borderRadius="xl"
                  overflow="hidden"
                  transition="all 0.2s"
                  _hover={{ 
                    transform: 'translateY(-4px)', 
                    boxShadow: 'xl'
                  }}
                >
                  <CardBody p={6}>
                    <VStack align="stretch" spacing={4}>
                      {/* Header con tipo de archivo y badge */}
                      <Flex justify="space-between" align="center" gap={2}>
                        <Text fontSize="2xl">{file.fileType}</Text>
                        <Badge 
                          colorScheme="blue" 
                          variant="subtle"
                          fontSize="xs"
                          px={2}
                          py={1}
                          borderRadius="full"
                        >
                          {file.fileType?.split('/')[1]?.toUpperCase() || 'ARCHIVO'}
                        </Badge>
                      </Flex>
                      
                      <Box>
                        <Heading size="md" noOfLines={1} mb={2} color="blue.600" _dark={{ color: "blue.400" }}>
                          {file.name}
                        </Heading>
                        
                        {file.description && (
                          <Text color="gray.600" fontSize="sm" noOfLines={2} mb={3} _dark={{ color: "gray.400" }}>
                            {file.description}
                          </Text>
                        )}

                        <VStack align="stretch" spacing={2} fontSize="sm" color="gray.500" _dark={{ color: "gray.400" }}>
                          {file.fileSize && (
                            <HStack spacing={2}>
                              <Icon as={FaFileAlt} boxSize={iconSize} />
                              <Text>{file.fileSize}</Text>
                            </HStack>
                          )}
                          
                          {file.uploadDate && (
                            <HStack spacing={2}>
                              <Icon as={FaCalendarAlt} boxSize={iconSize} />
                              <Text>
                                {new Date(file.uploadDate).toLocaleDateString()}
                              </Text>
                            </HStack>
                          )}
                          
                          {file.uploadedBy && (
                            <HStack spacing={2}>
                              <Icon as={FaUser} boxSize={iconSize} />
                              <Text>Subido por: {file.uploadedBy}</Text>
                            </HStack>
                          )}
                        </VStack>
                      </Box>
                    </VStack>
                  </CardBody>

                  <CardFooter p={6} pt={0}>
                    <Button
                      colorScheme="blue"
                      width="full"
                      leftIcon={<Icon as={FaDownload} />}
                      onClick={() => handleDownload(file)}
                      isLoading={downloading[file.fileName]}
                      loadingText="Descargando..."
                      size="md"
                      _hover={{ transform: "translateY(-1px)", boxShadow: "md" }}
                      _active={{ transform: "translateY(0)" }}
                      transition="all 0.2s"
                      fontWeight="semibold"
                    >
                      Descargar
                    </Button>
                  </CardFooter>
                </Card>
              ))}
            </SimpleGrid>
          </>
        )}
      </VStack>
    </Container>
  );
};

export default ShowAvailableFiles;
