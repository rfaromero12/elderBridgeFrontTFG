import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  Text,
  Textarea,
  useToast,
  Container,
  useBreakpointValue,
  VStack,
  Icon
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useAuthenticatedFetch } from "../../hooks/useAuthenticatedFetch";
import { FaBuilding, FaArrowLeft } from 'react-icons/fa';
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

function CreateSociety() {
  const navigate = useNavigate();
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    email: "",
    description: "",
    idUserCreator: 0
  });
  const [errors, setErrors] = useState({});

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const inputSize = useBreakpointValue({ base: "md", md: "lg" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 3, md: 4, lg: 6 });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "El nombre es obligatorio";
    if (!formData.location.trim()) newErrors.location = "La dirección es obligatoria";
    if (!formData.email.trim()) {
      newErrors.email = "El email es obligatorio";
    } else if (!/^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(formData.email)) {
      newErrors.email = "Email inválido";
    }
    if (!formData.description.trim()) newErrors.description = "La descripción es obligatoria";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (!validateForm()) {
      return;
    }

   
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      if (!userData) {
        throw new Error("No hay usuario autenticado");
      }
      formData.idUserCreator = userData.userId;
      
      const response = await authenticatedFetch( buildApiUrl(API_CONFIG.SOCIETY.CREATE), {
        method: 'POST',
        body: JSON.stringify({
          ...formData,
        })
      });

      if (!response || !response.ok) {
        const errorData = response ? await response.json() : { message: "Error al crear la ONG" };
        throw new Error(errorData.message || "Error al crear la ONG");
      }

      toast({
        title: "ONG creada",
        description: "La ONG ha sido creada correctamente",
        status: "success",
        duration: 3000,
        isClosable: true,
      });

      navigate("/dashboard");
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
            <Icon as={FaBuilding} />
            Crear Nueva ONG
          </Heading>

          <form onSubmit={handleSubmit} style={{ width: '100%' }}>
            <VStack spacing={spacing}>
              <FormControl isInvalid={errors.name} isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Nombre
                </FormLabel>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Nombre de la ONG"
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
                {errors.name && (
                  <Text color="red.500" fontSize="sm">
                    {errors.name}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.location} isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Dirección
                </FormLabel>
                <Input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Dirección de la ONG"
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
                {errors.location && (
                  <Text color="red.500" fontSize="sm">
                    {errors.location}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.email} isRequired>
                <FormLabel 
                  fontSize="sm" 
                  fontWeight="medium"
                  color="gray.700"
                  _dark={{ color: "gray.300" }}
                >
                  Email
                </FormLabel>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email de contacto"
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
                {errors.email && (
                  <Text color="red.500" fontSize="sm">
                    {errors.email}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.description} isRequired>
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
                  placeholder="Descripción de la ONG"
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
                {errors.description && (
                  <Text color="red.500" fontSize="sm">
                    {errors.description}
                  </Text>
                )}
              </FormControl>

              <VStack spacing={3} w="full" mt={4}>
                <Button
                  colorScheme="blue"
                  type="submit"
                  width="full"
                  size={buttonSize}
                  isLoading={loading}
                  loadingText="Creando ONG..."
                  leftIcon={<Icon as={FaBuilding} />}
                  fontWeight="semibold"
                  _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
                  _active={{ transform: "translateY(0)" }}
                  transition="all 0.2s"
                >
                  Crear ONG
                </Button>
                <Button
                  variant="outline"
                  width="full"
                  size={buttonSize}
                  onClick={() => navigate("/dashboard")}
                  leftIcon={<Icon as={FaArrowLeft} />}
                  _hover={{ bg: "gray.50" }}
                  _dark={{ 
                    borderColor: "gray.600",
                    _hover: { bg: "gray.700" }
                  }}
                >
                  Volver al inicio
                </Button>
              </VStack>
            </VStack>
          </form>
        </VStack>
      </Box>
    </Container>
  );
}

export default CreateSociety;
