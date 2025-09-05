import { useState, useEffect } from "react"
import { useRouter } from "next/router"
import authService from "../service/auth-service"
import styles from "../styles/Navigation.module.css"

export const Navigation = ({ activeTab, setActiveTab }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [principal, setPrincipal] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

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

  const handleLogin = () => {
    router.push("/login")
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

  const copyPrincipalToClipboard = async () => {
    if (principal) {
      try {
        await navigator.clipboard.writeText(principal)
        // You could add a toast notification here
        console.log("Principal ID copied to clipboard")
      } catch (error) {
        console.error("Failed to copy principal ID:", error)
      }
    }
  }

  return (
    <nav className={styles.navigation}>
      <div className={styles.container}>
        {/* Logo/Title */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>🔐</div>
          <div className={styles.logoText}>
            <h1>CertChain</h1>
            <p>Blockchain Certificate Verification</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === "verify" ? styles.active : ""}`}
            onClick={() => setActiveTab("verify")}
          >
            <span className={styles.tabIcon}>🔍</span>
            <span className={styles.tabText}>Verify</span>
          </button>

          <button
            className={`${styles.tab} ${activeTab === "zkp-verify" ? styles.active : ""}`}
            onClick={() => setActiveTab("zkp-verify")}
          >
            <span className={styles.tabIcon}>🛡️</span>
            <span className={styles.tabText}>ZKP Verify</span>
          </button>
          
          {isAuthenticated && (
            <>
              <button
                className={`${styles.tab} ${activeTab === "upload" ? styles.active : ""}`}
                onClick={() => setActiveTab("upload")}
              >
                <span className={styles.tabIcon}>📤</span>
                <span className={styles.tabText}>Upload</span>
              </button>

              <button
                className={`${styles.tab} ${activeTab === "bulk-upload" ? styles.active : ""}`}
                onClick={() => setActiveTab("bulk-upload")}
              >
                <span className={styles.tabIcon}>📊</span>
                <span className={styles.tabText}>Bulk Upload</span>
              </button>

          <button
            className={`${styles.tab} ${activeTab === "certificates" ? styles.active : ""}`}
            onClick={() => setActiveTab("certificates")}
          >
            <span className={styles.tabIcon}>📋</span>
            <span className={styles.tabText}>Certificates</span>
          </button>

          <button
            className={`${styles.tab} ${activeTab === "zkp-share" ? styles.active : ""}`}
            onClick={() => setActiveTab("zkp-share")}
          >
            <span className={styles.tabIcon}>🔐</span>
            <span className={styles.tabText}>ZKP Share</span>
          </button>
            </>
          )}
        </div>

        {/* Authentication Section */}
        <div className={styles.authSection}>
          {isLoading ? (
            <div className={styles.loading}>
              <div className={styles.spinner}></div>
            </div>
          ) : isAuthenticated ? (
            <div className={styles.userInfo}>
              <div className={styles.userDetails}>
                <div className={styles.avatar}>
                  <span className={styles.avatarIcon}>👤</span>
                </div>
                <div className={styles.userText}>
                  <div className={styles.userLabel}>Authenticated</div>
                  <div 
                    className={styles.principal} 
                    title={`${principal} (Click to copy)`}
                    onClick={copyPrincipalToClipboard}
                  >
                    {formatPrincipal(principal)}
                  </div>
                </div>
              </div>
              <button 
                className={styles.logoutBtn}
                onClick={handleLogout}
                disabled={isLoading}
              >
                <span className={styles.btnIcon}>🚪</span>
                <span className={styles.btnText}>Logout</span>
              </button>
            </div>
          ) : (
            <div className={styles.authActions}>
              <div className={styles.authInfo}>
                <span className={styles.infoIcon}>ℹ️</span>
                <span className={styles.infoText}>
                  Login to upload certificates
                </span>
              </div>
              <button 
                className={styles.loginBtn}
                onClick={handleLogin}
                disabled={isLoading}
              >
                <span className={styles.btnIcon}>🔑</span>
                <span className={styles.btnText}>Login</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
