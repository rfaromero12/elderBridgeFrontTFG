import { useState, useRef } from 'react';
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  VStack,
  Heading,
  Text,
  useToast,
  Flex,
  Icon,
  Progress,
  Container,
  useBreakpointValue
} from '@chakra-ui/react';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import authService from '../../services/authService';
import { FaUpload, FaFile, FaArrowLeft } from 'react-icons/fa';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const UploadFile = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef();
  const navigate = useNavigate();
  const location = useLocation();
  const { idSociety } = useParams();
  const { society, isFromMySociety } = location.state || {};
  const toast = useToast();

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const inputSize = useBreakpointValue({ base: "md", md: "lg" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 3, md: 4, lg: 6 });

  if (!society) {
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
            No se encontró la información de la ONG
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

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validar tipo de archivo (opcional)
      const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'image/jpeg',
        'image/png',
        'text/plain'
      ];
      
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Tipo de archivo no válido",
          description: "Solo se permiten PDFs, documentos Word, imágenes y archivos de texto",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      // Validar tamaño del archivo (máximo 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB en bytes
      if (file.size > maxSize) {
        toast({
          title: "Archivo demasiado grande",
          description: "El archivo no puede superar los 10MB",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
        return;
      }

      setSelectedFile(file);
      setFileName(file.name);
      setUploadProgress(0);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "Error",
        description: "Debes seleccionar un archivo para subir",
        status: "error",
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Simular progreso de subida
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('idSociety', idSociety);
      formData.append('fileName', fileName || selectedFile.name);
      formData.append('fileType', selectedFile.type);
      formData.append('fileSize', selectedFile.size.toString());


      // Usar el método authenticatedRequestFormData del authService
      const response = await authService.authenticatedRequestFormData(buildApiUrl(API_CONFIG.FILES.UPLOAD), {
        method: 'POST',
        body: formData
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        // Intentar extraer el mensaje de error del response
        let errorMessage = "Error al subir el archivo";
        try {
          const errorData = await response.json();
          errorMessage = errorData.errorMessage || errorMessage;
        } catch (parseError) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      toast({
        title: "!Archivo subido exitosamente!",
        description: `El archivo "${selectedFile.name}" se ha subido correctamente`,
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      // Limpiar el formulario
      setSelectedFile(null);
      setFileName('');
      setUploadProgress(0);
      
      // Redirigir según el flag isFromMiONG
      setTimeout(() => {
        if (isFromMySociety) {
          navigate("/mySociety");
        } else {
          navigate(`/societyDetails/${idSociety}`);
        }
      }, 1500);

    } catch (error) {
      console.error('Error en la subida:', error);
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
      const event = { target: { files: [file] } };
      handleFileSelect(event);
    }
  };

  const clearSelection = () => {
    setSelectedFile(null);
    setFileName('');
    setUploadProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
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
          {/* Header */}
          <Flex 
            direction={{ base: "column", md: "row" }}
            gap={4}
            w="full"
            align={{ base: "stretch", md: "center" }}
          >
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
            <Heading 
              as="h1" 
              size={headingSize} 
              textAlign="center" 
              flex={1}
              color="blue.600"
              _dark={{ color: "blue.400" }}
              fontWeight="bold"
              display="flex"
              alignItems="center"
              gap={2}
            >
              Subir Archivo
            </Heading>
          </Flex>

          <Text textAlign="center" color="gray.600" fontSize="lg" _dark={{ color: "gray.400" }}>
            Subiendo archivo para: <strong>{society.name}</strong>
          </Text>

          <VStack spacing={spacing} width="100%">
            {/* Área de arrastrar y soltar */}
            <Box
              borderWidth="2px"
              borderStyle="dashed"
              borderColor={selectedFile ? "green.300" : "gray.300"}
              borderRadius="xl"
              p={8}
              textAlign="center"
              width="100%"
              cursor="pointer"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              _hover={{
                borderColor: "blue.400",
                bg: "gray.50",
                _dark: { bg: "gray.700" }
              }}
              _dark={{
                borderColor: selectedFile ? "green.400" : "gray.600",
                bg: "gray.800"
              }}
              transition="all 0.2s"
            >
              <Icon as={FaUpload} boxSize={12} color="blue.500" mb={4} />
              <Text fontSize="lg" fontWeight="medium" mb={2} color="gray.700" _dark={{ color: "gray.300" }}>
                {selectedFile ? "Archivo seleccionado" : "Arrastra y suelta tu archivo aquí"}
              </Text>
              <Text color="gray.500" mb={4} _dark={{ color: "gray.400" }}>
                o haz clic para seleccionar
              </Text>
              
              {selectedFile && (
                <VStack spacing={2}>
                  <Icon as={FaFile} boxSize={8} color="green.500" />
                  <Text fontWeight="medium" color="green.600" _dark={{ color: "green.400" }}>
                    {selectedFile.name}
                  </Text>
                  <Text fontSize="sm" color="gray.500" _dark={{ color: "gray.400" }}>
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                  </Text>
                </VStack>
              )}
            </Box>

            {/* Input de archivo oculto */}
            <Input
              ref={fileInputRef}
              type="file"
              onChange={handleFileSelect}
              accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt"
              style={{ display: 'none' }}
            />

            {/* Campo de nombre personalizado */}
            {selectedFile && (
              <FormControl>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Nombre del archivo (opcional)
                </FormLabel>
                <Input
                  placeholder="Deja vacío para usar el nombre original"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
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
            )}

            {/* Barra de progreso */}
            {uploading && (
              <VStack spacing={2} width="100%">
                <Text fontSize="sm" color="gray.600" _dark={{ color: "gray.400" }}>
                  Subiendo archivo...
                </Text>
                <Progress
                  value={uploadProgress}
                  width="100%"
                  colorScheme="blue"
                  borderRadius="full"
                />
                <Text fontSize="sm" color="blue.600" _dark={{ color: "blue.400" }}>
                  {uploadProgress}%
                </Text>
              </VStack>
            )}

            {/* Botones de acción */}
            <Flex 
              direction={{ base: "column", md: "row" }} 
              gap={4} 
              width="100%"
            >
              {selectedFile && (
                <Button
                  variant="outline"
                  onClick={clearSelection}
                  flex={1}
                  disabled={uploading}
                  size={buttonSize}
                  _hover={{ bg: "gray.50" }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _hover: { bg: "gray.700" }
                  }}
                >
                  Cambiar archivo
                </Button>
              )}
              
              <Button
                colorScheme="blue"
                onClick={handleUpload}
                flex={1}
                isLoading={uploading}
                loadingText="Subiendo..."
                disabled={!selectedFile || uploading}
                leftIcon={<Icon as={FaUpload} />}
                size={buttonSize}
                fontWeight="semibold"
                _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                _active={{ transform: "translateY(0)" }}
                transition="all 0.2s"
              >
                Subir Archivo
              </Button>
            </Flex>

            {/* Información adicional */}
            <Box
              bg="blue.50"
              p={4}
              borderRadius="xl"
              width="100%"
              _dark={{ bg: "blue.900" }}
            >
              <Text fontSize="sm" color="blue.700" _dark={{ color: "blue.300" }}>
                <strong>Tipos de archivo permitidos:</strong> PDF, Word, imágenes (JPG, PNG), archivos de texto
              </Text>
              <Text fontSize="sm" color="blue.700" mt={1} _dark={{ color: "blue.300" }}>
                <strong>Tamaño máximo:</strong> 10 MB
              </Text>
            </Box>
          </VStack>
        </VStack>
      </Box>
    </Container>
  );
};

export default UploadFile;
