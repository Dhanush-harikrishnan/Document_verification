/* eslint-disable @next/next/no-img-element */
import { useState } from "react"
import { useDropzone } from "react-dropzone"
import { certificateService } from "../service/certificate-service-simple"
import { 
  generateSHA256Hash, 
  generateCertificateId, 
  formatTimestamp,
  isValidCertificateFile,
  isValidSHA256Hash 
} from "../utils/certificate"

export const CertificateSection = () => {
  const [step, setStep] = useState(1) // 1: store, 2: verify, 3: results
  const [loading, setLoading] = useState("")
  
  // Debug: Check if certificateService is imported correctly
  console.log("CertificateService imported:", certificateService)
  console.log("storeCertificate function:", certificateService?.storeCertificate)
  
  // Certificate storage states
  const [storeFile, setStoreFile] = useState(null)
  const [certificateId, setCertificateId] = useState("")
  const [institutionCode, setInstitutionCode] = useState("")
  const [studentId, setStudentId] = useState("")
  const [courseCode, setCourseCode] = useState("")
  const [graduationYear, setGraduationYear] = useState("")
  const [storeResult, setStoreResult] = useState(null)
  
  // Certificate verification states
  const [verifyFile, setVerifyFile] = useState(null)
  const [verifyCertId, setVerifyCertId] = useState("")
  const [verifyResult, setVerifyResult] = useState(null)

  // Dropzone for certificate storage
  const storeDropzone = useDropzone({
    maxFiles: 1,
    accept: {
      "application/pdf": [".pdf"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"]
    },
    onDrop: async acceptedFiles => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        if (isValidCertificateFile(file)) {
          setStoreFile(file)
        } else {
          alert("Please upload a valid certificate file (PDF, PNG, or JPEG)")
        }
      }
    }
  })

  // Dropzone for certificate verification
  const verifyDropzone = useDropzone({
    maxFiles: 1,
    accept: {
      "application/pdf": [".pdf"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"]
    },
    onDrop: async acceptedFiles => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        if (isValidCertificateFile(file)) {
          setVerifyFile(file)
        } else {
          alert("Please upload a valid certificate file (PDF, PNG, or JPEG)")
        }
      }
    }
  })

  // Store certificate on blockchain
  async function storeCertificate() {
    if (!storeFile || !institutionCode || !studentId || !courseCode || !graduationYear) {
      alert("Please fill all fields and upload a certificate")
      return
    }

    setLoading("Storing certificate on blockchain...")
    
    try {
      // Generate certificate ID
      const certId = generateCertificateId(institutionCode, studentId, courseCode, parseInt(graduationYear))
      setCertificateId(certId)
      
      console.log("Starting hash generation for file:", storeFile.name)
      console.log("File size:", storeFile.size, "bytes")
      console.log("File type:", storeFile.type)
      
      // Generate SHA-256 hash
      const documentHash = await generateSHA256Hash(storeFile)
      
      console.log("Generated Certificate ID:", certId)
      console.log("Generated Hash:", documentHash)
      
      // Validate hash
      if (!isValidSHA256Hash(documentHash)) {
        throw new Error("Generated hash is invalid format")
      }
      
      // Store on blockchain
      const result = await certificateService.storeCertificate(certId, documentHash)
      
      if (result.success) {
        setStoreResult({
          success: true,
          certificateId: certId,
          documentHash: documentHash,
          fileName: storeFile.name,
          fileSize: storeFile.size,
          timestamp: new Date().toISOString()
        })
        setStep(2) // Move to verification step
      } else {
        setStoreResult({
          success: false,
          error: result.error,
          certificateId: certId,
          fileName: storeFile.name
        })
      }
      
    } catch (error) {
      console.error("Error storing certificate:", error)
      setStoreResult({
        success: false,
        error: `Storage failed: ${error.message}`,
        fileName: storeFile.name
      })
    }
    
    setLoading("")
  }

  // Verify certificate against blockchain
  async function verifyCertificate() {
    if (!verifyFile || !verifyCertId) {
      alert("Please upload a certificate and enter certificate ID")
      return
    }

    setLoading("Verifying certificate against blockchain...")
    
    try {
      console.log("Starting verification for file:", verifyFile.name)
      console.log("File size:", verifyFile.size, "bytes")
      console.log("File type:", verifyFile.type)
      
      // Generate hash of uploaded file
      const providedHash = await generateSHA256Hash(verifyFile)
      
      console.log("Verifying Certificate ID:", verifyCertId)
      console.log("Provided Hash:", providedHash)
      
      // Validate hash format
      if (!isValidSHA256Hash(providedHash)) {
        throw new Error("Generated hash is invalid format")
      }
      
      // Verify against blockchain
      const result = await certificateService.verifyCertificate(verifyCertId, providedHash)
      
      if (result.success) {
        // Get additional certificate info
        const infoResult = await certificateService.getCertificateInfo(verifyCertId)
        
        setVerifyResult({
          success: true,
          isValid: result.isValid,
          certificateId: verifyCertId,
          providedHash: providedHash,
          fileName: verifyFile.name,
          fileSize: verifyFile.size,
          timestamp: new Date().toISOString(),
          certificateInfo: infoResult.success ? infoResult.data : null
        })
      } else {
        setVerifyResult({
          success: false,
          error: result.error,
          certificateId: verifyCertId,
          fileName: verifyFile.name
        })
      }
      
      setStep(3) // Move to results step
      
    } catch (error) {
      console.error("Error verifying certificate:", error)
      setVerifyResult({
        success: false,
        error: `Verification failed: ${error.message}`,
        certificateId: verifyCertId,
        fileName: verifyFile.name
      })
      setStep(3)
    }
    
    setLoading("")
  }

  return (
    <div className="certificate-section">
      <div className="container">
        <h2>🏛️ Certificate Verification System</h2>
        <p className="subtitle">Secure, tamper-proof certificate storage and verification on Internet Computer blockchain</p>
        
        {/* Step Indicator */}
        <div className="step-indicator">
          <div className={`step ${step >= 1 ? 'active' : ''}`}>
            <span className="step-number">1</span>
            <span className="step-label">Store Certificate</span>
          </div>
          <div className={`step ${step >= 2 ? 'active' : ''}`}>
            <span className="step-number">2</span>
            <span className="step-label">Verify Certificate</span>
          </div>
          <div className={`step ${step >= 3 ? 'active' : ''}`}>
            <span className="step-number">3</span>
            <span className="step-label">Results</span>
          </div>
        </div>

        {/* Step 1: Store Certificate */}
        {step === 1 && (
          <div className="step-content">
            <h3>📥 Store Certificate on Blockchain</h3>
            <div className="form-section">
              {/* Certificate Details Form */}
              <div className="form-grid">
                <div className="form-group">
                  <label>Institution Code</label>
                  <input
                    type="text"
                    placeholder="e.g., MIT, HARVARD, JCE"
                    value={institutionCode}
                    onChange={(e) => setInstitutionCode(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Student ID</label>
                  <input
                    type="text"
                    placeholder="e.g., 12345, S001"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Course Code</label>
                  <input
                    type="text"
                    placeholder="e.g., CS, MBA, MECH"
                    value={courseCode}
                    onChange={(e) => setCourseCode(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Graduation Year</label>
                  <input
                    type="number"
                    placeholder="e.g., 2024"
                    min="1900"
                    max="2030"
                    value={graduationYear}
                    onChange={(e) => setGraduationYear(e.target.value)}
                  />
                </div>
              </div>

              {/* File Upload */}
              <div 
                {...storeDropzone.getRootProps()} 
                className={`dropzone ${storeDropzone.isDragActive ? 'active' : ''}`}
              >
                <input {...storeDropzone.getInputProps()} />
                <div className="dropzone-content">
                  <div className="upload-icon">📄</div>
                  {storeFile ? (
                    <div className="file-info">
                      <p className="file-name">{storeFile.name}</p>
                      <p className="file-size">{(storeFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <p>Drop certificate here or click to upload</p>
                      <p className="file-types">Supports PDF, PNG, JPEG</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Preview Certificate ID */}
              {institutionCode && studentId && courseCode && graduationYear && (
                <div className="preview-id">
                  <strong>Certificate ID Preview:</strong>
                  <code>{generateCertificateId(institutionCode, studentId, courseCode, parseInt(graduationYear))}</code>
                </div>
              )}

              <button 
                className="btn primary"
                onClick={storeCertificate}
                disabled={!storeFile || loading}
              >
                {loading || "🔐 Store on Blockchain"}
              </button>
            </div>

            {/* Store Result */}
            {storeResult && (
              <div className={`result-card ${storeResult.success ? 'success' : 'error'}`}>
                <h4>{storeResult.success ? '✅ Certificate Stored Successfully!' : '❌ Storage Failed'}</h4>
                {storeResult.success ? (
                  <div className="result-details">
                    <p><strong>Certificate ID:</strong> <code>{storeResult.certificateId}</code></p>
                    <p><strong>Document Hash:</strong> <code>{storeResult.documentHash}</code></p>
                    <p><strong>File:</strong> {storeResult.fileName} ({(storeResult.fileSize / 1024).toFixed(1)} KB)</p>
                    <p><strong>Stored:</strong> {new Date(storeResult.timestamp).toLocaleString()}</p>
                    <div className="next-step">
                      <p>🎉 Your certificate is now permanently stored on the blockchain!</p>
                      <button className="btn secondary" onClick={() => setStep(2)}>
                        Proceed to Verification
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="error-details">
                    <p><strong>Error:</strong> {storeResult.error}</p>
                    <p><strong>File:</strong> {storeResult.fileName}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Verify Certificate */}
        {step === 2 && (
          <div className="step-content">
            <h3>🔍 Verify Certificate</h3>
            <div className="form-section">
              <div className="form-group">
                <label>Certificate ID</label>
                <input
                  type="text"
                  placeholder="Enter certificate ID to verify"
                  value={verifyCertId}
                  onChange={(e) => setVerifyCertId(e.target.value)}
                />
              </div>

              <div 
                {...verifyDropzone.getRootProps()} 
                className={`dropzone ${verifyDropzone.isDragActive ? 'active' : ''}`}
              >
                <input {...verifyDropzone.getInputProps()} />
                <div className="dropzone-content">
                  <div className="upload-icon">🔍</div>
                  {verifyFile ? (
                    <div className="file-info">
                      <p className="file-name">{verifyFile.name}</p>
                      <p className="file-size">{(verifyFile.size / 1024).toFixed(1)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <p>Drop certificate to verify or click to upload</p>
                      <p className="file-types">Supports PDF, PNG, JPEG</p>
                    </div>
                  )}
                </div>
              </div>

              <button 
                className="btn primary"
                onClick={verifyCertificate}
                disabled={!verifyFile || !verifyCertId || loading}
              >
                {loading || "🔐 Verify Against Blockchain"}
              </button>
            </div>

            <div className="navigation-buttons">
              <button className="btn secondary" onClick={() => setStep(1)}>
                ← Back to Storage
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Results */}
        {step === 3 && verifyResult && (
          <div className="step-content">
            <h3>📋 Verification Results</h3>
            
            <div className={`result-card ${verifyResult.success && verifyResult.isValid ? 'success' : 'error'}`}>
              {verifyResult.success ? (
                <>
                  <h4>
                    {verifyResult.isValid ? '✅ Certificate VERIFIED' : '❌ Certificate INVALID'}
                  </h4>
                  <div className="result-details">
                    <p><strong>Certificate ID:</strong> <code>{verifyResult.certificateId}</code></p>
                    <p><strong>Document Hash:</strong> <code>{verifyResult.providedHash}</code></p>
                    <p><strong>File:</strong> {verifyResult.fileName} ({(verifyResult.fileSize / 1024).toFixed(1)} KB)</p>
                    <p><strong>Verified:</strong> {new Date(verifyResult.timestamp).toLocaleString()}</p>
                    
                    {verifyResult.certificateInfo && (
                      <div className="certificate-info">
                        <h5>📜 Certificate Information</h5>
                        <p><strong>Issuing Institution:</strong> {verifyResult.certificateInfo.issuingInstitution.toString()}</p>
                        <p><strong>Issue Date:</strong> {formatTimestamp(verifyResult.certificateInfo.issueTimestamp)}</p>
                      </div>
                    )}

                    <div className="verification-status">
                      {verifyResult.isValid ? (
                        <p className="success-message">
                          🎉 This certificate is authentic and matches the official record on the blockchain!
                        </p>
                      ) : (
                        <p className="error-message">
                          ⚠️ This certificate does not match the official record. It may be tampered with or fraudulent.
                        </p>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h4>❌ Verification Failed</h4>
                  <div className="error-details">
                    <p><strong>Error:</strong> {verifyResult.error}</p>
                    <p><strong>Certificate ID:</strong> {verifyResult.certificateId}</p>
                    <p><strong>File:</strong> {verifyResult.fileName}</p>
                  </div>
                </>
              )}
            </div>

            <div className="navigation-buttons">
              <button className="btn secondary" onClick={() => { setStep(2); setVerifyResult(null); }}>
                ← Verify Another
              </button>
              <button className="btn secondary" onClick={() => { setStep(1); setStoreResult(null); setVerifyResult(null); }}>
                🏠 Start Over
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <div className="spinner"></div>
              <p>{loading}</p>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        .certificate-section {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 2rem 0;
        }

        .container {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.1);
        }

        h2 {
          text-align: center;
          color: #333;
          margin-bottom: 0.5rem;
          font-size: 2.5rem;
        }

        .subtitle {
          text-align: center;
          color: #666;
          margin-bottom: 3rem;
          font-size: 1.1rem;
        }

        .step-indicator {
          display: flex;
          justify-content: center;
          margin-bottom: 3rem;
          position: relative;
        }

        .step {
          display: flex;
          flex-direction: column;
          align-items: center;
          margin: 0 2rem;
          position: relative;
        }

        .step-number {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: #e0e0e0;
          color: #999;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          margin-bottom: 0.5rem;
          transition: all 0.3s ease;
        }

        .step.active .step-number {
          background: #667eea;
          color: white;
        }

        .step-label {
          font-size: 0.9rem;
          color: #666;
          text-align: center;
        }

        .step.active .step-label {
          color: #333;
          font-weight: 600;
        }

        .form-section {
          margin-bottom: 2rem;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group label {
          font-weight: 600;
          margin-bottom: 0.5rem;
          color: #333;
        }

        .form-group input {
          padding: 0.75rem;
          border: 2px solid #e0e0e0;
          border-radius: 8px;
          font-size: 1rem;
          transition: border-color 0.3s ease;
        }

        .form-group input:focus {
          outline: none;
          border-color: #667eea;
        }

        .dropzone {
          border: 3px dashed #e0e0e0;
          border-radius: 12px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-bottom: 1rem;
        }

        .dropzone.active {
          border-color: #667eea;
          background: #f8f9ff;
        }

        .dropzone-content {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .upload-icon {
          font-size: 3rem;
          margin-bottom: 1rem;
        }

        .file-info {
          padding: 1rem;
          background: #f8f9ff;
          border-radius: 8px;
          border: 2px solid #667eea;
        }

        .file-name {
          font-weight: 600;
          color: #333;
          margin-bottom: 0.25rem;
        }

        .file-size {
          color: #666;
          font-size: 0.9rem;
        }

        .file-types {
          color: #999;
          font-size: 0.9rem;
        }

        .preview-id {
          background: #f8f9ff;
          padding: 1rem;
          border-radius: 8px;
          margin-bottom: 1rem;
        }

        .preview-id code {
          background: #e8f2ff;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
        }

        .btn {
          padding: 0.75rem 2rem;
          border: none;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin: 0.5rem;
        }

        .btn.primary {
          background: #667eea;
          color: white;
        }

        .btn.primary:hover:not(:disabled) {
          background: #5a6fd8;
          transform: translateY(-2px);
        }

        .btn.secondary {
          background: #f0f0f0;
          color: #333;
        }

        .btn.secondary:hover {
          background: #e0e0e0;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .result-card {
          padding: 2rem;
          border-radius: 12px;
          margin-top: 2rem;
        }

        .result-card.success {
          background: #f0f9f4;
          border: 2px solid #10b981;
        }

        .result-card.error {
          background: #fef2f2;
          border: 2px solid #ef4444;
        }

        .result-card h4 {
          margin-bottom: 1rem;
          font-size: 1.5rem;
        }

        .result-details p {
          margin-bottom: 0.5rem;
        }

        .result-details code {
          background: rgba(0,0,0,0.1);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: 'Courier New', monospace;
          word-break: break-all;
        }

        .certificate-info {
          background: rgba(0,0,0,0.05);
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
        }

        .certificate-info h5 {
          margin-bottom: 0.5rem;
        }

        .success-message {
          color: #10b981;
          font-weight: 600;
          padding: 1rem;
          background: rgba(16, 185, 129, 0.1);
          border-radius: 8px;
          margin-top: 1rem;
        }

        .error-message {
          color: #ef4444;
          font-weight: 600;
          padding: 1rem;
          background: rgba(239, 68, 68, 0.1);
          border-radius: 8px;
          margin-top: 1rem;
        }

        .navigation-buttons {
          display: flex;
          justify-content: center;
          margin-top: 2rem;
        }

        .loading-overlay {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: rgba(0,0,0,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }

        .loading-spinner {
          background: white;
          padding: 2rem;
          border-radius: 12px;
          text-align: center;
        }

        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #667eea;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto 1rem;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          .container {
            margin: 1rem;
            padding: 1rem;
          }
          
          .step {
            margin: 0 1rem;
          }
        }
      `}</style>
    </div>
  )
}

export default CertificateSection
