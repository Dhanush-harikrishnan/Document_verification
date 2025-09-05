import { AuthClient } from "@dfinity/auth-client";
import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from 'bip39';

class EnhancedAuthService {
  constructor() {
    this.authClient = null;
    this.isAuthenticated = false;
    this.identity = null;
    this.principal = null;
    this.recoveryPhrase = null;
    this.passkeySupported = false;
    this.deviceInfo = null;
    
    // Storage keys
    this.RECOVERY_PHRASE_KEY = 'certchain_recovery_phrase';
    this.DEVICE_PASSKEY_KEY = 'certchain_device_passkey';
    this.AUTH_PREFERENCES_KEY = 'certchain_auth_preferences';
    
    this.checkPasskeySupport();
  }

  // Check if passkeys/WebAuthn is supported
  async checkPasskeySupport() {
    if (typeof window !== 'undefined') {
      this.passkeySupported = window.PublicKeyCredential &&
                              typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable === 'function';
      
      if (this.passkeySupported) {
        try {
          const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
          this.passkeySupported = available;
        } catch (error) {
          console.warn('Passkey availability check failed:', error);
          this.passkeySupported = false;
        }
      }
    }
  }

  async init() {
    try {
      this.authClient = await AuthClient.create({
        idleOptions: {
          disableIdle: false,
          idleTimeout: 30 * 60 * 1000, // 30 minutes
        }
      });

      this.isAuthenticated = await this.authClient.isAuthenticated();
      
      if (this.isAuthenticated) {
        this.identity = this.authClient.getIdentity();
        this.principal = this.identity.getPrincipal();
        console.log("User is already authenticated:", this.principal.toString());
        
        // Load stored preferences
        this.loadAuthPreferences();
      }
      
      return this.isAuthenticated;
    } catch (error) {
      console.error("Error initializing auth client:", error);
      return false;
    }
  }

  // Enhanced login with multiple options
  async login(options = {}) {
    const {
      loginMethod = 'default', // 'default', 'passkey', 'recovery'
      recoveryPhrase = null,
      createRecoveryPhrase = false,
      deviceName = null
    } = options;

    try {
      if (!this.authClient) {
        await this.init();
      }

      switch (loginMethod) {
        case 'passkey':
          return await this.loginWithPasskey(deviceName);
        case 'recovery':
          return await this.loginWithRecoveryPhrase(recoveryPhrase);
        default:
          return await this.standardLogin(createRecoveryPhrase);
      }
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  }

  // Standard Internet Identity login with optional recovery phrase creation
  async standardLogin(createRecoveryPhrase = false) {
    return new Promise((resolve, reject) => {
      const identityProvider = process.env.NEXT_PUBLIC_II_URL || "https://identity.ic0.app";
      
      this.authClient.login({
        identityProvider: identityProvider,
        maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1000 * 1000 * 1000), // 7 days
        windowOpenerFeatures: "toolbar=0,location=0,menubar=0,width=600,height=700,left=100,top=100",
        onSuccess: async () => {
          this.isAuthenticated = true;
          this.identity = this.authClient.getIdentity();
          this.principal = this.identity.getPrincipal();
          
          console.log("Standard login successful!");
          console.log("Principal:", this.principal.toString());
          
          // Create recovery phrase if requested
          if (createRecoveryPhrase) {
            await this.createRecoveryPhrase();
          }
          
          // Check if user wants to set up passkey
          if (this.passkeySupported) {
            setTimeout(() => {
              this.promptForPasskeySetup();
            }, 2000);
          }
          
          this.saveAuthPreferences();
          resolve(true);
        },
        onError: (error) => {
          console.error("Standard login failed:", error);
          reject(error);
        }
      });
    });
  }

