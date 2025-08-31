/* eslint-disable @next/next/no-img-element */
import { useState } from "react"
import { resizeImage, fileToCanisterBinaryStoreFormat } from "../utils/image"
import { debugFileComparison } from "../utils/debug"
import { useDropzone } from "react-dropzone"
import { makeImageActor } from "../service/actor-locator"
import { verifyImagesAreSame } from "../service/image-service"
import { useImageObject } from "../hooks/useImageObject"

const ImageMaxWidth = 2048

export const ImageSection = () => {
  const [originalFile, setOriginalFile] = useState(null)
  const [verifyFile, setVerifyFile] = useState(null)
  const [originalImageId, setOriginalImageId] = useState(null)
  const [loading, setLoading] = useState("")
  const [verifyResult, setVerifyResult] = useState(null)
  const [step, setStep] = useState(1) // 1: upload original, 2: upload verify, 3: results

  const originalImgSrc = useImageObject(originalImageId)

  const originalDropzone = useDropzone({
    maxFiles: 1,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "application/pdf": [".pdf"]
    },
    onDrop: async acceptedFiles => {
      if (acceptedFiles.length > 0) {
        try {
          const firstFile = acceptedFiles[0]
          setLoading("Processing original document...")
          
          // For verification purposes, store the original file without compression
          setOriginalFile(firstFile)
          
          setLoading("")
          setStep(2)
        } catch (error) {
          console.error(error)
          setLoading("")
        }
      }
    }
  })

  const verifyDropzone = useDropzone({
    maxFiles: 1,
    accept: {
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"],
      "application/pdf": [".pdf"]
    },
    onDrop: async acceptedFiles => {
      if (acceptedFiles.length > 0) {
        try {
          const firstFile = acceptedFiles[0]
          
          // Store original file without compression for accurate verification
          setVerifyFile(firstFile)
        } catch (error) {
          console.error(error)
        }
      }
    }
  })

  async function uploadOriginalDocument() {
    if (!originalFile) return
    
    setLoading("Uploading to blockchain...")
    try {
      // For storage, we can resize images to save space
      let fileToStore = originalFile
      if (originalFile.type.startsWith('image/')) {
        fileToStore = await resizeImage(originalFile, ImageMaxWidth)
      }
      
      const fileArray = await fileToCanisterBinaryStoreFormat(fileToStore)
      const imageActor = makeImageActor()
      const newImageId = await imageActor.create(fileArray)
      setOriginalImageId(newImageId)
      setLoading("")
    } catch (error) {
      console.error(error)
      setLoading("Upload failed. Please try again.")
    }
  }

  async function testConnection() {
    try {
      console.log("Testing connection to IC...")
      const actor = makeImageActor()
      console.log("Actor created successfully")
      
      // Try a simple call to test connection
      const testResult = await actor.verifyImage([1, 2, 3], [1, 2, 3])
      console.log("Connection test successful, result:", testResult)
      return true
    } catch (error) {
      console.error("Connection test failed:", error)
      return false
    }
  }

  async function verifyDocuments() {
    if (!originalFile || !verifyFile) {
      setVerifyResult({ 
        success: false, 
        message: "Please upload both documents.",
        originalName: "Not uploaded",
        verifyName: "Not uploaded",
        timestamp: new Date().toISOString(),
        originalSize: 0,
        verifySize: 0,
        frontendMatch: false
      })
      return
    }
    
    setLoading("Verifying documents using SHA256...")
    setStep(3)
    
    // Test connection first
    console.log("=== CONNECTION TEST ===")
    const isConnected = await testConnection()
    if (!isConnected) {
      setVerifyResult({
        success: false,
        message: "Cannot connect to Internet Computer. Please check if DFX is running.",
        timestamp: new Date().toISOString(),
        originalName: originalFile.name,
        verifyName: verifyFile.name,
        originalSize: 0,
        verifySize: 0,
        frontendMatch: false,
        error: "Connection to IC failed"
      })
      setLoading("")
      return
    }
    
    try {
      console.log("=== VERIFICATION START ===")
      console.log("Original file:", originalFile.name, originalFile.size, "bytes")
      console.log("Verify file:", verifyFile.name, verifyFile.size, "bytes")
      
      // Debug: Compare files at JavaScript level first
      console.log("=== FRONTEND DEBUG ===")
      let frontendResult = false
      try {
        // For debugging: check if they are the exact same file object
        console.log("Are they the same file object?", originalFile === verifyFile)
        console.log("File names match?", originalFile.name === verifyFile.name)
        console.log("File sizes match?", originalFile.size === verifyFile.size)
        console.log("File types match?", originalFile.type === verifyFile.type)
        
        frontendResult = await debugFileComparison(originalFile, verifyFile)
        console.log("Frontend comparison result:", frontendResult)
      } catch (frontendError) {
        console.error("Frontend comparison error:", frontendError)
      }
      
      // Use original files without compression for accurate verification
      console.log("=== CONVERTING TO BYTE ARRAYS ===")
      const fileArray1 = await fileToCanisterBinaryStoreFormat(originalFile)
      const fileArray2 = await fileToCanisterBinaryStoreFormat(verifyFile)
      
      console.log("=== BACKEND COMPARISON ===")
      console.log("File 1 size:", fileArray1.length)
      console.log("File 2 size:", fileArray2.length)
      console.log("First 10 bytes of file 1:", fileArray1.slice(0, 10))
      console.log("First 10 bytes of file 2:", fileArray2.slice(0, 10))
      
      let isSame = false
      try {
        isSame = await verifyImagesAreSame(fileArray1, fileArray2)
        console.log("Backend verification result:", isSame)
      } catch (backendError) {
        console.error("Backend verification error:", backendError)
        throw new Error("Backend verification failed: " + backendError.message)
      }
      
      setVerifyResult({
        success: isSame,
        message: isSame 
          ? "✅ Documents are IDENTICAL" 
          : "❌ Documents are DIFFERENT",
        timestamp: new Date().toISOString(),
        originalName: originalFile.name,
        verifyName: verifyFile.name,
        originalSize: fileArray1.length,
        verifySize: fileArray2.length,
        frontendMatch: frontendResult
      })
      setLoading("")
      
    } catch (error) {
      console.error("=== VERIFICATION ERROR ===", error)
      setVerifyResult({
        success: false,
        message: "Verification failed: " + (error.message || "Unknown error"),
        timestamp: new Date().toISOString(),
        originalName: originalFile ? originalFile.name : "Unknown",
        verifyName: verifyFile ? verifyFile.name : "Unknown",
        originalSize: 0,
        verifySize: 0,
        frontendMatch: false,
        error: error.message
      })
      setLoading("")
    }
  }

  function resetProcess() {
    setOriginalFile(null)
    setVerifyFile(null)
    setOriginalImageId(null)
    setVerifyResult(null)
    setStep(1)
    setLoading("")
  }

  return (
    <div className="verification-container">
      {/* Progress Indicator */}
      <div className="progress-bar">
        <div className={`step ${step >= 1 ? 'active' : ''}`}>
          <span className="step-number">1</span>
          <span className="step-label">Upload Original</span>
        </div>
        <div className={`step ${step >= 2 ? 'active' : ''}`}>
          <span className="step-number">2</span>
          <span className="step-label">Upload Verify</span>
        </div>
        <div className={`step ${step >= 3 ? 'active' : ''}`}>
          <span className="step-number">3</span>
          <span className="step-label">Results</span>
        </div>
      </div>

      {/* Step 1: Upload Original Document */}
      {step === 1 && (
        <div className="upload-section">
          <h2>📄 Upload Original Document</h2>
          <p>Upload the original document that you want to verify later</p>
          
          <div {...originalDropzone.getRootProps()} className="dropzone">
            <input {...originalDropzone.getInputProps()} />
            <div className="dropzone-content">
              <div className="upload-icon">📁</div>
              <p>Drop your document here or click to browse</p>
              <span className="file-types">Supports: JPG, PNG, PDF</span>
            </div>
          </div>
          
          {originalFile && (
            <div className="file-preview">
              <div className="file-info">
                <span className="file-name">📎 {originalFile.name}</span>
                <span className="file-size">{(originalFile.size / 1024).toFixed(1)} KB</span>
              </div>
              <button onClick={uploadOriginalDocument} className="btn btn-primary">
                Store on Blockchain
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 2: Upload Verification Document */}
      {step === 2 && (
        <div className="upload-section">
          <h2>🔍 Upload Document to Verify</h2>
          <p>Upload the document you want to verify against the original</p>
          
          {originalImageId && (
            <div className="original-stored">
              <div className="success-badge">✅ Original document stored on blockchain</div>
              <div className="blockchain-info">
                <span>Document ID: {originalImageId}</span>
              </div>
            </div>
          )}
          
          <div {...verifyDropzone.getRootProps()} className="dropzone">
            <input {...verifyDropzone.getInputProps()} />
            <div className="dropzone-content">
              <div className="upload-icon">🔍</div>
              <p>Drop verification document here or click to browse</p>
              <span className="file-types">Supports: JPG, PNG, PDF</span>
            </div>
          </div>
          
          {verifyFile && (
            <div className="file-preview">
              <div className="file-info">
                <span className="file-name">📎 {verifyFile.name}</span>
                <span className="file-size">{(verifyFile.size / 1024).toFixed(1)} KB</span>
              </div>
              <button onClick={verifyDocuments} className="btn btn-primary">
                🔐 Verify Documents
              </button>
            </div>
          )}
          
          <button onClick={() => setStep(1)} className="btn btn-secondary">
            ← Back to Original Upload
          </button>
        </div>
      )}

      {/* Step 3: Verification Results */}
      {step === 3 && verifyResult && (
        <div className="results-section">
          <h2>📊 Verification Results</h2>
          
          <div className={`result-card ${verifyResult.success ? 'success' : 'failure'}`}>
            <div className="result-header">
              <div className="result-icon">
                {verifyResult.success ? '✅' : '❌'}
              </div>
              <div className="result-message">
                {verifyResult.message}
              </div>
            </div>
            
            <div className="result-details">
              <div className="detail-row">
                <span className="detail-label">Original Document:</span>
                <span className="detail-value">{verifyResult.originalName || "Not specified"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Verification Document:</span>
                <span className="detail-value">{verifyResult.verifyName || "Not specified"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Original Size (bytes):</span>
                <span className="detail-value">{verifyResult.originalSize || "Unknown"}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Verify Size (bytes):</span>
                <span className="detail-value">{verifyResult.verifySize || "Unknown"}</span>
              </div>
              {verifyResult.frontendMatch !== undefined && (
                <div className="detail-row">
                  <span className="detail-label">Frontend Match:</span>
                  <span className="detail-value">{verifyResult.frontendMatch ? "✅ Yes" : "❌ No"}</span>
                </div>
              )}
              <div className="detail-row">
                <span className="detail-label">Verification Time:</span>
                <span className="detail-value">
                  {verifyResult.timestamp ? new Date(verifyResult.timestamp).toLocaleString() : "Unknown"}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Method:</span>
                <span className="detail-value">SHA256 Hash Comparison</span>
              </div>
              {verifyResult.error && (
                <div className="detail-row">
                  <span className="detail-label">Error Details:</span>
                  <span className="detail-value" style={{color: 'red'}}>{verifyResult.error}</span>
                </div>
              )}
            </div>
          </div>
          
          <div className="action-buttons">
            <button onClick={resetProcess} className="btn btn-primary">
              🔄 Verify Another Document
            </button>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="loading-overlay">
          <div className="loading-content">
            <div className="spinner"></div>
            <p>{loading}</p>
          </div>
        </div>
      )}
    </div>
  )
}
