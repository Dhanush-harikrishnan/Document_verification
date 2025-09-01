import { useState, useEffect } from "react"
import authService from "../service/auth-service"

export const DebugAuth = () => {
  const [debugInfo, setDebugInfo] = useState({})
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    updateDebugInfo()
  }, [])

  const updateDebugInfo = async () => {
    try {
      await authService.init()
      setDebugInfo({
        isAuthenticated: authService.isLoggedIn(),
        principal: authService.getPrincipalText(),
        identity: authService.getIdentity() ? "Available" : "Not Available",
        iiUrl: process.env.NEXT_PUBLIC_II_URL,
        icHost: process.env.NEXT_PUBLIC_IC_HOST,
        timestamp: new Date().toISOString()
      })
    } catch (error) {
      setDebugInfo({
        error: error.message,
        timestamp: new Date().toISOString()
      })
    }
  }

  const testLogin = async () => {
    try {
      setIsLoading(true)
      console.log("Testing login...")
      await authService.login()
      await updateDebugInfo()
      alert("Login successful!")
    } catch (error) {
      console.error("Login test failed:", error)
      alert(`Login failed: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  const testLogout = async () => {
    try {
      setIsLoading(true)
      await authService.logout()
      await updateDebugInfo()
      alert("Logout successful!")
    } catch (error) {
      console.error("Logout test failed:", error)
      alert(`Logout failed: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div style={{ 
      background: "#f8f9fa", 
      padding: "1rem", 
      margin: "1rem", 
      borderRadius: "8px",
      border: "1px solid #dee2e6"
    }}>
      <h3>🔧 Internet Identity Debug Panel</h3>
      
      <div style={{ marginBottom: "1rem" }}>
        <button onClick={testLogin} disabled={isLoading}>
          {isLoading ? "⏳ Testing Login..." : "🔐 Test Login"}
        </button>
        <button onClick={testLogout} disabled={isLoading} style={{ marginLeft: "0.5rem" }}>
          {isLoading ? "⏳ Testing Logout..." : "🔓 Test Logout"}
        </button>
        <button onClick={updateDebugInfo} style={{ marginLeft: "0.5rem" }}>
          🔄 Refresh Info
        </button>
      </div>

      <div style={{ fontFamily: "monospace", fontSize: "0.9rem" }}>
        <h4>Debug Information:</h4>
        <pre style={{ background: "white", padding: "1rem", borderRadius: "4px" }}>
          {JSON.stringify(debugInfo, null, 2)}
        </pre>
      </div>

      <div style={{ marginTop: "1rem", fontSize: "0.9rem", color: "#666" }}>
        <p><strong>Internet Identity URL:</strong> {process.env.NEXT_PUBLIC_II_URL}</p>
        <p><strong>IC Host:</strong> {process.env.NEXT_PUBLIC_IC_HOST}</p>
        <p><strong>Expected II Canister:</strong> bw4dl-smaaa-aaaaa-qaacq-cai</p>
      </div>
    </div>
  )
}
