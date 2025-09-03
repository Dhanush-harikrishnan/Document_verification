import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import zkpCertificateService from '../service/zkp-certificate-service.js';
import { generateSHA256Hash } from '../utils/certificate.js';

export const VerificationSection = ({ isAuthenticated, identity }) => {
  const [certificateId, setCertificateId] = useState('');
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [error, setError] = useState('');

  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 1048576) { // 1MB limit
        setError('File size too large. Maximum allowed size is 1MB');
        return;
      }
      setUploadedFile(file);
      setError('');
      setVerificationResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/jpg': ['.jpg']
    },
    multiple: false
  });

  const handleVerification = async () => {
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    if (!uploadedFile) {
      setError('Please upload the certificate document');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setVerificationResult(null);

      // Generate hash of uploaded document
      const documentHash = await generateSHA256Hash(uploadedFile);
      console.log('Generated document hash:', documentHash);

      // Initialize service with identity if authenticated
      if (isAuthenticated && identity) {
        await zkpCertificateService.setIdentity(identity);
      }

      // First, try to get the certificate details
      const certResult = await zkpCertificateService.getCertificate(certificateId);
      
      if (!certResult.success) {
        setError(`Certificate not found: ${certResult.error}`);
        return;
      }

      const certificate = certResult.certificate;
      
      // Compare the document hash
      const hashMatches = certificate.documentHash === documentHash;
      
      // Verify through the blockchain
      const verifyResult = await zkpCertificateService.verifyCertificateExists(certificateId, documentHash);
      
      if (!verifyResult.success) {
        setError(`Verification failed: ${verifyResult.error}`);
        return;
      }

      const isValid = verifyResult.exists && hashMatches;

      setVerificationResult({
        isValid,
        certificate,
        documentHash,
        storedHash: certificate.documentHash,
        hashMatches,
        blockchainVerified: verifyResult.exists,
        uploadedFileName: uploadedFile.name,
        verifiedAt: new Date().toISOString()
      });

    } catch (err) {
      console.error('Verification error:', err);
      setError('Verification failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCertificateId('');
    setUploadedFile(null);
    setVerificationResult(null);
    setError('');
  };

  return (
    <div className="section">
      <div className="sectionHeader">
        <h2 className="sectionTitle">🔍 Verify Certificate</h2>
        <p className="sectionSubtitle">Upload the original certificate document to verify its authenticity against blockchain records</p>
      </div>

      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">Document Verification</h3>
        </div>
        <div className="cardContent">
          {/* Certificate ID Input */}
          <div className="formGroup">
            <label className="label labelRequired">Certificate ID</label>
            <input
              type="text"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value.trim())}
              placeholder="Enter certificate ID (e.g., RMK_2024_123456_CSE)"
              className="input"
            />
            <small style={{color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 'var(--space-xs)'}}>
              The certificate ID is shown when uploading or viewing certificates
            </small>
          </div>

          {/* Document Upload */}
          <div className="formGroup">
            <label className="label labelRequired">Certificate Document</label>
            <div 
              {...getRootProps()} 
              className={`dropzone ${isDragActive ? 'dropzoneActive' : ''} ${uploadedFile ? 'dropzoneAccepted' : ''}`}
            >
              <input {...getInputProps()} />
              {uploadedFile ? (
                <div className="dropzoneContent" style={{flexDirection: 'row', gap: 'var(--space-md)'}}>
                  <span style={{fontSize: '2rem'}}>📄</span>
                  <div style={{textAlign: 'left', flex: 1}}>
                    <div className="dropzoneText">{uploadedFile.name}</div>
                    <div className="dropzoneSubtext">{(uploadedFile.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button 
                    className="button buttonDanger buttonSmall"
                    onClick={(e) => {
                      e.stopPropagation();
                      setUploadedFile(null);
                      setVerificationResult(null);
                    }}
                    style={{minWidth: 'auto', padding: 'var(--space-sm)'}}
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <div className="dropzoneContent">
                  <span className="dropzoneIcon">📁</span>
                  <div className="dropzoneText">Drop certificate document here or click to browse</div>
                  <div className="dropzoneSubtext">Supports: PDF, PNG, JPEG (Max 1MB)</div>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className="alert alertError">
              <div>{error}</div>
            </div>
          )}

          <div style={{display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap'}}>
            <button 
              onClick={handleVerification}
              disabled={loading || !certificateId.trim() || !uploadedFile}
              className={`button ${loading ? 'buttonSecondary' : 'buttonPrimary'} buttonLarge`}
              style={{flex: 1}}
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                  <div className="spinner"></div>
                  Verifying...
                </div>
              ) : (
                <>🔐 Verify Certificate</>
              )}
            </button>
            
            <button 
              onClick={resetForm}
              className="button buttonSecondary"
              disabled={loading}
            >
              � Reset
            </button>
          </div>
        </div>
      </div>

      {/* Verification Result */}
      {verificationResult && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">
              <span style={{fontSize: '1.5rem'}}>
                {verificationResult.isValid ? '✅' : '❌'}
              </span>
              Verification Result
            </h3>
          </div>
          <div className="cardContent">
            <div className={`alert ${verificationResult.isValid ? 'alertSuccess' : 'alertError'}`}>
              <div>
                <strong>
                  {verificationResult.isValid 
                    ? 'Certificate is VALID and AUTHENTIC' 
                    : 'Certificate is INVALID or TAMPERED'
                  }
                </strong>
                <p style={{margin: 'var(--space-sm) 0 0 0'}}>
                  {verificationResult.isValid 
                    ? 'The uploaded document matches the blockchain record exactly.'
                    : 'The uploaded document does not match the stored certificate or the certificate was not found.'
                  }
                </p>
              </div>
            </div>

            {/* Verification Details */}
            <div className="formGrid">
              <div className="listItemField">
                <div className="listItemFieldLabel">Certificate ID</div>
                <div className="listItemFieldValue" style={{fontFamily: 'var(--font-mono)'}}>{certificateId}</div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Uploaded File</div>
                <div className="listItemFieldValue">{verificationResult.uploadedFileName}</div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Document Hash Match</div>
                <div className="listItemFieldValue">
                  <span className={`badge ${verificationResult.hashMatches ? 'badgeSuccess' : 'badgeError'}`}>
                    {verificationResult.hashMatches ? '✅ Matches' : '❌ No Match'}
                  </span>
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Blockchain Verification</div>
                <div className="listItemFieldValue">
                  <span className={`badge ${verificationResult.blockchainVerified ? 'badgeSuccess' : 'badgeError'}`}>
                    {verificationResult.blockchainVerified ? '✅ Verified' : '❌ Not Found'}
                  </span>
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Verified At</div>
                <div className="listItemFieldValue">{new Date(verificationResult.verifiedAt).toLocaleString()}</div>
              </div>
            </div>

            {/* Certificate Details (if valid) */}
            {verificationResult.isValid && verificationResult.certificate && (
              <>
                <div style={{margin: 'var(--space-lg) 0', height: '1px', background: 'var(--border-color)'}}></div>
                
                <h4 style={{color: 'var(--text-primary)', marginBottom: 'var(--space-lg)'}}>Certificate Details</h4>
                
                <div className="formGrid">
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Student Name</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.studentName || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Institution</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.institutionName || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Course/Program</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.courseType || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Certificate Type</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.certificateType || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Issue Date</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.issueDate || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Grade/Result</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.grade || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Registration Number</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.registrationNumber || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Institution Code</div>
                    <div className="listItemFieldValue">{verificationResult.certificate.metadata?.institutionCode || 'N/A'}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Stored On</div>
                    <div className="listItemFieldValue">{new Date(Number(verificationResult.certificate.createdAt) / 1000000).toLocaleString()}</div>
                  </div>
                  
                  <div className="listItemField">
                    <div className="listItemFieldLabel">Status</div>
                    <div className="listItemFieldValue">
                      <span className={`badge ${verificationResult.certificate.isActive ? 'badgeSuccess' : 'badgeError'}`}>
                        {verificationResult.certificate.isActive ? '✅ Active' : '❌ Inactive'}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Hash Comparison Details */}
            <div style={{margin: 'var(--space-lg) 0', height: '1px', background: 'var(--border-color)'}}></div>
            
            <h4 style={{color: 'var(--text-primary)', marginBottom: 'var(--space-lg)'}}>Hash Verification Details</h4>
            
            <div className="formGrid">
              <div className="listItemField">
                <div className="listItemFieldLabel">Uploaded Document Hash</div>
                <div className="listItemFieldValue" style={{fontFamily: 'var(--font-mono)', fontSize: '0.8rem', wordBreak: 'break-all'}}>
                  {verificationResult.documentHash}
                </div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Stored Document Hash</div>
                <div className="listItemFieldValue" style={{fontFamily: 'var(--font-mono)', fontSize: '0.8rem', wordBreak: 'break-all'}}>
                  {verificationResult.storedHash}
                </div>
              </div>
            </div>

            <div className="alert alertInfo">
              <div>
                <strong>How Verification Works</strong>
                <ul style={{margin: 'var(--space-sm) 0 0 var(--space-lg)', paddingLeft: 0}}>
                  <li>The uploaded document is hashed using SHA-256 cryptographic algorithm</li>
                  <li>This hash is compared with the hash stored on the blockchain</li>
                  <li>If hashes match exactly, the document is authentic and unmodified</li>
                  <li>Any change to the document would result in a completely different hash</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};