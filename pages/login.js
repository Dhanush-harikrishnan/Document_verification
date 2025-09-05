import Head from "next/head"
import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import EnhancedLogin from "../ui/components/EnhancedLogin"
import enhancedAuthService from "../ui/service/enhanced-auth-service"
import styles from "../ui/styles/Login.module.css"

export default function LoginPage() {
  const [isInitializing, setIsInitializing] = useState(true)
  const [error, setError] = useState("")
  const router = useRouter()

  useEffect(() => {
    const initAuth = async () => {
      try {
        const isAuthenticated = await enhancedAuthService.init()
        if (isAuthenticated) {
          // User is already logged in, redirect to main app
          router.push("/")
          return
        }
      } catch (error) {
        console.error("Auth initialization error:", error)
        setError("Failed to initialize authentication")
      } finally {
        setIsInitializing(false)
      }
    }

    initAuth()
  }, [router])

  const handleLoginSuccess = () => {
    router.push("/")
  }

  const handleLoginError = (errorMessage) => {
    setError(errorMessage)
  }

  const handleGuestAccess = () => {
    router.push("/")
  }

  if (isInitializing) {
    return (
      <div className="pageContainer">
        <div className="backgroundGrid"></div>
        <div className="gradientOrb1"></div>
        <div className="gradientOrb2"></div>
        <div className="gradientOrb3"></div>
        <div className="backgroundParticles"></div>
        
        <div className="pageContent">
          <div className={styles.loadingSpinner}>
            <div className={styles.spinner}></div>
            <p>Initializing...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pageContainer">
      <Head>
        <title>Login - Enhanced Certificate Verification System</title>
        <meta name="description" content="Secure login with enhanced authentication options including passkeys and recovery phrases" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Shared Background Elements */}
      <div className="backgroundGrid"></div>
      <div className="gradientOrb1"></div>
      <div className="gradientOrb2"></div>
      <div className="gradientOrb3"></div>
      <div className="backgroundParticles"></div>

      <div className="pageContent">
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>🔐</div>
            <h1>CertChain</h1>
          </div>
          <p className={styles.subtitle}>Enhanced Blockchain Certificate Verification</p>
        </header>

        {/* Main Content */}
        <main className={styles.main}>
          <div className={styles.loginContainer}>
            <EnhancedLogin 
              onLoginSuccess={handleLoginSuccess}
              onLoginError={handleLoginError}
            />

            {/* Error Message */}
            {error && (
              <div className={styles.errorMessage}>
                <span className={styles.errorIcon}>⚠️</span>
                {error}
              </div>
            )}

            {/* Guest Access Option */}
            <div className={styles.guestAccess}>
              <button 
                className={styles.guestButton}
                onClick={handleGuestAccess}
              >
                <div className={styles.buttonContent}>
                  <div className={styles.guestIcon}>👁️</div>
                  <div className={styles.buttonText}>
                    <span className={styles.primaryText}>Continue as Guest</span>
                    <span className={styles.secondaryText}>
                      Limited access - verification only
                    </span>
                  </div>
                </div>
              </button>
            </div>
          </div>
        </main>

        {/* Enhanced Features */}
        <div className={styles.enhancedFeatures}>
          <h3>🚀 Enhanced Security Features</h3>
          <div className={styles.featuresList}>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>🔑</span>
              <div>
                <strong>Passkey Authentication</strong>
                <p>Quick biometric login on supported devices</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>📝</span>
              <div>
                <strong>Recovery Phrases</strong>
                <p>12-word backup for account recovery</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>🛡️</span>
              <div>
                <strong>Multiple Auth Options</strong>
                <p>Choose your preferred login method</p>
              </div>
            </div>
            <div className={styles.feature}>
              <span className={styles.featureIcon}>⚡</span>
              <div>
                <strong>Zero-Knowledge Proofs</strong>
                <p>Enhanced cryptographic verification</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className={styles.footer}>
          <div className={styles.footerContent}>
            <p>
              🔐 Powered by{" "}
              <a href="https://internetcomputer.org" target="_blank" rel="noopener noreferrer">
                Internet Computer
              </a>
              {" "}| Enhanced with{" "}
              <a href="https://identity.ic0.app" target="_blank" rel="noopener noreferrer">
                Internet Identity
              </a>
            </p>
            <div className={styles.footerLinks}>
              <a href="/privacy">Privacy Policy</a>
              <a href="/terms">Terms of Service</a>
              <a href="/help">Help & Support</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}
