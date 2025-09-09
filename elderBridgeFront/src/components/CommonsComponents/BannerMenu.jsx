import { Box,Flex,Heading, Button } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";

const BannerMenu = () => {

  const navigate = useNavigate();

  const handleClick =(path)=>{
   return () => navigate(path);
  }
  return (
    <Box bg="blue.500" w="100%" p={4} color="white">
    <Flex justifyContent="space-between" alignItems="center">
      <Heading as="h1" size="md">
        ElderBridge
      </Heading>
      <Flex>
        <Button variant="link" colorScheme="white" mr={4} onClick={handleClick("/dashboard")}>
          Inicio
        </Button>
        <Button variant="link" colorScheme="white" mr={4} onClick={handleClick("/userProfile")}>
          Perfil
        </Button>
        <Button variant="link" colorScheme="white" mr={4} onClick={handleClick("/createdEvent")}>
          Eventos
        </Button>
        <Button variant="link" colorScheme="white" mr={4} onClick={handleClick("/showAvailablesSociety")}>
            ONGs
        </Button>
        <Button variant="link" colorScheme="white" onClick={handleClick("/logOut")}>
          Cerrar Sesión
        </Button>
      </Flex>
    </Flex>
  </Box>
  )
}

export default BannerMenu