  // Login with passkey (WebAuthn)
  async loginWithPasskey(deviceName = 'CertChain Device') {
    if (!this.passkeySupported) {
      throw new Error('Passkeys are not supported on this device');
    }

    try {
      // Get stored credential for this device
      const storedCredential = this.getStoredPasskey();
      
      if (!storedCredential) {
        throw new Error('No passkey found for this device. Please set up a passkey first.');
      }

      // Create authentication request
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const credentialRequestOptions = {
        challenge: challenge,
        allowCredentials: [{
          id: storedCredential.credentialId,
          type: 'public-key',
          transports: ['internal', 'hybrid']
        }],
        userVerification: 'required',
        timeout: 60000
      };

      // Get assertion from authenticator
      const assertion = await navigator.credentials.get({
        publicKey: credentialRequestOptions
      });

      if (assertion) {
        // Use the passkey authentication to login with Internet Identity
        // This is a simplified approach - in production you'd need to integrate
        // the passkey authentication with Internet Identity's delegation
        return await this.standardLogin(false);
      }

      throw new Error('Passkey authentication failed');
    } catch (error) {
      console.error('Passkey login failed:', error);
      throw error;
    }
  }

  // Login with recovery phrase
  async loginWithRecoveryPhrase(phrase) {
    if (!phrase || !validateMnemonic(phrase)) {
      throw new Error('Invalid recovery phrase');
    }

    try {
      // Validate the phrase matches stored phrase
      const storedPhrase = this.getStoredRecoveryPhrase();
      if (storedPhrase && storedPhrase !== phrase) {
        throw new Error('Recovery phrase does not match');
      }

      // Use the recovery phrase to restore identity
      // This is a simplified approach - in production you'd derive the identity from the seed
      console.log('Recovery phrase validated, proceeding with standard login...');
      
      // For now, use standard login after phrase validation
      const result = await this.standardLogin(false);
      
      if (result) {
        this.recoveryPhrase = phrase;
        this.saveRecoveryPhrase(phrase);
      }
      
      return result;
    } catch (error) {
      console.error('Recovery phrase login failed:', error);
      throw error;
    }
  }

