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
          color: #333;
          margin-bottom: 0.5rem;
        }

        .section-header p {
          color: #666;
          margin: 0;
        }

        .auth-required {
          text-align: center;
          padding: 3rem;
          background: #f8f9fa;
          border-radius: 15px;
          border: 2px dashed #dee2e6;
        }

        .auth-message h3 {
          color: #495057;
          margin-bottom: 1rem;
        }

        .auth-message p {
          color: #6c757d;
          margin: 0;
        }

        .upload-form {
          background: white;
          padding: 2rem;
          border-radius: 15px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }

        .form-group {
          margin-bottom: 1.5rem;
        }

        .form-group label {
          display: block;
          margin-bottom: 0.5rem;
          font-weight: 600;
          color: #333;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        .dropzone {
          border: 2px dashed #dee2e6;
          border-radius: 10px;
          padding: 2rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.3s ease;
          background: #f8f9fa;
        }

        .dropzone:hover, .dropzone.active {
          border-color: #007bff;
          background: #e3f2fd;
        }

        .dropzone.has-file {
          background: #e8f5e8;
          border-color: #28a745;
        }

        .dropzone-content .upload-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 1rem;
        }

        .file-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          justify-content: center;
        }

        .file-icon {
          font-size: 2rem;
        }

        .file-details p {
          margin: 0.25rem 0;
        }

        .remove-file {
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 50%;
          width: 24px;
          height: 24px;
          cursor: pointer;
          font-size: 0.8rem;
        }

        .certificate-details {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 10px;
          margin: 1.5rem 0;
        }

        input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #dee2e6;
          border-radius: 5px;
          font-size: 1rem;
        }

        input:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
        }

        .btn {
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s ease;
          text-align: center;
          display: inline-block;
          text-decoration: none;
        }

        .btn.primary {
          background: #007bff;
          color: white;
        }

        .btn.primary:hover:not(:disabled) {
          background: #0056b3;
          transform: translateY(-2px);
        }

        .btn.large {
          padding: 1rem 2rem;
          font-size: 1.1rem;
          width: 100%;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .upload-results {
          margin-top: 2rem;
        }

        .result-card {
          padding: 1.5rem;
          border-radius: 10px;
          border-left: 4px solid;
        }

        .result-card.success {
          background: #d4edda;
          border-color: #28a745;
        }

        .result-card.error {
          background: #f8d7da;
          border-color: #dc3545;
        }

        .result-details p {
          margin: 0.5rem 0;
        }

        .result-details code {
          background: rgba(0,0,0,0.1);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: monospace;
          word-break: break-all;
        }

        .success-message {
          background: rgba(40,167,69,0.1);
          padding: 1rem;
          border-radius: 8px;
          margin-top: 1rem;
        }

        .success-message p {
          margin: 0.5rem 0;
        }

        .error-details {
          color: #721c24;
        }

        @media (max-width: 768px) {
          .upload-section {
            padding: 1rem;
          }

          .form-row {
            grid-template-columns: 1fr;
          }

          .dropzone {
            padding: 1.5rem;
          }

          .file-info {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  )
}
