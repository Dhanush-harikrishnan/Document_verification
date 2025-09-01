import { useState, useEffect } from "react"
import authService from "../service/auth-service"
import styles from "../styles/Navigation.module.css"

export const Navigation = ({ activeTab, onTabChange }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [principal, setPrincipal] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initAuth()
  }, [])

  const initAuth = async () => {
    try {
      const authenticated = await authService.init()
      setIsAuthenticated(authenticated)
      if (authenticated) {
        setPrincipal(authService.getPrincipalText())
      }
    } catch (error) {
      console.error("Auth initialization failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async () => {
    try {
      setIsLoading(true)
      await authService.login()
      setIsAuthenticated(true)
      setPrincipal(authService.getPrincipalText())
    } catch (error) {
      console.error("Login failed:", error)
      alert("Login failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      setIsLoading(true)
      await authService.logout()
      setIsAuthenticated(false)
      setPrincipal(null)
      // Reset to verification tab after logout
      onTabChange("verify")
    } catch (error) {
      console.error("Logout failed:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrincipal = (principalText) => {
    if (!principalText) return ""
    if (principalText.length <= 12) return principalText
    return `${principalText.slice(0, 6)}...${principalText.slice(-6)}`
  }

  return (
    <nav className={styles.navigation}>
      <div className={styles.container}>
        {/* Logo/Title */}
        <div className={styles.logo}>
          <h1>🏆 Certificate Verification System</h1>
          <p>Secure document verification on Internet Computer</p>
        </div>

        {/* Navigation Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "verify" ? styles.active : ""}`}
            onClick={() => onTabChange("verify")}
          >
            🔍 Verify Certificate
          </button>
          
          {isAuthenticated && (
            <button
              className={`${styles.tab} ${activeTab === "upload" ? styles.active : ""}`}
              onClick={() => onTabChange("upload")}
            >
              📤 Upload Certificate
            </button>
          )}
        </div>

        {/* Authentication Section */}
        <div className={styles.authSection}>
          {isLoading ? (
            <div className={styles.loading}>⏳</div>
          ) : isAuthenticated ? (
            <div className={styles.userInfo}>
              <div className={styles.userDetails}>
                <span className={styles.userIcon}>👤</span>
                <div className={styles.userText}>
                  <div className={styles.userLabel}>Authenticated</div>
                  <div className={styles.principal} title={principal}>
                    {formatPrincipal(principal)}
                  </div>
                </div>
              </div>
              <button 
                className={styles.logoutBtn}
                onClick={handleLogout}
                disabled={isLoading}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className={styles.authActions}>
              <div className={styles.authInfo}>
                <span className={styles.infoText}>
                  Login to upload certificates
                </span>
              </div>
              <button 
                className={styles.loginBtn}
                onClick={handleLogin}
                disabled={isLoading}
              >
                🔐 Login with Internet Identity
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