  // Set up passkey for this device
  async setupPasskey(deviceName = 'CertChain Device') {
    if (!this.passkeySupported) {
      throw new Error('Passkeys are not supported on this device');
    }

    if (!this.isAuthenticated) {
      throw new Error('Please login first to set up passkey');
    }

    try {
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const userId = new TextEncoder().encode(this.principal.toString());

      const credentialCreationOptions = {
        challenge: challenge,
        rp: {
          name: 'CertChain',
          id: window.location.hostname
        },
        user: {
          id: userId,
          name: this.principal.toString(),
          displayName: deviceName
        },
        pubKeyCredParams: [
          { alg: -7, type: 'public-key' }, // ES256
          { alg: -257, type: 'public-key' } // RS256
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
          requireResidentKey: true
        },
        timeout: 60000
      };

      const credential = await navigator.credentials.create({
        publicKey: credentialCreationOptions
      });

      if (credential) {
        // Store the credential information
        const passkeyData = {
          credentialId: Array.from(new Uint8Array(credential.rawId)),
          deviceName: deviceName,
          createdAt: new Date().toISOString(),
          principal: this.principal.toString()
        };

        this.savePasskey(passkeyData);
        console.log('Passkey set up successfully for device:', deviceName);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Passkey setup failed:', error);
      throw error;
    }
  }

  // Create and store recovery phrase
  async createRecoveryPhrase() {
    try {
      const mnemonic = generateMnemonic(128); // 12 words
      this.recoveryPhrase = mnemonic;
      this.saveRecoveryPhrase(mnemonic);
      
      console.log('Recovery phrase created successfully');
      return mnemonic;
    } catch (error) {
      console.error('Failed to create recovery phrase:', error);
      throw error;
    }
  }

  // Storage methods
  saveRecoveryPhrase(phrase) {
    try {
      const encrypted = this.simpleEncrypt(phrase);
      localStorage.setItem(this.RECOVERY_PHRASE_KEY, encrypted);
    } catch (error) {
      console.warn('Failed to save recovery phrase:', error);
    }
  }

  getStoredRecoveryPhrase() {
    try {
      const encrypted = localStorage.getItem(this.RECOVERY_PHRASE_KEY);
      return encrypted ? this.simpleDecrypt(encrypted) : null;
    } catch (error) {
      console.warn('Failed to retrieve recovery phrase:', error);
      return null;
    }
  }

  savePasskey(passkeyData) {
    try {
      localStorage.setItem(this.DEVICE_PASSKEY_KEY, JSON.stringify(passkeyData));
    } catch (error) {
      console.warn('Failed to save passkey data:', error);
    }
  }

  getStoredPasskey() {
    try {
      const data = localStorage.getItem(this.DEVICE_PASSKEY_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn('Failed to retrieve passkey data:', error);
      return null;
    }
  }

  saveAuthPreferences() {
    try {
      const preferences = {
        hasRecoveryPhrase: !!this.recoveryPhrase,
        hasPasskey: !!this.getStoredPasskey(),
        lastLoginMethod: 'standard',
        principal: this.principal?.toString()
      };
      localStorage.setItem(this.AUTH_PREFERENCES_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.warn('Failed to save auth preferences:', error);
    }
  }

  loadAuthPreferences() {
    try {
      const data = localStorage.getItem(this.AUTH_PREFERENCES_KEY);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.warn('Failed to load auth preferences:', error);
      return null;
    }
  }

  // Simple encryption for recovery phrase (use proper encryption in production)
  simpleEncrypt(text) {
    return btoa(text);
  }

  simpleDecrypt(encrypted) {
    return atob(encrypted);
  }

  // Prompt user to set up passkey
  async promptForPasskeySetup() {
    if (!this.passkeySupported || this.getStoredPasskey()) {
      return;
    }

    const setup = confirm(
      'Would you like to set up a passkey for faster login on this device?\n\n' +
      'Passkeys provide secure, passwordless authentication using your device\'s biometrics or PIN.'
    );

    if (setup) {
      try {
        await this.setupPasskey();
        alert('Passkey set up successfully! You can now use quick login on this device.');
      } catch (error) {
        console.error('Passkey setup failed:', error);
        alert('Failed to set up passkey. You can try again later from settings.');
      }
    }
  }

  // Get available login methods for this device
  getAvailableLoginMethods() {
    const methods = {
      standard: true,
      passkey: this.passkeySupported && !!this.getStoredPasskey(),
      recovery: !!this.getStoredRecoveryPhrase()
    };

    return methods;
  }

  // Quick login attempt (tries passkey first, then standard)
  async quickLogin() {
    const methods = this.getAvailableLoginMethods();
    
    if (methods.passkey) {
      try {
        console.log('Attempting quick passkey login...');
        return await this.loginWithPasskey();
      } catch (error) {
        console.log('Passkey login failed, falling back to standard login');
      }
    }
    
    return await this.standardLogin(false);
  }

  // Enhanced logout with cleanup
  async logout() {
    try {
      if (this.authClient) {
        await this.authClient.logout();
        this.isAuthenticated = false;
        this.identity = null;
        this.principal = null;
        this.recoveryPhrase = null;
        console.log("Logout successful");
      }
    } catch (error) {
      console.error("Error during logout:", error);
      throw error;
    }
  }

  // Remove all stored authentication data
  clearAllAuthData() {
    try {
      localStorage.removeItem(this.RECOVERY_PHRASE_KEY);
      localStorage.removeItem(this.DEVICE_PASSKEY_KEY);
      localStorage.removeItem(this.AUTH_PREFERENCES_KEY);
      console.log('All authentication data cleared');
    } catch (error) {
      console.warn('Failed to clear some auth data:', error);
    }
  }

  // Get security status
  getSecurityStatus() {
    const preferences = this.loadAuthPreferences();
    const methods = this.getAvailableLoginMethods();
    
    return {
      isAuthenticated: this.isAuthenticated,
      principal: this.principal?.toString(),
      hasRecoveryPhrase: !!this.getStoredRecoveryPhrase(),
      hasPasskey: methods.passkey,
      passkeySupported: this.passkeySupported,
      availableLoginMethods: Object.keys(methods).filter(key => methods[key])
    };
  }

  // Backwards compatibility methods
  getIdentity() {
    return this.identity;
  }

  getPrincipal() {
    return this.principal;
  }

  isLoggedIn() {
    return this.isAuthenticated;
  }

  getPrincipalText() {
    return this.principal ? this.principal.toString() : null;
  }
}

// Create singleton instance
const enhancedAuthService = new EnhancedAuthService();
export default enhancedAuthService;
