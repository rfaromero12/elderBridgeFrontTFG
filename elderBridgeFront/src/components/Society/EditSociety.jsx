import { useEffect } from 'react';
import { useForm } from "react-hook-form";
import {
  Box,
  Heading,
  Text,
  VStack,
  Button,
  useToast,
  FormControl,
  FormLabel,
  Input,
  Textarea,
  Container,
  useBreakpointValue,
  Flex,
  Icon,
  Stack
} from "@chakra-ui/react";
import { useNavigate, useLocation } from 'react-router-dom';
import { FaEdit, FaArrowLeft } from 'react-icons/fa';
import { useAuthenticatedFetch } from '../../hooks/useAuthenticatedFetch';
import { buildApiUrl, API_CONFIG } from '../../config/apiEndpoints';

const EditSociety = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { society } = location.state || {};
  const toast = useToast();
  const { authenticatedFetch, loading } = useAuthenticatedFetch();

  const { register, handleSubmit, formState: { errors }, setValue } = useForm({
    defaultValues: {
      name: society?.name || '',
      description: society?.description || '',
      location: society?.location || '',
      email: society?.email || ''
    }
  });

  // Actualizar los valores del formulario cuando cambie la ONG
  useEffect(() => {
    if (society) {
      setValue('name', society.name || '');
      setValue('description', society.description || '');
      setValue('location', society.location || '');
      setValue('email', society.email || '');
    }
  }, [society, setValue]);

  const containerMaxW = useBreakpointValue({ base: "sm", md: "lg", lg: "xl", xl: "6xl" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 4, md: 6, lg: 8 });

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

  const onSubmit = async (data) => {
    try {
      const payload = {
        idSociety: society.idSociety,
        name: data.name,
        description: data.description,
        location: data.location,
        email: data.email,
        idUserCreator: society.idUserCreator
      };

      const response = await authenticatedFetch(
        buildApiUrl(API_CONFIG.SOCIETY.EDIT),
        {
          method: 'POST',
          body: JSON.stringify(payload)
        }
      );

      if (!response || !response.ok) {
        throw new Error("Error al editar la ONG");
      }

      toast({
        title: "ONG actualizada",
        description: "Los cambios se han guardado correctamente",
        status: "success",
        duration: 5000,
        isClosable: true,
      });

      // Esperar un momento para que el usuario vea el mensaje de éxito
      setTimeout(() => {
        navigate("/mySociety");
      }, 1000);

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
          >
            <Icon as={FaEdit} />
            Editar ONG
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

        {/* Formulario */}
        <Box
          p={6}
          borderWidth="1px"
          borderRadius="xl"
          bg="white"
          _dark={{ bg: "gray.800", borderColor: "gray.600" }}
          boxShadow="md"
        >
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={5}>
              <FormControl isInvalid={errors.name}>
                <FormLabel fontWeight="medium" color="gray.700">Nombre</FormLabel>
                <Input
                  type="text"
                  placeholder="Nombre de la ONG"
                  size="lg"
                  {...register("name", {
                    required: "El nombre es requerido",
                    minLength: {
                      value: 2,
                      message: "El nombre debe tener al menos 2 caracteres"
                    }
                  })}
                />
                {errors.name && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.name.message}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.description}>
                <FormLabel fontWeight="medium" color="gray.700">Descripción</FormLabel>
                <Textarea
                  placeholder="Descripción de la ONG"
                  rows={4}
                  size="lg"
                  resize="vertical"
                  {...register("description", {
                    required: "La descripción es requerida",
                    minLength: {
                      value: 10,
                      message: "La descripción debe tener al menos 10 caracteres"
                    }
                  })}
                />
                {errors.description && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.description.message}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.location}>
                <FormLabel fontWeight="medium" color="gray.700">Ubicación</FormLabel>
                <Input
                  type="text"
                  placeholder="Ubicación de la ONG"
                  size="lg"
                  {...register("location", {
                    required: "La ubicación es requerida",
                    minLength: {
                      value: 2,
                      message: "La ubicación debe tener al menos 2 caracteres"
                    }
                  })}
                />
                {errors.location && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.location.message}
                  </Text>
                )}
              </FormControl>

              <FormControl>
                <FormLabel fontWeight="medium" color="gray.700">Email</FormLabel>
                <Input
                  type="email"
                  value={society?.email || ""}
                  isReadOnly
                  bg="gray.50"
                  size="lg"
                  _readOnly={{
                    bg: "gray.50",
                    cursor: "not-allowed"
                  }}
                />
                <Text fontSize="sm" color="gray.500" mt={1}>
                  El email no se puede modificar
                </Text>
              </FormControl>

              <Stack spacing={4} pt={2}>
                <Button
                  type="submit"
                  colorScheme="blue"
                  width="full"
                  size="lg"
                  isLoading={loading}
                  loadingText="Guardando..."
                  disabled={loading}
                  _hover={{
                    transform: "translateY(-1px)",
                    boxShadow: "lg"
                  }}
                >
                  Guardar Cambios
                </Button>

                <Button
                  variant="outline"
                  width="full"
                  size="lg"
                  onClick={() => navigate("/mySociety")}
                  disabled={loading}
                  _hover={{
                    bg: "gray.50"
                  }}
                >
                  Volver a Mi ONG
                </Button>
              </Stack>
            </Stack>
          </form>
        </Box>
      </VStack>
    </Container>
  );
};

export default EditSociety; 