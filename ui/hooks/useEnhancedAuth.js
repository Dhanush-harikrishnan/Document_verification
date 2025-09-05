import { useState, useEffect } from 'react';
import enhancedAuthService from '../service/enhanced-auth-service.js';

export function useEnhancedAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [identity, setIdentity] = useState(null);
  const [principal, setPrincipal] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [securityStatus, setSecurityStatus] = useState({});
  const [availableLoginMethods, setAvailableLoginMethods] = useState({});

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
        
        // Load security status and available methods
        updateSecurityInfo();
      } catch (error) {
        console.error('Error initializing enhanced auth:', error);
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const updateSecurityInfo = () => {
    const status = enhancedAuthService.getSecurityStatus();
    const methods = enhancedAuthService.getAvailableLoginMethods();
    setSecurityStatus(status);
    setAvailableLoginMethods(methods);
  };

  const login = async (options = {}) => {
    try {
      setIsLoading(true);
      const success = await enhancedAuthService.login(options);
      if (success) {
        setIsAuthenticated(true);
        setIdentity(enhancedAuthService.getIdentity());
        setPrincipal(enhancedAuthService.getPrincipal());
        updateSecurityInfo();
      }
      return success;
    } catch (error) {
      console.error('Enhanced login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const quickLogin = async () => {
    try {
      setIsLoading(true);
      const success = await enhancedAuthService.quickLogin();
      if (success) {
        setIsAuthenticated(true);
        setIdentity(enhancedAuthService.getIdentity());
        setPrincipal(enhancedAuthService.getPrincipal());
        updateSecurityInfo();
      }
      return success;
    } catch (error) {
      console.error('Quick login error:', error);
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
      updateSecurityInfo();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const setupPasskey = async (deviceName) => {
    try {
      const success = await enhancedAuthService.setupPasskey(deviceName);
      if (success) {
        updateSecurityInfo();
      }
      return success;
    } catch (error) {
      console.error('Passkey setup error:', error);
      return false;
    }
  };

  const createRecoveryPhrase = async () => {
    try {
      const phrase = await enhancedAuthService.createRecoveryPhrase();
      if (phrase) {
        updateSecurityInfo();
      }
      return phrase;
    } catch (error) {
      console.error('Recovery phrase creation error:', error);
      return null;
    }
  };

  const loginWithRecovery = async (phrase) => {
    try {
      setIsLoading(true);
      const success = await enhancedAuthService.login({
        loginMethod: 'recovery',
        recoveryPhrase: phrase
      });
      if (success) {
        setIsAuthenticated(true);
        setIdentity(enhancedAuthService.getIdentity());
        setPrincipal(enhancedAuthService.getPrincipal());
        updateSecurityInfo();
      }
      return success;
    } catch (error) {
      console.error('Recovery login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPasskey = async (deviceName) => {
    try {
      setIsLoading(true);
      const success = await enhancedAuthService.login({
        loginMethod: 'passkey',
        deviceName
      });
      if (success) {
        setIsAuthenticated(true);
        setIdentity(enhancedAuthService.getIdentity());
        setPrincipal(enhancedAuthService.getPrincipal());
        updateSecurityInfo();
      }
      return success;
    } catch (error) {
      console.error('Passkey login error:', error);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const clearAllAuthData = () => {
    enhancedAuthService.clearAllAuthData();
    updateSecurityInfo();
  };

  // Backwards compatibility methods
  const getIdentity = () => identity;
  const getPrincipal = () => principal;
  const isLoggedIn = () => isAuthenticated;
  const getPrincipalText = () => principal ? principal.toString() : null;

  return {
    // Basic auth state
    isAuthenticated,
    identity,
    principal,
    isLoading,
    
    // Enhanced security info
    securityStatus,
    availableLoginMethods,
    
    // Basic auth methods
    login,
    logout,
    
    // Enhanced auth methods
    quickLogin,
    setupPasskey,
    createRecoveryPhrase,
    loginWithRecovery,
    loginWithPasskey,
    clearAllAuthData,
    updateSecurityInfo,
    
    // Backwards compatibility
    getIdentity,
    getPrincipal,
    isLoggedIn,
    getPrincipalText
  };
}

// For backwards compatibility, also export the old hook that uses enhanced service
export function useAuth() {
  return useEnhancedAuth();
}
