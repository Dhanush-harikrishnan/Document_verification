import Head from "next/head"
import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import authService from "../ui/service/auth-service"
import styles from "../ui/styles/Login.module.css"

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [isInitializing, setIsInitializing] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const initAuth = async () => {
      try {
        const isAuthenticated = await authService.init()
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

  const handleLogin = async () => {
    setLoading(true)
    setError("")
    
    try {
      const success = await authService.login()
      if (success) {
        // Redirect to main application
        router.push("/")
      }
    } catch (error) {
      console.error("Login error:", error)
      setError("Login failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handleGuestAccess = () => {
    router.push("/")
  }

  if (isInitializing) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingSpinner}>
          <div className={styles.spinner}></div>
          <p>Initializing...</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.container}>
      <Head>
        <title>Login - Certificate Verification System</title>
        <meta name="description" content="Secure login with Internet Identity for certificate verification on Internet Computer blockchain" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      {/* Background Elements */}
      <div className={styles.backgroundGrid}></div>
      <div className={styles.gradientOrb1}></div>
      <div className={styles.gradientOrb2}></div>

      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>🔐</div>
          <h1>CertChain</h1>
        </div>
        <p className={styles.subtitle}>Blockchain Certificate Verification</p>
      </header>

      {/* Main Login Card */}
      <main className={styles.main}>
        <div className={styles.loginCard}>
          <div className={styles.cardHeader}>
            <h2>Welcome Back</h2>
            <p>Secure access with Internet Identity</p>
          </div>

          <div className={styles.loginOptions}>
            {/* Internet Identity Login */}
            <button 
              className={styles.iiButton}
              onClick={handleLogin}
              disabled={loading}
            >
              <div className={styles.buttonContent}>
                <div className={styles.iiIcon}>🔑</div>
                <div className={styles.buttonText}>
                  <span className={styles.primaryText}>
                    {loading ? "Connecting..." : "Login with Internet Identity"}
                  </span>
                  <span className={styles.secondaryText}>
                    Secure, passwordless authentication
                  </span>
                </div>
              </div>
              {loading && <div className={styles.buttonSpinner}></div>}
            </button>

            {/* Divider */}
            <div className={styles.divider}>
              <span>or</span>
            </div>

            {/* Guest Access */}
            <button 
              className={styles.guestButton}
              onClick={handleGuestAccess}
              disabled={loading}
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

          {/* Error Message */}
          {error && (
            <div className={styles.errorMessage}>
              <span className={styles.errorIcon}>⚠️</span>
              {error}
            </div>
          )}

          {/* Features */}
          <div className={styles.features}>
            <h3>Why Internet Identity?</h3>
            <div className={styles.featuresList}>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>🔒</span>
                <div>
                  <strong>Passwordless</strong>
                  <p>No passwords to remember or lose</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>🛡️</span>
                <div>
                  <strong>Secure</strong>
                  <p>Cryptographic authentication</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>🌐</span>
                <div>
                  <strong>Decentralized</strong>
                  <p>No single point of failure</p>
                </div>
              </div>
              <div className={styles.feature}>
                <span className={styles.featureIcon}>⚡</span>
                <div>
                  <strong>Fast</strong>
                  <p>Quick and seamless login</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>
            🔐 Powered by{" "}
            <a href="https://internetcomputer.org" target="_blank" rel="noopener noreferrer">
              Internet Computer
            </a>
            {" "}| Secured with{" "}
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
  )
}
