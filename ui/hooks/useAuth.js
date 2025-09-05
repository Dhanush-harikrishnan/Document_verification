import { useState, useEffect } from 'react';
import enhancedAuthService from '../service/enhanced-auth-service.js';

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [identity, setIdentity] = useState(null);
  const [principal, setPrincipal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function initAuth() {
      try {
        setIsLoading(true);
        const authenticated = await enhancedAuthService.init();
        setIsAuthenticated(authenticated);
        
        if (authenticated) {
          setIdentity(enhancedAuthService.getIdentity());
          setPrincipal(enhancedAuthService.getPrincipal());
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async () => {
    try {
      setIsLoading(true);
      const success = await enhancedAuthService.login();
      if (success) {
        setIsAuthenticated(true);
        setIdentity(enhancedAuthService.getIdentity());
        setPrincipal(enhancedAuthService.getPrincipal());
      }
      return success;
    } catch (error) {
      console.error('Login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      await enhancedAuthService.logout();
      setIsAuthenticated(false);
      setIdentity(null);
      setPrincipal(null);
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isAuthenticated,
    identity,
    principal,
    isLoading,
    login,
    logout,
    principalText: principal ? principal.toString() : null
  };
}
