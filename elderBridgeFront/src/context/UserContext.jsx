import { useEffect, useState, useContext } from "react";
import { createContext } from "react";
import authService from "../services/authService";

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
    const [usuario, setUsuario] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
  
    useEffect(() => {
      const checkAuth = () => {
        const user = authService.getUser();
        const authenticated = authService.isAuthenticated();
        
        if (user && authenticated) {
          setUsuario(user);
          setIsAuthenticated(true);
        } else {
          setUsuario(null);
          setIsAuthenticated(false);
          // Limpiar localStorage si no hay usuario válido
          if (user) {
            localStorage.removeItem('user');
          }
        }
      };

      checkAuth();
    }, []);

    const login = async (email, password) => {
      try {
        const userData = await authService.login(email, password);
        setUsuario(userData);
        setIsAuthenticated(true);
        return userData;
      } catch (error) {
        throw error;
      }
    };

    const logout = () => {
      authService.logout();
      setUsuario(null);
      setIsAuthenticated(false);
    };

    const checkAuthStatus = () => {
      const authenticated = authService.isAuthenticated();
      setIsAuthenticated(authenticated);
      if (!authenticated) {
        setUsuario(null);
      }
      return authenticated;
    };

    // Función para actualizar el usuario de forma segura
    const updateUsuario = (nuevoUsuario) => {
      // Asegurar que el token se mantenga
      const usuarioActualizado = {
        ...nuevoUsuario,
        token: usuario?.token || nuevoUsuario.token,
        jwt: usuario?.jwt || usuario?.token || nuevoUsuario.jwt || nuevoUsuario.token
      };
      
      setUsuario(usuarioActualizado);
      localStorage.setItem('user', JSON.stringify(usuarioActualizado));
      
      console.log("Usuario actualizado en contexto:", usuarioActualizado);
      return usuarioActualizado;
    };
  
    return (
      <UserContext.Provider value={{ 
        usuario, 
        setUsuario, 
        updateUsuario,
        isAuthenticated, 
        login, 
        logout, 
        checkAuthStatus 
      }}>
        {children}
      </UserContext.Provider>
    );
  };

// Hook personalizado para usar el contexto
export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser debe ser usado dentro de un UserProvider');
  }
  return context;
};