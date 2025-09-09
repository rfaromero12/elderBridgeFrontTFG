import { useState } from "react";
import {
  Box,
  Button,
  FormControl,
  FormLabel,
  Input,
  Heading,
  Text,
  Flex,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import { buildApiUrl, API_CONFIG } from '../../config/apiEndpoints';

function RecoverPassword() {
  const navigate = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(1); // 1: Solicitar código, 2: Formulario de cambio
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleRequestCode = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(buildApiUrl(API_CONFIG.AUTH.RECOVER_PASSWORD), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email })
      });
      
      if (response.ok) {
        toast({
          title: "Código enviado",
          description: "Se ha enviado un código de recuperación a tu correo electrónico",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        setStep(2);
      } else {
        const data = await response.json();
        throw new Error(data.errorMessage || data.message || "Error al solicitar el código de recuperación");
      }
    } catch (error) {
      setError(error.message);
      toast({
        title: "Error",
        description: error.message,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError("");

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      const response = await fetch(buildApiUrl(API_CONFIG.AUTH.CHANGE_PASSWORD), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email,
          codeNumber: code,
          password: newPassword,
          confirmPassword: confirmPassword
        })
      });

      let data = {};
      
      // Solo intentar parsear JSON si hay contenido en la respuesta
      const responseText = await response.text();
      if (responseText.trim()) {
        try {
          data = JSON.parse(responseText);
        } catch (parseError) {
          console.warn('Error parsing JSON response:', parseError);
        }
      }

      if (response.ok) {
        toast({
          title: "Contraseña actualizada",
          description: "Tu contraseña ha sido actualizada correctamente",
          status: "success",
          duration: 5000,
          isClosable: true,
        });
        navigate("/login");
      } else {
        throw new Error(data.errorMessage || data.message || "Error al cambiar la contraseña");
      }
    } catch (error) {
      setError(error.message);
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
        <VStack spacing={4}>
          <Heading as="h1" size="lg" textAlign="center">
            {step === 1 ? "Recuperar Contraseña" : "Cambiar Contraseña"}
          </Heading>

          {error && (
            <Text color="red.500" textAlign="center">
              {error}
            </Text>
          )}

          {step === 1 ? (
            <form onSubmit={handleRequestCode} style={{ width: '100%' }}>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ingrese su email"
                  />
                </FormControl>

                <Button colorScheme="blue" type="submit" width="full">
                  Solicitar código
                </Button>

                <Button
                  variant="ghost"
                  width="full"
                  onClick={() => navigate("/login")}
                >
                  Volver al inicio de sesión
                </Button>
              </VStack>
            </form>
          ) : (
            <form onSubmit={handleChangePassword} style={{ width: '100%' }}>
              <VStack spacing={4}>
                <FormControl isRequired>
                  <FormLabel>Email</FormLabel>
                  <Input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Ingrese su email"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Código de recuperación</FormLabel>
                  <Input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Ingrese el código recibido"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Nueva contraseña</FormLabel>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Ingrese su nueva contraseña"
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel>Confirmar contraseña</FormLabel>
                  <Input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirme su nueva contraseña"
                  />
                </FormControl>

                <Button colorScheme="blue" type="submit" width="full">
                  Cambiar contraseña
                </Button>

                <Button
                  variant="ghost"
                  width="full"
                  onClick={() => setStep(1)}
                >
                  Volver
                </Button>
              </VStack>
            </form>
          )}
        </VStack>
      </Box>
    </Flex>
  );
}

export default RecoverPassword; 