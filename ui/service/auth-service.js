import { AuthClient } from "@dfinity/auth-client"

class AuthService {
  constructor() {
    this.authClient = null
    this.isAuthenticated = false
    this.identity = null
    this.principal = null
  }

  async init() {
    try {
      this.authClient = await AuthClient.create()
      this.isAuthenticated = await this.authClient.isAuthenticated()
      
      if (this.isAuthenticated) {
        this.identity = this.authClient.getIdentity()
        this.principal = this.identity.getPrincipal()
        console.log("User is already authenticated:", this.principal.toString())
      }
      
      return this.isAuthenticated
    } catch (error) {
      console.error("Error initializing auth client:", error)
      return false
    }
  }

  async login() {
    try {
      if (!this.authClient) {
        await this.init()
      }

      return new Promise((resolve, reject) => {
        const identityProvider = process.env.NEXT_PUBLIC_II_URL || "https://identity.ic0.app"
        console.log("Attempting login with Identity Provider:", identityProvider)
        
        this.authClient.login({
          identityProvider: identityProvider,
          maxTimeToLive: BigInt(7 * 24 * 60 * 60 * 1000 * 1000 * 1000), // 7 days
          windowOpenerFeatures: "toolbar=0,location=0,menubar=0,width=500,height=500,left=100,top=100",
          onSuccess: async () => {
            this.isAuthenticated = true
            this.identity = this.authClient.getIdentity()
            this.principal = this.identity.getPrincipal()
            console.log("Login successful!")
            console.log("Principal:", this.principal.toString())
            console.log("Identity:", this.identity)
            resolve(true)
          },
          onError: (error) => {
            console.error("Login failed:", error)
            reject(error)
          }
        })
      })
    } catch (error) {
      console.error("Error during login:", error)
      throw error
    }
  }

  async logout() {
    try {
      if (this.authClient) {
        await this.authClient.logout()
        this.isAuthenticated = false
        this.identity = null
        this.principal = null
        console.log("Logout successful")
      }
    } catch (error) {
      console.error("Error during logout:", error)
      throw error
    }
  }

  getIdentity() {
    return this.identity
  }

  getPrincipal() {
    return this.principal
  }

  isLoggedIn() {
    return this.isAuthenticated
  }

  getPrincipalText() {
    return this.principal ? this.principal.toString() : null
  }
}

// Create singleton instance
const authService = new AuthService()

export default authService
