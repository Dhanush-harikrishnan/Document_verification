import { useState } from "react"
import { useDropzone } from "react-dropzone"
import { certificateService } from "../service/certificate-service-simple"
import { 
  generateSHA256Hash, 
  formatTimestamp,
  isValidCertificateFile,
  isValidSHA256Hash 
} from "../utils/certificate"

export const VerificationSection = () => {
  const [loading, setLoading] = useState("")
  const [verifyFile, setVerifyFile] = useState(null)
  const [verifyCertId, setVerifyCertId] = useState("")
  const [verifyResult, setVerifyResult] = useState(null)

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
          setVerifyResult(null) // Clear previous results
        } else {
          alert("Please upload a valid certificate file (PDF, PNG, or JPEG)")
        }
      }
    }
  })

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
          certificateInfo: infoResult.success ? infoResult.data : null,
          message: result.message
        })
      } else {
        setVerifyResult({
          success: false,
          error: result.error,
          certificateId: verifyCertId,
          fileName: verifyFile.name
        })
      }
      
    } catch (error) {
      console.error("Error verifying certificate:", error)
      setVerifyResult({
        success: false,
        error: `Verification failed: ${error.message}`,
        certificateId: verifyCertId,
        fileName: verifyFile.name
      })
    }
    
    setLoading("")
  }

  const clearForm = () => {
    setVerifyFile(null)
    setVerifyCertId("")
    setVerifyResult(null)
  }

  return (
    <div className="verification-section">
      <div className="section-header">
        <h2>🔍 Verify Certificate</h2>
        <p>Verify the authenticity of any certificate stored on the blockchain</p>
      </div>

      <div className="verification-form">
        {/* Certificate ID Input */}
        <div className="form-group">
          <label>Certificate ID</label>
          <input
            type="text"
            value={verifyCertId}
            onChange={(e) => setVerifyCertId(e.target.value.trim())}
            placeholder="Enter the certificate ID (e.g., RMK-2021001-CSE-2024)"
            className="cert-id-input"
          />
          <small className="help-text">
            The certificate ID is provided when a certificate is uploaded to the blockchain
          </small>
        </div>

        {/* Certificate Upload */}
        <div className="form-group">
          <label>Certificate Document</label>
          <div 
            {...verifyDropzone.getRootProps()} 
            className={`dropzone ${verifyDropzone.isDragActive ? 'active' : ''} ${verifyFile ? 'has-file' : ''}`}
          >
            <input {...verifyDropzone.getInputProps()} />
            {verifyFile ? (
              <div className="file-info">
                <span className="file-icon">📄</span>
                <div className="file-details">
                  <p><strong>{verifyFile.name}</strong></p>
                  <p>{(verifyFile.size / 1024).toFixed(1)} KB</p>
                </div>
                <button 
                  className="remove-file"
                  onClick={(e) => {
                    e.stopPropagation()
                    setVerifyFile(null)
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

        {/* Action Buttons */}
        <div className="action-buttons">
          <button 
            className="btn primary large"
            onClick={verifyCertificate}
            disabled={loading || !verifyFile || !verifyCertId}
          >
            {loading ? "⏳ Verifying..." : "🔐 Verify Certificate"}
          </button>
          
          {(verifyFile || verifyCertId || verifyResult) && (
            <button 
              className="btn secondary"
              onClick={clearForm}
              disabled={loading}
            >
              🗑️ Clear Form
            </button>
          )}
        </div>

        {/* Verification Results */}
        {verifyResult && (
          <div className="verification-results">
            <div className={`result-card ${verifyResult.success && verifyResult.isValid ? 'success' : 'error'}`}>
              {verifyResult.success ? (
                <>
                  <h4>
                    {verifyResult.isValid ? '✅ Certificate VERIFIED' : '❌ Certificate INVALID'}
                  </h4>
                  <div className="result-details">
                    <div className="detail-row">
                      <span className="label">Certificate ID:</span>
                      <code className="value">{verifyResult.certificateId}</code>
                    </div>
                    <div className="detail-row">
                      <span className="label">Document Hash:</span>
                      <code className="value hash">{verifyResult.providedHash}</code>
                    </div>
                    <div className="detail-row">
                      <span className="label">File:</span>
                      <span className="value">{verifyResult.fileName} ({(verifyResult.fileSize / 1024).toFixed(1)} KB)</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Verified:</span>
                      <span className="value">{new Date(verifyResult.timestamp).toLocaleString()}</span>
                    </div>
                    
                    {verifyResult.certificateInfo && (
                      <div className="certificate-info">
                        <h5>📜 Certificate Information</h5>
                        <div className="detail-row">
                          <span className="label">Issuing Institution:</span>
                          <span className="value">{verifyResult.certificateInfo.issuingInstitution}</span>
                        </div>
                        <div className="detail-row">
                          <span className="label">Issue Date:</span>
                          <span className="value">{formatTimestamp(verifyResult.certificateInfo.issueTimestamp)}</span>
                        </div>
                      </div>
                    )}

                    <div className="verification-status">
                      {verifyResult.isValid ? (
                        <div className="success-message">
                          <p className="status-icon">🎉</p>
                          <div>
                            <p><strong>Certificate is Authentic!</strong></p>
                            <p>This certificate matches the official record stored on the blockchain. The document has not been tampered with.</p>
                          </div>
                        </div>
                      ) : (
                        <div className="error-message">
                          <p className="status-icon">⚠️</p>
                          <div>
                            <p><strong>Certificate is Invalid!</strong></p>
                            <p>{verifyResult.message || "This certificate does not match the official record. It may be tampered with, fraudulent, or the wrong file."}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <h4>❌ Verification Failed</h4>
                  <div className="error-details">
                    <div className="detail-row">
                      <span className="label">Error:</span>
                      <span className="value error-text">{verifyResult.error}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Certificate ID:</span>
                      <span className="value">{verifyResult.certificateId}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">File:</span>
                      <span className="value">{verifyResult.fileName}</span>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Information Panel */}
        <div className="info-panel">
          <h3>ℹ️ How Verification Works</h3>
          <div className="info-steps">
            <div className="step">
              <span className="step-number">1</span>
              <div className="step-content">
                <h4>Enter Certificate ID</h4>
                <p>Provide the unique certificate identifier given during upload</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">2</span>
              <div className="step-content">
                <h4>Upload Document</h4>
                <p>Upload the certificate file you want to verify</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">3</span>
              <div className="step-content">
                <h4>Blockchain Verification</h4>
                <p>The system generates a hash of your file and compares it with the hash stored on the blockchain</p>
              </div>
            </div>
            <div className="step">
              <span className="step-number">4</span>
              <div className="step-content">
                <h4>Get Results</h4>
                <p>Receive instant verification results showing if the certificate is authentic</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .verification-section {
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

        .verification-form {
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

        .cert-id-input {
          width: 100%;
          padding: 0.75rem;
          border: 1px solid #dee2e6;
          border-radius: 5px;
          font-size: 1rem;
          font-family: monospace;
        }

        .cert-id-input:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
        }

        .help-text {
          display: block;
          margin-top: 0.25rem;
          color: #6c757d;
          font-size: 0.875rem;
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

        .action-buttons {
          display: flex;
          gap: 1rem;
          margin-bottom: 2rem;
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
          flex: 1;
        }

        .btn.primary:hover:not(:disabled) {
          background: #0056b3;
          transform: translateY(-2px);
        }

        .btn.secondary {
          background: #6c757d;
          color: white;
        }

        .btn.secondary:hover:not(:disabled) {
          background: #545b62;
        }

        .btn.large {
          padding: 1rem 2rem;
          font-size: 1.1rem;
        }

        .btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
          transform: none;
        }

        .verification-results {
          margin-bottom: 2rem;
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

        .result-details {
          margin-top: 1rem;
        }

        .detail-row {
          display: flex;
          margin-bottom: 0.75rem;
          align-items: flex-start;
          gap: 1rem;
        }

        .detail-row .label {
          font-weight: 600;
          min-width: 140px;
          color: #495057;
        }

        .detail-row .value {
          flex: 1;
          word-break: break-word;
        }

        .detail-row code.value {
          background: rgba(0,0,0,0.1);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-family: monospace;
          font-size: 0.9rem;
        }

        .detail-row .hash {
          font-size: 0.8rem;
          word-break: break-all;
        }

        .certificate-info {
          background: rgba(0,0,0,0.05);
          padding: 1rem;
          border-radius: 8px;
          margin: 1rem 0;
        }

        .certificate-info h5 {
          margin: 0 0 1rem 0;
          color: #495057;
        }

        .verification-status {
          margin-top: 1.5rem;
          padding: 1rem;
          border-radius: 8px;
        }

        .success-message {
          background: rgba(40,167,69,0.1);
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .error-message {
          background: rgba(220,53,69,0.1);
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .status-icon {
          font-size: 1.5rem;
          margin: 0;
        }

        .success-message p, .error-message p {
          margin: 0.25rem 0;
        }

        .error-details .error-text {
          color: #721c24;
        }

        .info-panel {
          background: #f8f9fa;
          padding: 1.5rem;
          border-radius: 10px;
          margin-top: 2rem;
        }

        .info-panel h3 {
          margin: 0 0 1.5rem 0;
          color: #495057;
        }

        .info-steps {
          display: grid;
          gap: 1rem;
        }

        .step {
          display: flex;
          gap: 1rem;
          align-items: flex-start;
        }

        .step-number {
          background: #007bff;
          color: white;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
          flex-shrink: 0;
        }

        .step-content h4 {
          margin: 0 0 0.25rem 0;
          color: #333;
          font-size: 1rem;
        }

        .step-content p {
          margin: 0;
          color: #666;
          font-size: 0.9rem;
        }

        @media (max-width: 768px) {
          .verification-section {
            padding: 1rem;
          }

          .dropzone {
            padding: 1.5rem;
          }

          .action-buttons {
            flex-direction: column;
          }

          .detail-row {
            flex-direction: column;
            gap: 0.25rem;
          }

          .detail-row .label {
            min-width: auto;
          }

          .verification-status {
            flex-direction: column;
            gap: 0.5rem;
          }
        }
      `}</style>
    </div>
  )
}
