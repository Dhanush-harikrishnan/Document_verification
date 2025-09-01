// Simple test certificate service
console.log("Certificate service file loading...")

export const testFunction = () => {
  console.log("Test function called")
  return "test works"
}

// Simple certificate service for testing
// Store certificates in memory for testing
const certificateStore = new Map()

export const certificateService = {
  async storeCertificate(certificateId, documentHash, metadata = {}) {
    try {
      console.log("Simple service: Storing certificate:", certificateId, "Hash:", documentHash)
      console.log("Metadata:", metadata)
      
      // Store the certificate with its hash and metadata
      certificateStore.set(certificateId, {
        documentHash,
        timestamp: Date.now(),
        issuingInstitution: metadata.institutionCode ? `${metadata.institutionCode} Institution` : "Unknown Institution",
        uploader: metadata.uploader || "Anonymous",
        studentId: metadata.studentId,
        courseCode: metadata.courseCode,
        graduationYear: metadata.graduationYear
      })
      
      // Simulate delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      return { 
        success: true, 
        data: "Certificate stored successfully",
        certificateId,
        documentHash
      }
    } catch (error) {
      console.error("Error in simple storeCertificate:", error)
      return { success: false, error: error.message }
    }
  },

  async verifyCertificate(certificateId, providedHash) {
    try {
      console.log("Simple service: Verifying certificate:", certificateId, "Hash:", providedHash)
      
      // Simulate verification delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Check if certificate exists in store
      const storedCert = certificateStore.get(certificateId)
      
      if (!storedCert) {
        return { 
          success: true, 
          isValid: false,
          message: "Certificate not found in blockchain"
        }
      }
      
      // Compare hashes - this is the key fix!
      const isValid = storedCert.documentHash === providedHash
      
      console.log("Hash comparison:")
      console.log("  Stored hash:", storedCert.documentHash)
      console.log("  Provided hash:", providedHash)
      console.log("  Match:", isValid)
      
      return { 
        success: true, 
        isValid: isValid,
        message: isValid ? "Certificate is valid and hashes match" : "Certificate found but document has been modified (hash mismatch)"
      }
    } catch (error) {
      console.error("Error in simple verifyCertificate:", error)
      return { success: false, error: error.message }
    }
  },

  async getCertificateInfo(certificateId) {
    try {
      console.log("Simple service: Getting certificate info:", certificateId)
      
      // Simulate info retrieval
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const storedCert = certificateStore.get(certificateId)
      
      if (storedCert) {
        return {
          success: true,
          data: {
            issuingInstitution: storedCert.issuingInstitution,
            issueTimestamp: storedCert.timestamp * 1000000, // Convert to nanoseconds like IC
            exists: true
          }
        }
      } else {
        return { success: false, error: "Certificate not found" }
      }
    } catch (error) {
      console.error("Error in simple getCertificateInfo:", error)
      return { success: false, error: error.message }
    }
  },

  async getOfficialHash(certificateId) {
    try {
      console.log("Simple service: Getting official hash for:", certificateId)
      
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const storedCert = certificateStore.get(certificateId)
      
      if (storedCert) {
        return {
          success: true,
          hash: storedCert.documentHash
        }
      } else {
        return { success: false, error: "Certificate not found" }
      }
    } catch (error) {
      console.error("Error in simple getOfficialHash:", error)
      return { success: false, error: error.message }
    }
  },

  async certificateExists(certificateId) {
    try {
      console.log("Simple service: Checking if certificate exists:", certificateId)
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      const exists = certificateStore.has(certificateId)
      return { success: true, exists: exists }
    } catch (error) {
      console.error("Error in simple certificateExists:", error)
      return { success: false, error: error.message }
    }
  },

  async getTotalCertificates() {
    try {
      console.log("Simple service: Getting total certificates")
      
      await new Promise(resolve => setTimeout(resolve, 300))
      
      return { success: true, total: certificateStore.size }
    } catch (error) {
      console.error("Error in simple getTotalCertificates:", error)
      return { success: false, error: error.message }
    }
  },

  async verifyMultipleCertificates(verifications) {
    try {
      console.log("Simple service: Bulk verifying certificates:", verifications)
      
      await new Promise(resolve => setTimeout(resolve, 800))
      
      const results = verifications.map(([id, hash]) => {
        const storedCert = certificateStore.get(id)
        const isValid = storedCert && storedCert.documentHash === hash
        return [id, isValid]
      })
      return { success: true, results: results }
    } catch (error) {
      console.error("Error in simple verifyMultipleCertificates:", error)
      return { success: false, error: error.message }
    }
  }
}

export default certificateService

console.log("Certificate service file loaded successfully")
