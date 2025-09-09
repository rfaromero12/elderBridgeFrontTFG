import  { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Stack,
  Heading,
  Text,
  Link,
  Container,
  useBreakpointValue,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { useUser } from "../../context/UserContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const containerMaxW = useBreakpointValue({ base: "sm", md: "md", lg: "lg" });
  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "md", md: "lg", lg: "xl" });
  const inputSize = useBreakpointValue({ base: "md", md: "lg" });
  const buttonSize = useBreakpointValue({ base: "md", md: "lg" });
  const spacing = useBreakpointValue({ base: 3, md: 4, lg: 6 });

  const clearError = () => {
    if (error) setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    
    // Validar longitud mínima de contraseña
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres");
      setIsLoading(false);
      return;
    }
    
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (error) {
      // Mostrar el error específico de la API
      const errorMessage = error.message || 'Error desconocido en el inicio de sesión';
      setError(errorMessage);
      
      // Log detallado para depuración
      console.error("Error en el inicio de sesión:", {
        message: error.message,
        stack: error.stack,
        email: email,
        timestamp: new Date().toISOString()
      });
    } finally {
      setIsLoading(false);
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
        maxW="400px"
        borderWidth="1px"
        borderRadius="xl"
        overflow="hidden"
        p={containerPadding}
        boxShadow="xl"
        bg="white"
        _dark={{ bg: "gray.800" }}
      >
        <Stack spacing={spacing}>
          <Heading 
            as="h1" 
            size={headingSize} 
            textAlign="center"
            color="blue.600"
            _dark={{ color: "blue.400" }}
            fontWeight="bold"
          >
            Iniciar Sesión
          </Heading>

          {error && (
            <Box
              bg="red.50"
              border="1px"
              borderColor="red.200"
              borderRadius="md"
              p={3}
              mb={4}
              _dark={{ bg: "red.900", borderColor: "red.700" }}
            >
              <Text 
                color="red.600" 
                textAlign="center" 
                fontSize="sm" 
                fontWeight="medium"
                _dark={{ color: "red.300" }}
              >
                ⚠️ {error}
              </Text>
            </Box>
          )}

          <form onSubmit={handleSubmit}>
            <FormControl id="email" isRequired isInvalid={error && !email}>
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
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearError();
                }}
                placeholder="Ingrese su email"
                disabled={isLoading}
                size={inputSize}
                borderColor={error && !email ? "red.300" : "gray.200"}
                _focus={{ 
                  borderColor: error && !email ? "red.500" : "blue.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                }}
                _hover={{ borderColor: "gray.300" }}
                _dark={{ 
                  borderColor: error && !email ? "red.500" : "gray.600",
                  _focus: { borderColor: "blue.400" }
                }}
              />
            </FormControl>

            <FormControl id="password"  isRequired mt={4} isInvalid={error && (!password || password.length < 6)}>
              <FormLabel 
                fontSize="sm" 
                fontWeight="medium"
                color="gray.700"
                _dark={{ color: "gray.300" }}
              >
                Contraseña
              </FormLabel>
              <Input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearError();
                }}
                placeholder="Ingrese su contraseña"
                disabled={isLoading}
                size={inputSize}
                borderColor={error && !password ? "red.300" : "gray.200"}
                _focus={{ 
                  borderColor: error && !password ? "red.500" : "blue.500",
                  boxShadow: "0 0 0 1px var(--chakra-colors-blue-500)"
                }}
                _hover={{ borderColor: "gray.300" }}
                _dark={{ 
                  borderColor: error && !password ? "red.500" : "gray.600",
                  _focus: { borderColor: "blue.400" }
                }}
              />
            </FormControl>

            <Button 
              colorScheme="blue" 
              type="submit" 
              width="full" 
              mt={6}
              size={buttonSize}
              isLoading={isLoading}
              loadingText="Iniciando sesión..."
              fontWeight="semibold"
              _hover={{ transform: "translateY(-1px)", boxShadow: "lg" }}
              _active={{ transform: "translateY(0)" }}
              transition="all 0.2s"
            >
              Iniciar Sesión
            </Button>
          </form>

          <Stack spacing={3} mt={6}>
            <Text 
              textAlign="center" 
              fontSize="sm"
              color="gray.600"
              _dark={{ color: "gray.400" }}
            >
              ¿No tienes una cuenta?{" "}
              <Link 
                color="blue.500" 
                href="/register"
                fontWeight="medium"
                _hover={{ textDecoration: "underline" }}
                _dark={{ color: "blue.400" }}
              >
                Regístrate
              </Link>
            </Text>
            <Text 
              textAlign="center" 
              fontSize="sm"
              color="gray.600"
              _dark={{ color: "gray.400" }}
            >
              No recuerdo mi contraseña{" "}
              <Link 
                color="blue.500" 
                href="/recoverPassword"
                fontWeight="medium"
                _hover={{ textDecoration: "underline" }}
                _dark={{ color: "blue.400" }}
              >
                Recuperar contraseña
              </Link>
            </Text>
          </Stack>
        </Stack>
      </Box>
    </Container>
  );
}

export default Login;