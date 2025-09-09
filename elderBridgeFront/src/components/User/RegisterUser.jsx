import { useState } from "react";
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
  Link,
  useToast,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { buildApiUrl, API_CONFIG } from "../../config/apiEndpoints";


function RegisterUser() {
  const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    password: "",
    confirmPassword: ""
});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const fetchRegister = async () => {
    try {
      const response = await fetch(buildApiUrl(API_CONFIG.AUTH.REGISTER), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      
      if (response.ok) {
        return data;
      } else {
        throw new Error(data.errorMessage || "Error en el registro");
      }
    } catch (err) {
      throw new Error(err.message || "Error al conectar con el servidor");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if(formData.password !== formData.confirmPassword){
      toast({
        title: "Error",
        description: "Las contraseñas no coinciden",
        status: "error",
        duration: 3000, 
        isClosable: true,
      });
      return;
    }
    // Validación básica de campos
    if (!formData.name || !formData.surname || !formData.email || !formData.password || !formData.confirmPassword) {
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
      const userData = await fetchRegister();
      localStorage.setItem("user", JSON.stringify(userData));
      
      toast({
        title: "Registro exitoso",
        description: "Tu cuenta ha sido creada correctamente",
        status: "success",
        duration: 3000,
        isClosable: true,
      });
      
      navigate("/userProfile");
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
    <Flex
      height="80vh"
      alignItems="center"
      justifyContent="center"
    >
      <Box
        borderWidth="1px"
        borderRadius="lg"
        overflow="hidden"
        p="6"
        m="20px auto"
        boxShadow="md"
        width="100%"
        maxWidth="500px"
      >
        <Stack spacing={4}>
          <Heading as="h1" size="lg" textAlign="center">
            Registro de Usuario
          </Heading>

          <form onSubmit={handleSubmit}>
            <Stack spacing={4}>
              <FormControl id="name" isRequired>
                <FormLabel>Nombre</FormLabel>
                <Input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ingrese su nombre"
                />
              </FormControl>

              <FormControl id="surname" isRequired>
                <FormLabel>Apellidos</FormLabel>
                <Input
                  type="text"
                  name="surname"
                  value={formData.surname}
                  onChange={handleChange}
                  placeholder="Ingrese sus apellidos"
                />
              </FormControl>

              <FormControl id="email" isRequired>
                <FormLabel>Email</FormLabel>
                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Ingrese su email"
                />
              </FormControl>

              <FormControl id="password" isRequired>
                <FormLabel>Contraseña</FormLabel>
                <Input
                  type="password"
                  name="password"
                  value={formData.password}
                  minLength={6}
                  onChange={handleChange}
                  placeholder="Ingrese su contraseña"
                />
              </FormControl>

              <FormControl id="confirmPassword" isRequired>
                <FormLabel>Confirmar contraseña</FormLabel>
                <Input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  minLength={6}
                  onChange={handleChange}
                  placeholder="Ingrese su contraseña"
                />
              </FormControl>

              <Button
                colorScheme="blue"
                type="submit"
                width="full"
                mt={6}
              >
                Registrarse
              </Button>
            </Stack>
          </form>

          <Text textAlign="center" mt={6}>
            ¿Ya tienes una cuenta?{" "}
            <Link color="blue.500" href="/login">
              Inicia sesión
            </Link>
          </Text>
        </Stack>
      </Box>
    </Flex>
  );
}

export default RegisterUser;
