import { useState, useEffect } from 'react';
import certificateShareService from '../zkp/CertificateShareService.js';
import styles from '../styles/Home.module.css';

export const ZKPShareSection = ({ isAuthenticated, identity }) => {
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [certificateId, setCertificateId] = useState('');
  const [shareOptions, setShareOptions] = useState({
    proofType: 'ownership',
    fieldsToReveal: [],
    expirationHours: 24,
    password: '',
    recipientEmail: ''
  });
  const [shareResult, setShareResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Check for pre-selected certificate from localStorage
  useEffect(() => {
    const preSelectedCert = localStorage.getItem('selectedCertificateForSharing');
    if (preSelectedCert) {
      try {
        const certData = JSON.parse(preSelectedCert);
        setCertificateId(certData.id);
        setSelectedCertificate(certData);
        localStorage.removeItem('selectedCertificateForSharing'); // Clear after use
      } catch (err) {
        console.error('Error loading pre-selected certificate:', err);
      }
    }
  }, []);

  const proofTypes = [
    { value: 'ownership', label: 'Ownership Proof', description: 'Prove you own the certificate without revealing content' },
    { value: 'validity', label: 'Validity Proof', description: 'Prove the certificate is valid without revealing details' },
    { value: 'selective', label: 'Selective Disclosure', description: 'Reveal only specific fields while hiding others' },
    { value: 'batch', label: 'Batch Proof', description: 'Generate proof for multiple certificates simultaneously' },
    { value: 'range', label: 'Range Proof', description: 'Prove values within ranges without revealing exact values' }
  ];

  const loadCertificateForSharing = async () => {
    if (!certificateId.trim()) {
      setError('Please enter a certificate ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const userPrincipal = identity.getPrincipal().toString();
      const result = await certificateShareService.getCertificateForSharing(certificateId, userPrincipal);
      
      if (result.success) {
        setSelectedCertificate(result.certificate);
        setShareOptions(prev => ({
          ...prev,
          fieldsToReveal: []
        }));
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to load certificate: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleShare = async () => {
    if (!selectedCertificate) {
      setError('Please load a certificate first');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setShareResult(null);

      const result = await certificateShareService.shareCertificateWithZKP(
        selectedCertificate.id,  // Use certificate ID instead of full data
        shareOptions
      );

      if (result.success) {
        setShareResult(result);
      } else {
        setError('Failed to create shareable proof');
      }
    } catch (err) {
      setError('Failed to share certificate: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFieldToggle = (fieldName) => {
    setShareOptions(prev => ({
      ...prev,
      fieldsToReveal: prev.fieldsToReveal.includes(fieldName)
        ? prev.fieldsToReveal.filter(f => f !== fieldName)
        : [...prev.fieldsToReveal, fieldName]
    }));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  if (!isAuthenticated) {
    return (
      <div className="section">
        <div className="alert alertWarning">
          <div>
            <strong>Authentication Required</strong>
            <p style={{margin: 'var(--space-sm) 0 0 0'}}>Please login to share certificates with zero-knowledge proofs</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="sectionHeader">
        <h2 className="sectionTitle">Share Certificate with Zero-Knowledge Proof</h2>
        <p className="sectionSubtitle">Create privacy-preserving shareable proofs of your certificates without revealing sensitive information</p>
      </div>
      
      {/* Certificate Selection */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">
            🔍 Select Certificate
          </h3>
        </div>
        <div className="cardContent">
          <div className="formGroup">
            <label className="label labelRequired">Certificate ID</label>
            <div style={{display: 'flex', gap: 'var(--space-md)'}}>
              <input
                type="text"
                value={certificateId}
                onChange={(e) => setCertificateId(e.target.value)}
                placeholder="Enter certificate ID from My Certificates"
                className="input"
                style={{flex: 1}}
              />
              <button 
                onClick={loadCertificateForSharing}
                disabled={loading}
                className={`button ${loading ? 'buttonSecondary' : 'buttonPrimary'}`}
              >
                {loading ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                    <div className="spinner" style={{width: '16px', height: '16px'}}></div>
                    Loading...
                  </div>
                ) : (
                  <>🔍 Load Certificate</>
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="alert alertError">
              <div>{error}</div>
            </div>
          )}
        </div>
      </div>

      {/* Certificate Preview and Sharing Options */}
      {selectedCertificate && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">
              📋 Certificate Preview & Sharing Options
            </h3>
          </div>
          <div className="cardContent">
            {/* Certificate Info */}
            <div className="alert alertInfo">
              <div>
                <strong>Certificate Loaded Successfully</strong>
                <div style={{marginTop: 'var(--space-sm)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-md)'}}>
                  <div>
                    <div className="listItemFieldLabel">Student Name</div>
                    <div className="listItemFieldValue">{selectedCertificate.studentName}</div>
                  </div>
                  <div>
                    <div className="listItemFieldLabel">Institution</div>
                    <div className="listItemFieldValue">{selectedCertificate.institution}</div>
                  </div>
                  <div>
                    <div className="listItemFieldLabel">Certificate Type</div>
                    <div className="listItemFieldValue">{selectedCertificate.type}</div>
                  </div>
                  <div>
                    <div className="listItemFieldLabel">Issue Date</div>
                    <div className="listItemFieldValue">{selectedCertificate.issueDate}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Proof Type Selection */}
            <div className="formGroup">
              <label className="label">Choose Proof Type</label>
              <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 'var(--space-lg)'}}>
                {proofTypes.map((type) => (
                  <div 
                    key={type.value} 
                    onClick={() => setShareOptions(prev => ({ ...prev, proofType: type.value }))}
                    style={{
                      padding: 'var(--space-lg)',
                      border: `2px solid ${shareOptions.proofType === type.value ? 'var(--primary-color)' : 'var(--border-color)'}`,
                      borderRadius: 'var(--radius-lg)',
                      background: shareOptions.proofType === type.value ? 'rgba(var(--primary-rgb), 0.1)' : 'var(--glass-background)',
                      cursor: 'pointer',
                      transition: 'var(--transition-normal)'
                    }}
                  >
                    <h4 style={{
                      color: shareOptions.proofType === type.value ? 'var(--primary-color)' : 'var(--text-primary)',
                      margin: '0 0 var(--space-sm) 0',
                      fontWeight: 'var(--font-semibold)'
                    }}>
                      {type.label}
                    </h4>
                    <p style={{
                      color: 'var(--text-secondary)',
                      margin: '0',
                      fontSize: '0.875rem',
                      lineHeight: '1.5'
                    }}>
                      {type.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Selective Disclosure Fields */}
            {shareOptions.proofType === 'selective' && (
              <div className="formGroup">
                <label className="label">Select Fields to Reveal</label>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: 'var(--space-md)',
                  padding: 'var(--space-lg)',
                  background: 'var(--glass-background)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--border-color)'
                }}>
                  {Object.keys(selectedCertificate)
                    .filter(key => !['signature', 'ownerPrincipal', 'id'].includes(key))
                    .map((fieldName) => (
                      <label key={fieldName} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-sm)',
                        cursor: 'pointer',
                        padding: 'var(--space-sm)',
                        borderRadius: 'var(--radius-md)',
                        background: shareOptions.fieldsToReveal.includes(fieldName) ? 'rgba(var(--primary-rgb), 0.1)' : 'transparent',
                        border: `1px solid ${shareOptions.fieldsToReveal.includes(fieldName) ? 'var(--primary-color)' : 'transparent'}`,
                        transition: 'var(--transition-normal)'
                      }}>
                        <input
                          type="checkbox"
                          checked={shareOptions.fieldsToReveal.includes(fieldName)}
                          onChange={() => handleFieldToggle(fieldName)}
                          style={{
                            accentColor: 'var(--primary-color)'
                          }}
                        />
                        <span style={{
                          fontSize: '0.875rem',
                          fontWeight: 'var(--font-medium)',
                          color: shareOptions.fieldsToReveal.includes(fieldName) ? 'var(--primary-color)' : 'var(--text-primary)'
                        }}>
                          {fieldName.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                        </span>
                      </label>
                    ))}
                </div>
              </div>
            )}

            {/* Share Options */}
            <div className="formGrid">
              <div className="formGroup">
                <label className="label">Expiration Time (hours)</label>
                <input
                  type="number"
                  value={shareOptions.expirationHours}
                  onChange={(e) => setShareOptions(prev => ({ 
                    ...prev, 
                    expirationHours: parseInt(e.target.value) || 24 
                  }))}
                  min="1"
                  max="720"
                  className="input"
                />
              </div>

              <div className="formGroup">
                <label className="label">Password Protection (Optional)</label>
                <input
                  type="password"
                  value={shareOptions.password}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="Leave empty for no password"
                  className="input"
                />
              </div>

              <div className="formGroup">
                <label className="label">Recipient Email (Optional)</label>
                <input
                  type="email"
                  value={shareOptions.recipientEmail}
                  onChange={(e) => setShareOptions(prev => ({ ...prev, recipientEmail: e.target.value }))}
                  placeholder="recipient@example.com"
                  className="input"
                />
              </div>
            </div>

            <button 
              onClick={handleShare}
              disabled={loading}
              className={`button ${loading ? 'buttonSecondary' : 'buttonPrimary'} buttonLarge`}
              style={{ width: '100%' }}
            >
              {loading ? (
                <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-sm)'}}>
                  <div className="spinner"></div>
                  Generating Zero-Knowledge Proof...
                </div>
              ) : (
                <>🔐 Generate Shareable Proof</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Share Result */}
      {shareResult && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">
              <span style={{fontSize: '1.5rem'}}>✅</span>
              Certificate Shared Successfully
            </h3>
          </div>
          <div className="cardContent">
            <div className="alert alertSuccess">
              <div>
                <strong>Zero-Knowledge Proof Generated</strong>
                <p style={{margin: 'var(--space-sm) 0 0 0'}}>Your certificate can now be verified without revealing sensitive information.</p>
              </div>
            </div>

            <div className="formGrid">
              <div className="formGroup">
                <label className="label">Share URL</label>
                <div style={{display: 'flex', gap: 'var(--space-sm)'}}>
                  <input
                    type="text"
                    value={shareResult.shareUrl}
                    readOnly
                    className="input"
                    style={{flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.875rem'}}
                  />
                  <button 
                    onClick={() => copyToClipboard(shareResult.shareUrl)}
                    className="button buttonSecondary"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>

              <div className="formGroup">
                <label className="label">Share ID</label>
                <div style={{display: 'flex', gap: 'var(--space-sm)'}}>
                  <input
                    type="text"
                    value={shareResult.shareId}
                    readOnly
                    className="input"
                    style={{flex: 1, fontFamily: 'var(--font-mono)', fontSize: '0.875rem'}}
                  />
                  <button 
                    onClick={() => copyToClipboard(shareResult.shareId)}
                    className="button buttonSecondary"
                  >
                    📋 Copy
                  </button>
                </div>
              </div>
            </div>

            {shareResult.qrCode && (
              <div style={{textAlign: 'center', marginTop: 'var(--space-lg)'}}>
                <label className="label">QR Code for Verification</label>
                <div style={{
                  display: 'inline-block',
                  padding: 'var(--space-lg)',
                  background: 'white',
                  borderRadius: 'var(--radius-lg)',
                  marginTop: 'var(--space-md)'
                }}>
                  <img src={shareResult.qrCode} alt="Share QR Code" style={{maxWidth: '200px', height: 'auto'}} />
                </div>
                <p style={{color: 'var(--text-secondary)', fontSize: '0.875rem', marginTop: 'var(--space-sm)'}}>
                  Scan to verify the certificate
                </p>
              </div>
            )}

            <div className="formGrid" style={{marginTop: 'var(--space-lg)'}}>
              <div className="listItemField">
                <div className="listItemFieldLabel">Proof Type</div>
                <div className="listItemFieldValue">{shareResult.proofType}</div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Fields Revealed</div>
                <div className="listItemFieldValue">{shareResult.fieldsRevealed}</div>
              </div>
              
              <div className="listItemField">
                <div className="listItemFieldLabel">Expires At</div>
                <div className="listItemFieldValue">{new Date(shareResult.expiresAt).toLocaleString()}</div>
              </div>
            </div>

            <div className="alert alertInfo" style={{marginTop: 'var(--space-lg)'}}>
              <div>
                <strong>How to Use This Proof</strong>
                <ul style={{margin: 'var(--space-sm) 0 0 var(--space-lg)', paddingLeft: 0}}>
                  <li>Share the URL or QR code with the verifier</li>
                  <li>The verifier can confirm certificate validity without seeing private data</li>
                  <li>The proof expires automatically after the specified time</li>
                  <li>Only the selected fields will be revealed to the verifier</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
