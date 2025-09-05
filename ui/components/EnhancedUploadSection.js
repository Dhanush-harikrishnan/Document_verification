import React, { useState } from "react";
import { useDropzone } from "react-dropzone";
import zkpCertificateService from "../service/zkp-certificate-service.js";
import { generateSHA256Hash } from "../utils/certificate";

export const EnhancedUploadSection = ({ isAuthenticated, identity }) => {
  const [loading, setLoading] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadResult, setUploadResult] = useState(null);
  const [error, setError] = useState("");
  
  // Form state
  const [formData, setFormData] = useState({
    studentName: "",
    institutionName: "",
    courseType: "",
    issueDate: "",
    grade: "",
    registrationNumber: "",
    institutionCode: "",
    certificateType: "Degree Certificate",
    additionalData: {}
  });

  // Set identity when component mounts or identity changes
  React.useEffect(() => {
    if (identity) {
      zkpCertificateService.setIdentity(identity);
    }
  }, [identity]);

  const dropzone = useDropzone({
    maxFiles: 1,
    maxSize: 1048576, // 1MB limit
    accept: {
      "application/pdf": [".pdf"],
      "image/png": [".png"],
      "image/jpeg": [".jpg", ".jpeg"]
    },
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.size > 1048576) {
          setError("File size too large. Maximum allowed size is 1MB");
          return;
        }
        setUploadFile(file);
        setError("");
      }
    },
    onDropRejected: (fileRejections) => {
      const rejection = fileRejections[0];
      if (rejection.errors.some(e => e.code === 'file-too-large')) {
        setError("File size too large. Maximum allowed size is 1MB");
      } else {
        setError("Please upload only PDF, PNG, or JPEG files");
      }
    }
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAdditionalDataChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      additionalData: {
        ...prev.additionalData,
        [key]: value
      }
    }));
  };

  const validateForm = () => {
    const required = ['studentName', 'institutionName', 'courseType', 'issueDate', 'registrationNumber'];
    const missing = required.filter(field => !formData[field].trim());
    
    if (missing.length > 0) {
      setError(`Please fill in required fields: ${missing.join(', ')}`);
      return false;
    }

    if (!uploadFile) {
      setError("Please select a certificate file to upload");
      return false;
    }

    return true;
  };

  const handleUpload = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      setError("");
      setUploadResult(null);

      // Ensure identity is set in the service
      if (!identity) {
        throw new Error('User identity not available. Please login again.');
      }

      console.log('Setting identity in zkp service...');
      await zkpCertificateService.setIdentity(identity);

      // Generate document hash
      console.log('Generating document hash...');
      const documentHash = await generateSHA256Hash(uploadFile);
      console.log('Document hash generated:', documentHash);
      
      // Convert file to ArrayBuffer for blockchain storage
      console.log('Converting file to binary data...');
      const fileArrayBuffer = await uploadFile.arrayBuffer();
      const fileBytes = new Uint8Array(fileArrayBuffer);
      
      // Store certificate to blockchain with document content
      console.log('Storing certificate to blockchain...');
      const result = await zkpCertificateService.storeCertificate(
        documentHash, 
        formData, 
        {
          content: fileBytes,
          fileName: uploadFile.name,
          fileSize: uploadFile.size,
          mimeType: uploadFile.type
        }
      );
      console.log('Store certificate result:', result);

      if (result.success) {
        setUploadResult({
          certificate: result.certificate,
          documentHash,
          fileName: uploadFile.name,
          fileSize: uploadFile.size
        });
        
        // Reset form
        setUploadFile(null);
        setFormData({
          studentName: "",
          institutionName: "",
          courseType: "",
          issueDate: "",
          grade: "",
          registrationNumber: "",
          institutionCode: "",
          certificateType: "Degree Certificate",
          additionalData: {}
        });
      } else {
        setError(result.error || "Failed to store certificate");
      }
    } catch (err) {
      console.error('Upload error details:', err);
      setError("Upload failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="section">
        <div className="alert alertWarning">
          <div>
            <strong>Authentication Required</strong>
            <p style={{margin: 'var(--space-sm) 0 0 0'}}>Please login to upload certificates to the blockchain</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="section">
        <div className="sectionHeader">
          <h2 className="sectionTitle">Certificate Upload & Blockchain Storage</h2>
          <p className="sectionSubtitle">Securely store your certificates on the Internet Computer blockchain with advanced zero-knowledge proof capabilities</p>
        </div>

        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">📄 Document Upload</h3>
            <p className="cardSubtitle">Upload your certificate file and provide metadata for blockchain storage</p>
          </div>
          <div className="cardContent">
            {/* File Upload */}
            <div className="formGroup">
              <label className="label labelRequired">Certificate File</label>
              <div 
                {...dropzone.getRootProps()} 
                className={`dropzone ${dropzone.isDragActive ? 'dropzoneActive' : ''} ${uploadFile ? 'dropzoneAccepted' : ''}`}
              >
                <input {...dropzone.getInputProps()} />
                <div className="dropzoneContent">
                  <div className="dropzoneIcon">
                    {uploadFile ? '✅' : '📄'}
                  </div>
                  {uploadFile ? (
                    <div style={{textAlign: 'center'}}>
                      <div className="dropzoneText">File Selected: {uploadFile.name}</div>
                      <div className="dropzoneSubtext">Size: {(uploadFile.size / 1024 / 1024).toFixed(2)} MB</div>
                      <div className="dropzoneSubtext">Click to change file</div>
                    </div>
                  ) : (
                    <div style={{textAlign: 'center'}}>
                      <div className="dropzoneText">Drag & drop certificate file here</div>
                      <div className="dropzoneSubtext">Supports: PDF, PNG, JPEG (Max 1MB)</div>
                      <div className="dropzoneSubtext">Click to browse files</div>
                    </div>
                  )}
                </div>
              </div>
              <div className="helpText">
                Select a digital copy of your certificate. Supported formats: PDF, PNG, JPEG with maximum size of 1MB
              </div>
            </div>

            {/* Certificate Metadata Form */}
            <div className="formGrid">
              {/* Student Information */}
              <div className="formGroup">
                <label className="label labelRequired">Student Name</label>
                <input
                  type="text"
                  value={formData.studentName}
                  onChange={(e) => handleInputChange('studentName', e.target.value)}
                  placeholder="Full name as on certificate"
                  className="input"
                  required
                />
                <div className="helpText">
                  Enter the complete name exactly as it appears on your certificate
                </div>
              </div>

              <div className="formGroup">
                <label className="label labelRequired">Institution Name</label>
                <input
                  type="text"
                  value={formData.institutionName}
                  onChange={(e) => handleInputChange('institutionName', e.target.value)}
                  placeholder="Name of issuing institution"
                  className="input"
                  required
                />
                <div className="helpText">
                  Full official name of the educational institution
                </div>
              </div>

              <div className="formGroup">
                <label className="label labelRequired">Course/Program</label>
                <input
                  type="text"
                  value={formData.courseType}
                  onChange={(e) => handleInputChange('courseType', e.target.value)}
                  placeholder="e.g., Bachelor of Technology"
                  className="input"
                  required
                />
                <div className="helpText">
                  Full name of the degree, diploma, or certification program
                </div>
              </div>

              <div className="formGroup">
                <label className="label labelRequired">Issue Date</label>
                <input
                  type="date"
                  value={formData.issueDate}
                  onChange={(e) => handleInputChange('issueDate', e.target.value)}
                  className="input"
                  required
                />
                <div className="helpText">
                  Official date when the certificate was issued by the institution
                </div>
              </div>

              <div className="formGroup">
                <label className="label">Grade/Result</label>
                <input
                  type="text"
                  value={formData.grade}
                  onChange={(e) => handleInputChange('grade', e.target.value)}
                  placeholder="e.g., First Class, A+, 85%"
                  className="input"
                />
              </div>

              <div className="formGroup">
                <label className="label labelRequired">Registration Number</label>
                <input
                  type="text"
                  value={formData.registrationNumber}
                  onChange={(e) => handleInputChange('registrationNumber', e.target.value)}
                  placeholder="Certificate registration/roll number"
                  className="input"
                  required
                />
              </div>

              <div className="formGroup">
                <label className="label">Institution Code</label>
                <input
                  type="text"
                  value={formData.institutionCode}
                  onChange={(e) => handleInputChange('institutionCode', e.target.value)}
                  placeholder="e.g., RANCHI_UNIVERSITY"
                  className="input"
                />
              </div>

              <div className="formGroup">
                <label className="label">Certificate Type</label>
                <select
                  value={formData.certificateType}
                  onChange={(e) => handleInputChange('certificateType', e.target.value)}
                  className="select"
                >
                  <option value="Degree Certificate">Degree Certificate</option>
                  <option value="Diploma Certificate">Diploma Certificate</option>
                  <option value="Marksheet">Marksheet</option>
                  <option value="Transcript">Transcript</option>
                  <option value="Professional Certificate">Professional Certificate</option>
                  <option value="Course Completion">Course Completion</option>
                  <option value="Other">Other</option>
                </select>
                <div className="helpText">
                  Select the type of certificate you are uploading for proper categorization
                </div>
              </div>
            </div>

            {/* Additional Data Fields */}
            <div className="formGroup">
              <label className="label">Additional Information (Optional)</label>
              <div className="formRow">
                <input
                  type="text"
                  placeholder="Field name (e.g., Branch)"
                  className="input"
                  onBlur={(e) => {
                    if (e.target.value && e.target.nextSibling?.value) {
                      handleAdditionalDataChange(e.target.value, e.target.nextSibling.value);
                    }
                  }}
                />
                <input
                  type="text"
                  placeholder="Field value (e.g., Computer Science)"
                  className="input"
                />
              </div>
              <div className="helpText">
                Add any additional information that might be relevant for your certificate
              </div>
            </div>

            {error && (
              <div className="alert alertError">
                <div className="alertContent">
                  <div className="alertIcon">❌</div>
                  <div className="alertText">
                    <h4 className="alertTitle">Upload Error</h4>
                    <p className="alertMessage">{error}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="buttonGroup">
              <button 
                onClick={handleUpload}
                disabled={loading}
                className={`button ${loading ? 'buttonSecondary' : 'buttonPrimary'} buttonLarge`}
                style={{ width: '100%' }}
              >
                {loading ? (
                  <>
                    <span className="loadingSpinner"></span>
                    Uploading to Blockchain...
                  </>
                ) : (
                  <>🔐 Store Certificate on Blockchain</>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Result */}
      {uploadResult && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">
              <span style={{fontSize: '1.5rem'}}>✅</span>
              Certificate Generated Successfully
            </h3>
          </div>
          <div className="cardContent">
            {/* Certificate ID - Made Prominent */}
            <div style={{ 
              background: 'var(--gradient-primary)', 
              padding: '1.5rem', 
              borderRadius: 'var(--radius-xl)', 
              textAlign: 'center', 
              marginBottom: 'var(--space-lg)',
              border: '2px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ 
                fontSize: '0.875rem', 
                fontWeight: 'var(--font-semibold)', 
                color: 'rgba(255, 255, 255, 0.9)', 
                marginBottom: 'var(--space-sm)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wide)'
              }}>
                Certificate ID
              </div>
              <div style={{ 
                fontSize: '1.25rem', 
                fontWeight: 'var(--font-bold)', 
                color: 'white',
                fontFamily: 'var(--font-mono)',
                wordBreak: 'break-all',
                lineHeight: '1.4'
              }}>
                {uploadResult.certificate.id}
              </div>
              <button 
                onClick={() => navigator.clipboard.writeText(uploadResult.certificate.id)}
                className="button buttonSecondary buttonSmall"
                style={{ 
                  marginTop: 'var(--space-md)',
                  background: 'rgba(255, 255, 255, 0.15)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  color: 'white'
                }}
              >
                📋 Copy ID
              </button>
            </div>

            {/* Certificate Details Grid */}
            <div className="formGrid">
              <div className="listItemField">
                <div className="listItemFieldLabel">Document Hash</div>
                <div className="listItemFieldValue" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                  {uploadResult.documentHash}
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">File Name</div>
                <div className="listItemFieldValue">
                  {uploadResult.fileName}
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Upload Time</div>
                <div className="listItemFieldValue">
                  {new Date(Number(uploadResult.certificate.createdAt) / 1000000).toLocaleString()}
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Owner</div>
                <div className="listItemFieldValue" style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
                  {uploadResult.certificate.owner.toString()}
                </div>
              </div>
            </div>

            {/* Security Features */}
            <div className="alert alertSuccess">
              <div>
                <strong>🔐 Blockchain Security Features</strong>
                <ul style={{ margin: 'var(--space-sm) 0 0 var(--space-lg)', paddingLeft: 0 }}>
                  <li>✅ Certificate permanently stored on Internet Computer blockchain</li>
                  <li>✅ Cryptographic hash ensures document integrity and tamper-proof storage</li>
                  <li>✅ Zero-knowledge proof capabilities for privacy-preserving sharing</li>
                  <li>✅ Decentralized storage eliminates single points of failure</li>
                </ul>
              </div>
            </div>

            {/* Next Steps */}
            <div className="alert alertInfo">
              <div>
                <strong>Next Steps</strong>
                <ul style={{ margin: 'var(--space-sm) 0 0 var(--space-lg)', paddingLeft: 0 }}>
                  <li>Go to "My Certificates" tab to view all your stored certificates</li>
                  <li>Use "ZKP Share" to create privacy-preserving shareable proofs</li>
                  <li>Share your certificate with employers or institutions without revealing sensitive data</li>
                </ul>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap', marginTop: 'var(--space-lg)' }}>
              <button 
                onClick={() => setActiveTab('certificates')}
                className="button buttonPrimary"
              >
                📋 View All Certificates
              </button>
              <button 
                onClick={() => setActiveTab('share')}
                className="button buttonSecondary"
              >
                🔗 Share with ZKP
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
