import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Box, Spinner, Text } from "@chakra-ui/react";
import { useUser } from "../../context/UserContext";

function LogOut() {
  const navigate = useNavigate();
  const { logout } = useUser();
  const [isLoggingOut, setIsLoggingOut] = useState(true);

  useEffect(() => {
    const performLogout = () => {
      try {
        // Usar el método logout del contexto
        logout();
        
        // Pequeño delay para mostrar el spinner
        setTimeout(() => {
          setIsLoggingOut(false);
          navigate("/login");
        }, 1000);
      } catch (error) {
        console.error("Error al cerrar sesión:", error);
        navigate("/login");
      }
    };

    performLogout();
  }, [navigate, logout]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      height="100vh"
    >
      {isLoggingOut && (
        <>
          <Spinner size="xl" color="blue.500" />
          <Text mt={4}>Cerrando sesión...</Text>
        </>
      )}
    </Box>
  );
}

export default LogOut;