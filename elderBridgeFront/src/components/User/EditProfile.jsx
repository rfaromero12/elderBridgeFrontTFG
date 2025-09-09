import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Heading,
  Text,
  Flex,
  useToast,
} from "@chakra-ui/react";
import { useUser } from "../../context/UserContext";
import { useAuthenticatedFetch } from "../../hooks/useAuthenticatedFetch";
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";

const EditProfile = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { usuario, updateUsuario } = useUser();
  const { authenticatedFetch, loading, error } = useAuthenticatedFetch();
  const { register, handleSubmit, formState: { errors }, watch } = useForm({
    defaultValues: {
      nombre: usuario?.name || "",
      apellidos: usuario?.surname || "",
      email: usuario?.email || "",
      passwordActual: "",
      passwordNueva: "",
      passwordConfirmacion: ""
    }
  });

  // Observar el valor de passwordNueva para la validación de confirmación
  const passwordNueva = watch("passwordNueva");
  const passwordActual = watch("passwordActual");

  useEffect(() => {
    // Verificar si hay usuario autenticado
    if (!usuario) {
      toast({
        title: "Acceso denegado",
        description: "Debes iniciar sesión para acceder a esta página",
        status: "warning",
        duration: 3000,
        isClosable: true,
      });
      navigate("/login");
    }
  }, [usuario, navigate, toast]);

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

  const enviar = async (data) => {
    try {
      // Construir payload solo con los campos necesarios
      const payload = {
        id: usuario.userId,
        name: data.nombre,
        surname: data.apellidos,
        email: data.email,
        passwordActual: data.passwordActual

      };

      // Solo agregar campos de contraseña si se llenaron
      if (data.passwordNueva) {
        payload.passwordNueva = data.passwordNueva;
      }

      const response = await authenticatedFetch(
        buildApiUrl(API_CONFIG.USER.UPDATE_PROFILE),
        {
          method: 'POST',
          body: JSON.stringify(payload)
        }
      );

      if (response && response.ok) {
        const usuarioModificado = await response.json();
        
        // Usar la función updateUsuario que mantiene el token automáticamente
        updateUsuario(usuarioModificado);
        
        toast({
          title: "Perfil actualizado",
          description: "Tus datos han sido modificados correctamente",
          status: "success",
          duration: 3000,
          isClosable: true,
        });
        
        // Pequeño delay para asegurar que el contexto se actualice
        setTimeout(() => {
          navigate("/userProfile");
        }, 100);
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

  // Si no hay usuario, no renderizar el formulario
  if (!usuario) {
    return null;
  }

  return (
    <Flex
      minHeight="100vh"
      alignItems="center"
      justifyContent="center"
      py={8}
      px={4}
    >
      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        p="8"
        boxShadow="xl"
        width="100%"
        maxWidth="500px"
        bg="white"
      >
        <Stack spacing={6}>
          <Heading as="h1" size="lg" textAlign="center" color="gray.800">
            Modificar Perfil
          </Heading>

          <form onSubmit={handleSubmit(enviar)}>
            <Stack spacing={5}>
              <FormControl isInvalid={errors.nombre}>
                <FormLabel fontWeight="medium" color="gray.700">Nombre</FormLabel>
                <Input
                  type="text"
                  placeholder="Modifica tu nombre"
                  size="lg"
                  {...register("nombre", {
                    required: "El nombre es requerido",
                    minLength: {
                      value: 2,
                      message: "El nombre debe tener al menos 2 caracteres"
                    }
                  })}
                />
                {errors.nombre && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.nombre.message}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.apellidos}>
                <FormLabel fontWeight="medium" color="gray.700">Apellidos</FormLabel>
                <Input
                  type="text"
                  placeholder="Modifica tus apellidos"
                  size="lg"
                  {...register("apellidos", {
                    required: "Los apellidos son requeridos",
                    minLength: {
                      value: 2,
                      message: "Los apellidos deben tener al menos 2 caracteres"
                    }
                  })}
                />
                {errors.apellidos && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.apellidos.message}
                  </Text>
                )}
              </FormControl>

              <FormControl>
                <FormLabel fontWeight="medium" color="gray.700">Email</FormLabel>
                <Input
                  type="email"
                  value={usuario?.email || ""}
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

              <FormControl isInvalid={errors.passwordActual}>
                <FormLabel fontWeight="medium" color="gray.700">
                  Contraseña Actual <Text as="span" color="gray.500" fontSize="sm"></Text>
                </FormLabel>
                <Input
                  type="password"
                  placeholder="Ingresa tu contraseña actual para poder editar tus datos"
                  size="lg"
                  {...register("passwordActual", {
                    required: "La contraseña actual es requerida"
                  })}
                />
                {errors.passwordActual && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.passwordActual.message}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.passwordNueva}>
                <FormLabel fontWeight="medium" color="gray.700">
                  Nueva Contraseña <Text as="span" color="gray.500" fontSize="sm">(opcional)</Text>
                </FormLabel>
                <Input
                  type="password"
                  placeholder="Ingresa tu nueva contraseña"
                  size="lg"
                  {...register("passwordNueva", {
                    validate: (value) => {
                      // Si se llena passwordNueva, passwordActual debe estar lleno
                      if (value && !passwordActual) {
                        return "Debes ingresar tu contraseña actual para cambiar la contraseña";
                      }
                      // Si se llena passwordNueva, debe tener al menos 6 caracteres
                      if (value && value.length < 6) {
                        return "La contraseña debe tener al menos 6 caracteres";
                      }
                      return true;
                    }
                  })}
                />
                {errors.passwordNueva && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.passwordNueva.message}
                  </Text>
                )}
              </FormControl>

              <FormControl isInvalid={errors.passwordConfirmacion}>
                <FormLabel fontWeight="medium" color="gray.700">
                  Confirmar Nueva Contraseña <Text as="span" color="gray.500" fontSize="sm">(opcional)</Text>
                </FormLabel>
                <Input
                  type="password"
                  placeholder="Confirma tu nueva contraseña"
                  size="lg"
                  {...register("passwordConfirmacion", {
                    validate: (value) => {
                      // Solo validar si se está cambiando la contraseña
                      if (passwordNueva && !value) {
                        return "Debes confirmar tu nueva contraseña";
                      }
                      if (passwordNueva && value !== passwordNueva) {
                        return "Las contraseñas no coinciden";
                      }
                      return true;
                    }
                  })}
                />
                {errors.passwordConfirmacion && (
                  <Text color="red.500" fontSize="sm" mt={1}>
                    {errors.passwordConfirmacion.message}
                  </Text>
                )}
              </FormControl>

              <Stack spacing={4} pt={2}>
                <Button
                  colorScheme="blue"
                  type="submit"
                  width="full"
                  size="lg"
                  isLoading={loading}
                  loadingText="Guardando cambios..."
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
                  onClick={() => navigate("/userProfile")}
                  disabled={loading}
                  _hover={{
                    bg: "gray.50"
                  }}
                >
                  Volver al Perfil
                </Button>
              </Stack>
            </Stack>
          </form>
        </Stack>
      </Box>
    </Flex>
  );
};

export default EditProfile;