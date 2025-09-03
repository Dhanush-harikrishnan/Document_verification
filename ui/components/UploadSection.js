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
import authService from "../service/auth-service"

export const UploadSection = () => {
  const [loading, setLoading] = useState("")
  const [storeFile, setStoreFile] = useState(null)
  const [certificateId, setCertificateId] = useState("")
  const [institutionCode, setInstitutionCode] = useState("")
  const [studentId, setStudentId] = useState("")
  const [courseCode, setCourseCode] = useState("")
  const [graduationYear, setGraduationYear] = useState("")
  const [storeResult, setStoreResult] = useState(null)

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
          setStoreResult(null) // Clear previous results
        } else {
          alert("Please upload a valid certificate file (PDF, PNG, or JPEG)")
        }
      }
    }
  })

  // Store certificate on blockchain
  async function storeCertificate() {
    if (!authService.isLoggedIn()) {
      alert("Please login to upload certificates")
      return
    }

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
      console.log("Uploaded by:", authService.getPrincipalText())
      
      // Generate SHA-256 hash
      const documentHash = await generateSHA256Hash(storeFile)
      
      console.log("Generated Certificate ID:", certId)
      console.log("Generated Hash:", documentHash)
      
      // Validate hash
      if (!isValidSHA256Hash(documentHash)) {
        throw new Error("Generated hash is invalid format")
      }
      
      // Store on blockchain with user identity
      const result = await certificateService.storeCertificate(certId, documentHash, {
        uploader: authService.getPrincipalText(),
        institutionCode,
        studentId,
        courseCode,
        graduationYear: parseInt(graduationYear)
      })
      
      if (result.success) {
        setStoreResult({
          success: true,
          certificateId: certId,
          documentHash: documentHash,
          fileName: storeFile.name,
          fileSize: storeFile.size,
          timestamp: new Date().toISOString(),
          uploader: authService.getPrincipalText()
        })
        
        // Clear form
        setStoreFile(null)
        setInstitutionCode("")
        setStudentId("")
        setCourseCode("")
        setGraduationYear("")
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

  return (
    <div className="upload-section">
      <div className="section-header">
        <h2>📤 Upload Certificate</h2>
        <p>Store your certificate securely on the blockchain</p>
      </div>

      {!authService.isLoggedIn() ? (
        <div className="auth-required">
          <div className="auth-message">
            <h3>🔐 Authentication Required</h3>
            <p>Please login with Internet Identity to upload certificates</p>
          </div>
        </div>
      ) : (
        <div className="upload-form">
          {/* Certificate Upload */}
          <div className="form-group">
            <label>Certificate Document</label>
            <div 
              {...storeDropzone.getRootProps()} 
              className={`dropzone ${storeDropzone.isDragActive ? 'active' : ''} ${storeFile ? 'has-file' : ''}`}
            >
              <input {...storeDropzone.getInputProps()} />
              {storeFile ? (
                <div className="file-info">
                  <span className="file-icon">📄</span>
                  <div className="file-details">
                    <p><strong>{storeFile.name}</strong></p>
                    <p>{(storeFile.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <button 
                    className="remove-file"
                    onClick={(e) => {
                      e.stopPropagation()
                      setStoreFile(null)
                    }}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="dropzone-content">
                  <span className="upload-icon">📁</span>
                  <p>Drop certificate here or click to browse</p>
                  <small>Supports PDF, PNG, JPEG files</small>
                </div>
              )}
            </div>
          </div>

          {/* Certificate Details Form */}
          <div className="certificate-details">
            <div className="form-row">
              <div className="form-group">
                <label>Institution Code</label>
                <input
                  type="text"
                  value={institutionCode}
                  onChange={(e) => setInstitutionCode(e.target.value.toUpperCase())}
                  placeholder="e.g., RMK, MIT, ANNA"
                  maxLength={10}
                />
              </div>
              
              <div className="form-group">
                <label>Student ID</label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g., 2021001, ST123456"
                  maxLength={20}
                />
              </div>
            </div>
            
            <div className="form-row">
              <div className="form-group">
                <label>Course Code</label>
                <input
                  type="text"
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value.toUpperCase())}
                  placeholder="e.g., CSE, ECE, MECH"
                  maxLength={10}
                />
              </div>
              
              <div className="form-group">
                <label>Graduation Year</label>
                <input
                  type="number"
                  value={graduationYear}
                  onChange={(e) => setGraduationYear(e.target.value)}
                  placeholder="e.g., 2024"
                  min="1900"
                  max="2100"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            className="btn primary large"
            onClick={storeCertificate}
            disabled={loading || !storeFile || !institutionCode || !studentId || !courseCode || !graduationYear}
          >
            {loading ? "⏳ Storing..." : "🔐 Store Certificate on Blockchain"}
          </button>

          {/* Results */}
          {storeResult && (
            <div className="upload-results">
              <div className={`result-card ${storeResult.success ? 'success' : 'error'}`}>
                {storeResult.success ? (
                  <>
                    <h4>✅ Certificate Stored Successfully!</h4>
                    <div className="result-details">
                      <p><strong>Certificate ID:</strong> <code>{storeResult.certificateId}</code></p>
                      <p><strong>Document Hash:</strong> <code>{storeResult.documentHash}</code></p>
                      <p><strong>File:</strong> {storeResult.fileName} ({(storeResult.fileSize / 1024).toFixed(1)} KB)</p>
                      <p><strong>Uploaded by:</strong> {storeResult.uploader}</p>
                      <p><strong>Timestamp:</strong> {new Date(storeResult.timestamp).toLocaleString()}</p>
                    </div>
                    <div className="success-message">
                      <p>🎉 Your certificate has been securely stored on the Internet Computer blockchain!</p>
                      <p>Share the <strong>Certificate ID</strong> above for verification purposes.</p>
                    </div>
                  </>
                ) : (
                  <>
                    <h4>❌ Upload Failed</h4>
                    <div className="error-details">
                      <p><strong>Error:</strong> {storeResult.error}</p>
                      <p><strong>File:</strong> {storeResult.fileName}</p>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <style jsx>{`
        .upload-section {
          max-width: 800px;
          margin: 0 auto;
          padding: 2rem;
        }

        .section-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .section-header h2 {
          color: var(--text-primary);
          margin-bottom: 0.5rem;
          font-weight: 700;
          font-size: 2rem;
        }

        .section-header p {
          color: var(--text-secondary);
          margin: 0;
          font-size: 1.1rem;
        }

        .auth-required {
          text-align: center;
          padding: 3rem;
          background: var(--glass-background);
          backdrop-filter: blur(12px);
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-soft);
        }

        .auth-message h3 {
          color: var(--text-primary);
          margin-bottom: 1rem;
          font-weight: 600;
        }

        .auth-message p {
          color: var(--text-secondary);
          margin: 0;
        }

        .upload-form {
          background: var(--glass-background);
          backdrop-filter: blur(12px);
          padding: 2rem;
          border-radius: 20px;
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-soft);
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: var(--text-primary);
          font-size: 0.95rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .dropzone {
          border: 2px dashed var(--accent-color);
          border-radius: 15px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: var(--input-background);
          backdrop-filter: blur(8px);
        }

        .dropzone:hover, .dropzone.active {
          border-color: var(--primary-color);
          background: rgba(var(--primary-rgb), 0.1);
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(var(--primary-rgb), 0.15);
        }

        .dropzone.has-file {
          background: rgba(var(--success-rgb), 0.1);
          border-color: var(--success-color);
        }

        .dropzone-content .upload-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
          color: var(--accent-color);
        }

        .dropzone-content p {
          color: var(--text-primary);
          font-weight: 500;
          margin-bottom: 0.5rem;
        }

        .dropzone-content small {
          color: var(--text-secondary);
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          justify-content: center;
        }

        .file-icon {
          font-size: 2rem;
          color: var(--success-color);
        }

        .file-details p {
          margin: 0.25rem 0;
          color: var(--text-primary);
        }

        .remove-file {
          background: var(--error-color);
          color: white;
          border: none;
          border-radius: 50%;
          width: 28px;
          height: 28px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 0.2s ease;
        }

        .remove-file:hover {
          background: var(--error-hover);
          transform: scale(1.1);
        }

        .certificate-details {
          background: var(--input-background);
          backdrop-filter: blur(8px);
          padding: 1.5rem;
          border-radius: 15px;
          margin: 1.5rem 0;
          border: 1px solid var(--border-color);
        }

        input {
          width: 100%;
          padding: 0.75rem 1rem;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          font-size: 1rem;
          background: var(--input-background);
          color: var(--text-primary);
          transition: all 0.3s ease;
          backdrop-filter: blur(8px);
        }

        input:focus {
          outline: none;
          border-color: var(--primary-color);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
          background: rgba(var(--background-rgb), 0.8);
        }

        input::placeholder {
          color: var(--text-muted);
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          text-align: center;
          display: inline-block;
          text-decoration: none;
          font-family: var(--font-primary);
          position: relative;
          overflow: hidden;
        }

        .btn::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
          transition: left 0.5s;
        }

        .btn:hover::before {
          left: 100%;
        }

        .btn.primary {
          background: var(--gradient-primary);
          color: white;
          box-shadow: var(--shadow-primary);
        }

        .btn.primary:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: var(--shadow-primary-hover);
        }

        .btn.large {
          padding: 1rem 2rem;
          font-size: 1.1rem;
          width: 100%;
          border-radius: 15px;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .btn:disabled::before {
          display: none;
        }

        .upload-results {
          margin-top: 2rem;
        }

        .result-card {
          padding: 1.5rem;
          border-radius: 15px;
          border-left: 4px solid;
          background: var(--glass-background);
          backdrop-filter: blur(12px);
          border: 1px solid var(--border-color);
          box-shadow: var(--shadow-soft);
        }

        .result-card.success {
          border-left-color: var(--success-color);
          background: rgba(var(--success-rgb), 0.1);
        }

        .result-card.error {
          border-left-color: var(--error-color);
          background: rgba(var(--error-rgb), 0.1);
        }

        .result-card h4 {
          color: var(--text-primary);
          margin-bottom: 1rem;
          font-weight: 600;
        }

        .result-details p {
          margin: 0.5rem 0;
          color: var(--text-primary);
        }

        .result-details strong {
          color: var(--text-primary);
        }

        .result-details code {
          background: rgba(var(--accent-rgb), 0.2);
          padding: 0.25rem 0.5rem;
          border-radius: 6px;
          font-family: var(--font-mono);
          word-break: break-all;
          color: var(--accent-color);
          border: 1px solid rgba(var(--accent-rgb), 0.3);
        }

        .success-message {
          background: rgba(var(--success-rgb), 0.15);
          padding: 1rem;
          border-radius: 12px;
          margin-top: 1rem;
          border: 1px solid rgba(var(--success-rgb), 0.3);
        }

        .success-message p {
          margin: 0.5rem 0;
          color: var(--text-primary);
        }

        .error-details {
          color: var(--error-color);
        }

        @media (max-width: 768px) {
          .upload-section {
            padding: 1rem;
          }

          .section-header h2 {
            font-size: 1.75rem;
          }

          .upload-form {
            padding: 1.5rem;
          }

          .form-row {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .dropzone {
            padding: 1.5rem;
          }

          .dropzone-content .upload-icon {
            font-size: 2.5rem;
          }

          .file-info {
            flex-direction: column;
            gap: 0.5rem;
          }

          .certificate-details {
            padding: 1rem;
          }

          .btn.large {
            padding: 0.875rem 1.5rem;
            font-size: 1rem;
          }
        }

        @media (max-width: 480px) {
          .upload-section {
            padding: 0.5rem;
          }

          .section-header {
            margin-bottom: 1.5rem;
          }

          .section-header h2 {
            font-size: 1.5rem;
          }

          .upload-form {
            padding: 1rem;
          }

          .dropzone {
            padding: 1rem;
          }

          .result-card {
            padding: 1rem;
          }
        }
      `}</style>
    </div>
  )
}
