import React, { useState, useEffect } from 'react';
import enhancedAuthService from '../service/enhanced-auth-service';
import styles from '../styles/EnhancedLogin.module.css';

const EnhancedLogin = ({ onLoginSuccess, onLoginError }) => {
  const [loginMethod, setLoginMethod] = useState('standard');
  const [showRecoveryInput, setShowRecoveryInput] = useState(false);
  const [recoveryPhrase, setRecoveryPhrase] = useState('');
  const [createRecovery, setCreateRecovery] = useState(false);
  const [deviceName, setDeviceName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [availableMethods, setAvailableMethods] = useState({});
  const [securityStatus, setSecurityStatus] = useState({});
  const [showRecoveryPhrase, setShowRecoveryPhrase] = useState(false);
  const [generatedPhrase, setGeneratedPhrase] = useState('');

  useEffect(() => {
    loadAvailableMethods();
    loadSecurityStatus();
  }, []);

  const loadAvailableMethods = async () => {
    try {
      await enhancedAuthService.init();
      const methods = enhancedAuthService.getAvailableLoginMethods();
      setAvailableMethods(methods);
    } catch (error) {
      console.error('Failed to load available methods:', error);
    }
  };

  const loadSecurityStatus = () => {
    const status = enhancedAuthService.getSecurityStatus();
    setSecurityStatus(status);
  };

  const handleLogin = async () => {
    setIsLoading(true);
    try {
      const options = {
        loginMethod,
        createRecoveryPhrase: createRecovery,
        deviceName: deviceName || 'CertChain Device'
      };

      if (loginMethod === 'recovery') {
        if (!recoveryPhrase.trim()) {
          throw new Error('Please enter your recovery phrase');
        }
        options.recoveryPhrase = recoveryPhrase.trim();
      }

      const success = await enhancedAuthService.login(options);
      
      if (success) {
        // If recovery phrase was created, show it to user
        if (createRecovery) {
          const phrase = enhancedAuthService.recoveryPhrase;
          if (phrase) {
            setGeneratedPhrase(phrase);
            setShowRecoveryPhrase(true);
          }
        }
        
        loadSecurityStatus();
        onLoginSuccess && onLoginSuccess();
      }
    } catch (error) {
      console.error('Login failed:', error);
      onLoginError && onLoginError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickLogin = async () => {
    setIsLoading(true);
    try {
      const success = await enhancedAuthService.quickLogin();
      if (success) {
        onLoginSuccess && onLoginSuccess();
      }
    } catch (error) {
      console.error('Quick login failed:', error);
      onLoginError && onLoginError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const setupPasskey = async () => {
    try {
      await enhancedAuthService.setupPasskey(deviceName || 'CertChain Device');
      loadAvailableMethods();
      loadSecurityStatus();
      alert('Passkey set up successfully!');
    } catch (error) {
      console.error('Passkey setup failed:', error);
      alert('Failed to set up passkey: ' + error.message);
    }
  };

  const createRecoveryPhrase = async () => {
    try {
      const phrase = await enhancedAuthService.createRecoveryPhrase();
      setGeneratedPhrase(phrase);
      setShowRecoveryPhrase(true);
      loadSecurityStatus();
    } catch (error) {
      console.error('Failed to create recovery phrase:', error);
      alert('Failed to create recovery phrase: ' + error.message);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    }).catch(err => {
      console.error('Failed to copy: ', err);
    });
  };

  if (securityStatus.isAuthenticated) {
    return (
      <div className={styles.authenticatedContainer}>
        <div className={styles.userInfo}>
          <h3>✅ Logged In</h3>
          <p><strong>Principal:</strong> {securityStatus.principal}</p>
          
          <div className={styles.securityStatus}>
            <h4>Security Features:</h4>
            <div className={styles.featureList}>
              <div className={styles.feature}>
                <span className={securityStatus.hasRecoveryPhrase ? '✅' : '❌'}>
                  Recovery Phrase
                </span>
                {!securityStatus.hasRecoveryPhrase && (
                  <button 
                    className={styles.setupButton} 
                    onClick={createRecoveryPhrase}
                  >
                    Set up
                  </button>
                )}
              </div>
              
              <div className={styles.feature}>
                <span className={securityStatus.hasPasskey ? '✅' : '❌'}>
                  Device Passkey
                </span>
                {!securityStatus.hasPasskey && securityStatus.passkeySupported && (
                  <button 
                    className={styles.setupButton} 
                    onClick={setupPasskey}
                  >
                    Set up
                  </button>
                )}
                {!securityStatus.passkeySupported && (
                  <span className={styles.unsupported}>(Not supported)</span>
                )}
              </div>
            </div>
          </div>

          <div className={styles.actionButtons}>
            <button 
              className={styles.logoutButton}
              onClick={() => enhancedAuthService.logout().then(() => {
                loadSecurityStatus();
                onLoginSuccess && onLoginSuccess();
              })}
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.loginContainer}>
      <div className={styles.loginForm}>
        <h2>🔐 Enhanced Login</h2>
        
        {/* Quick Login Options */}
        {(availableMethods.passkey || availableMethods.recovery) && (
          <div className={styles.quickLogin}>
            <h3>Quick Login</h3>
            {availableMethods.passkey && (
              <button 
                className={styles.passkeyButton}
                onClick={handleQuickLogin}
                disabled={isLoading}
              >
                🔑 Login with Passkey
              </button>
            )}
          </div>
        )}

        {/* Login Method Selection */}
        <div className={styles.methodSelection}>
          <h3>Login Options</h3>
          
          <div className={styles.methodOption}>
            <label>
              <input
                type="radio"
                value="standard"
                checked={loginMethod === 'standard'}
                onChange={(e) => setLoginMethod(e.target.value)}
              />
              🆔 Internet Identity (Standard)
            </label>
          </div>

          {availableMethods.recovery && (
            <div className={styles.methodOption}>
              <label>
                <input
                  type="radio"
                  value="recovery"
                  checked={loginMethod === 'recovery'}
                  onChange={(e) => {
                    setLoginMethod(e.target.value);
                    setShowRecoveryInput(e.target.value === 'recovery');
                  }}
                />
                🔤 Recovery Phrase
              </label>
            </div>
          )}

          {availableMethods.passkey && (
            <div className={styles.methodOption}>
              <label>
                <input
                  type="radio"
                  value="passkey"
                  checked={loginMethod === 'passkey'}
                  onChange={(e) => setLoginMethod(e.target.value)}
                />
                🔑 Device Passkey
              </label>
            </div>
          )}
        </div>

        {/* Recovery Phrase Input */}
        {showRecoveryInput && (
          <div className={styles.recoveryInput}>
            <label htmlFor="recoveryPhrase">Enter Recovery Phrase:</label>
            <textarea
              id="recoveryPhrase"
              value={recoveryPhrase}
              onChange={(e) => setRecoveryPhrase(e.target.value)}
              placeholder="Enter your 12-word recovery phrase..."
              rows={3}
              className={styles.phraseTextarea}
            />
          </div>
        )}

        {/* Device Name for Passkey */}
        {loginMethod === 'passkey' && !availableMethods.passkey && (
          <div className={styles.deviceName}>
            <label htmlFor="deviceName">Device Name (optional):</label>
            <input
              id="deviceName"
              type="text"
              value={deviceName}
              onChange={(e) => setDeviceName(e.target.value)}
              placeholder="My Device"
              className={styles.deviceInput}
            />
          </div>
        )}

        {/* Recovery Phrase Creation Option */}
        {loginMethod === 'standard' && (
          <div className={styles.recoveryOption}>
            <label>
              <input
                type="checkbox"
                checked={createRecovery}
                onChange={(e) => setCreateRecovery(e.target.checked)}
              />
              📝 Create recovery phrase for account backup
            </label>
            <p className={styles.recoveryHint}>
              Recommended: Allows you to recover your account if you lose access
            </p>
          </div>
        )}

        {/* Login Button */}
        <button 
          className={styles.loginButton}
          onClick={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? 'Logging in...' : `Login ${loginMethod === 'passkey' ? 'with Passkey' : loginMethod === 'recovery' ? 'with Recovery Phrase' : 'with Internet Identity'}`}
        </button>

        {/* Security Features Info */}
        <div className={styles.securityInfo}>
          <h4>🛡️ Security Features</h4>
          <ul>
            <li><strong>Recovery Phrase:</strong> 12-word backup for account recovery</li>
            <li><strong>Device Passkey:</strong> Biometric/PIN authentication for quick access</li>
            <li><strong>Internet Identity:</strong> Secure blockchain-based authentication</li>
          </ul>
        </div>
      </div>

      {/* Recovery Phrase Display Modal */}
      {showRecoveryPhrase && generatedPhrase && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <h3>🔒 Your Recovery Phrase</h3>
            <p className={styles.warning}>
              ⚠️ <strong>IMPORTANT:</strong> Write down these 12 words and store them safely. 
              You'll need them to recover your account if you lose access.
            </p>
            
            <div className={styles.phraseDisplay}>
              {generatedPhrase.split(' ').map((word, index) => (
                <span key={index} className={styles.phraseWord}>
                  {index + 1}. {word}
                </span>
              ))}
            </div>

            <div className={styles.phraseActions}>
              <button 
                className={styles.copyButton}
                onClick={() => copyToClipboard(generatedPhrase)}
              >
                📋 Copy to Clipboard
              </button>
              <button 
                className={styles.doneButton}
                onClick={() => setShowRecoveryPhrase(false)}
              >
                ✅ I've Saved It
              </button>
            </div>

            <p className={styles.securityNote}>
              🔐 This phrase is encrypted and stored locally on your device for convenience, 
              but we recommend keeping a separate secure backup.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedLogin;
