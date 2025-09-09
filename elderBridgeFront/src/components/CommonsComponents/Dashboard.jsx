import { useEffect, useState } from 'react';
import {
  Heading,
  Text,
  VStack,
  Button,
  Container,
  useBreakpointValue,
  Icon,
  Center,
  Flex,
  SimpleGrid,
  Card,
  CardBody,
  CardHeader,
  useColorModeValue,
  Box
} from "@chakra-ui/react";
import { useNavigate } from 'react-router-dom';
import { 
  FaCalendarAlt, 
  FaBuilding, 
  FaUsers, 
  FaUser, 
  FaSignOutAlt,
  FaEye,
  FaIdCard,
  FaCog
} from 'react-icons/fa';

const Dashboard = () => {
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  const containerPadding = useBreakpointValue({ base: 4, md: 6, lg: 8 });
  const headingSize = useBreakpointValue({ base: "lg", md: "xl", lg: "2xl" });

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.600");

  useEffect(() => {
    const fetchUserData = () => {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (user) {
          setUserData(user);
        } else {
          // Si no hay usuario, redirigir al login
          navigate("/login");
        }
      } catch (error) {
        console.error("Error al obtener datos del usuario:", error);
        navigate("/login");
      }
    };

    fetchUserData();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  const menuItems = [
    {
      title: "Mis Eventos Creados",
      description: "Ver y gestionar los eventos creados por ti",
      icon: FaCalendarAlt,
      color: "blue",
      onClick: () => navigate("/createdEvent"),
      action: "Ver eventos"
    },
    {
      title: "ONGs Disponibles",
      description: "Explora y suscríbete a nuevas organizaciones",
      icon: FaBuilding,
      color: "green",
      onClick: () => navigate("/showAvailablesSociety"),
      action: "Explorar ONGs"
    },
    {
      title: "ONGs Suscritas",
      description: "Gestiona las organizaciones a las que perteneces",
      icon: FaUsers,
      color: "purple",
      onClick: () => navigate("/subSociety"),
      action: "Ver suscripciones"
    },
    {
      title: "Mi ONG",
      description: "Gestiona tu propia organización y sus eventos",
      icon: FaCog,
      color: "orange",
      onClick: () => navigate("/mySociety"),
      action: "Gestionar ONG"
    },
    {
      title: "Eventos Suscritos",
      description: "Ver los eventos a los que te has suscrito",
      icon: FaCalendarAlt,
      color: "cyan",
      onClick: () => navigate("/subEvent"),
      action: "Ver suscripciones"
    },
    {
      title: "Ver Perfil",
      description: "Revisa y edita tu información personal",
      icon: FaIdCard,
      color: "teal",
      onClick: () => navigate("/userProfile"),
      action: "Ver perfil"
    }
  ];

  if (!userData) {
    return (
      <Container maxW="7xl" p={containerPadding}>
        <Center minH="80vh">
          <Text>Cargando...</Text>
        </Center>
      </Container>
    );
  }

  return (
    <Box minH="100vh" bg={bgColor} py={8}>
      <Container maxW="7xl" px={containerPadding}>
        <VStack spacing={8} align="stretch">
          {/* Header con información del usuario */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader pb={6}>
              <Flex 
                direction={{ base: "column", sm: "row" }}
                justify="space-between" 
                align={{ base: "center", sm: "center" }}
                gap={6}
                wrap="wrap"
              >
                <VStack align={{ base: "center", sm: "flex-start" }} spacing={3} flex="1" minW="200px">
                  <Heading 
                    as="h1" 
                    size={headingSize}
                    color="blue.600"
                    _dark={{ color: "blue.400" }}
                    fontWeight="bold"
                    textAlign={{ base: "center", sm: "left" }}
                    display="flex"
                    alignItems="center"
                    gap={3}
                    flexWrap="wrap"
                    justifyContent={{ base: "center", sm: "flex-start" }}
                  >
                    <Icon as={FaUser} />
                    ¡Bienvenido, {userData.name || "Usuario"}!
                  </Heading>
                  <Text 
                    color="gray.600" 
                    _dark={{ color: "gray.400" }}
                    fontSize="md"
                    textAlign={{ base: "center", sm: "left" }}
                    maxW="400px"
                  >
                    Gestiona tus eventos y organizaciones desde aquí
                  </Text>
                </VStack>
                
                <Button
                  colorScheme="red"
                  variant="outline"
                  size="lg"
                  leftIcon={<Icon as={FaSignOutAlt} />}
                  onClick={handleLogout}
                  _hover={{ 
                    bg: "red.50",
                    transform: "translateY(-2px)",
                    boxShadow: "md"
                  }}
                  _dark={{ 
                    borderColor: "red.400",
                    color: "red.400",
                    _hover: { 
                      bg: "red.900",
                      transform: "translateY(-2px)",
                      boxShadow: "md"
                    }
                  }}
                  minW="160px"
                  fontWeight="semibold"
                  borderRadius="lg"
                >
                  Cerrar Sesión
                </Button>
              </Flex>
            </CardHeader>
          </Card>

          {/* Menú principal */}
          <Card bg={cardBg} borderColor={borderColor} shadow="lg">
            <CardHeader pb={4}>
              <Heading 
                as="h2" 
                size="lg"
                color="gray.700"
                _dark={{ color: "gray.300" }}
                textAlign="center"
                display="flex"
                alignItems="center"
                justifyContent="center"
                gap={2}
              >
                <Icon as={FaEye} />
                Acciones Disponibles
              </Heading>
            </CardHeader>
            <CardBody pt={0} px={6} pb={6}>
              <SimpleGrid 
                columns={{ base: 1, sm: 1, md: 2, lg: 3, xl: 5 }} 
                spacing={8}
                minChildWidth="280px"
              >
                {menuItems.map((item, index) => (
                  <Card 
                    key={index}
                    cursor="pointer"
                    onClick={item.onClick}
                    bg={cardBg}
                    borderColor={borderColor}
                    transition="all 0.3s ease"
                    _hover={{ 
                      transform: 'translateY(-8px)', 
                      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
                      borderColor: `${item.color}.300`
                    }}
                    h="fit-content"
                    minH="280px"
                    shadow="md"
                    borderRadius="xl"
                    overflow="hidden"
                  >
                    <CardBody p={8} h="full" display="flex" flexDirection="column">
                      <VStack align="stretch" spacing={6} h="full">
                        {/* Icono y título */}
                        <Flex justify="center" align="center" mb={2}>
                          <Icon 
                            as={item.icon} 
                            boxSize={16} 
                            color={`${item.color}.500`}
                          />
                        </Flex>
                        
                        <VStack align="stretch" spacing={4} textAlign="center" flex="1">
                          <Heading 
                            as="h3" 
                            size="lg"
                            color={`${item.color}.600`}
                            _dark={{ color: `${item.color}.400` }}
                            fontWeight="bold"
                            noOfLines={2}
                            lineHeight="1.3"
                          >
                            {item.title}
                          </Heading>
                          
                          <Text 
                            fontSize="md"
                            color="gray.600"
                            _dark={{ color: "gray.400" }}
                            lineHeight="1.6"
                            noOfLines={4}
                            flex="1"
                            minH="80px"
                          >
                            {item.description}
                          </Text>
                        </VStack>

                        {/* Botón de acción */}
                        <Button
                          colorScheme={item.color}
                          size="lg"
                          leftIcon={<Icon as={item.icon} />}
                          _hover={{ 
                            transform: "translateY(-2px)", 
                            boxShadow: "lg"
                          }}
                          _active={{ transform: "translateY(0)" }}
                          transition="all 0.2s"
                          fontWeight="semibold"
                          borderRadius="lg"
                          mt="auto"
                          minH="48px"
                          minW="200px"
                        >
                          {item.action}
                        </Button>
                      </VStack>
                    </CardBody>
                  </Card>
                ))}
              </SimpleGrid>
            </CardBody>
          </Card>
        </VStack>
      </Container>
    </Box>
  );
};

export default Dashboard;
