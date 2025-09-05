import React from 'react';

const EnhancedVerificationResult = ({ verificationResult, revealedData }) => {
  if (!verificationResult) return null;

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.95) return '#28a745'; // Green
    if (confidence >= 0.85) return '#ffc107'; // Yellow
    return '#dc3545'; // Red
  };

  const getSecurityLevelBadge = (level) => {
    const colors = {
      80: '#ffc107',
      128: '#28a745',
      256: '#007bff'
    };
    return {
      backgroundColor: colors[level] || '#6c757d',
      color: 'white',
      padding: '2px 8px',
      borderRadius: '12px',
      fontSize: '0.8em',
      fontWeight: 'bold'
    };
  };

  return (
    <div className="card">
      <div className="cardHeader">
        <h3 className="cardTitle">
          {verificationResult.isValid ? '✅ Enhanced Verification Results' : '❌ Verification Failed'}
        </h3>
      </div>
      <div className="cardContent">
        {/* Main Status */}
        <div className={`alert ${verificationResult.isValid ? 'alertSuccess' : 'alertError'}`}>
          <div className="alertContent">
            <div className="alertIcon">
              {verificationResult.isValid ? '🎉' : '⚠️'}
            </div>
            <div className="alertText">
              <h4 className="alertTitle">
                {verificationResult.isValid ? 'Cryptographic Proof Verified' : 'Verification Failed'}
              </h4>
              <p className="alertMessage">
                {verificationResult.isValid 
                  ? 'The zero-knowledge proof has been cryptographically verified with enhanced security protocols.'
                  : 'The cryptographic verification failed. This may indicate tampering, invalid credentials, or expired proof.'
                }
              </p>
            </div>
          </div>
        </div>

        {verificationResult.isValid && (
          <>
            {/* Enhanced Verification Metrics */}
            <div className="section">
              <h4 className="sectionTitle">🔬 Cryptographic Analysis</h4>
              <div className="metricsGrid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: 'var(--space-md)',
                margin: 'var(--space-md) 0'
              }}>
                <div className="metricCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  textAlign: 'center'
                }}>
                  <div style={{
                    fontSize: '2em',
                    fontWeight: 'bold',
                    color: getConfidenceColor(verificationResult.confidence)
                  }}>
                    {Math.round(verificationResult.confidence * 100)}%
                  </div>
                  <div style={{color: 'var(--text-secondary)', fontSize: '0.9em'}}>
                    Confidence Score
                  </div>
                </div>

                <div className="metricCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  textAlign: 'center'
                }}>
                  <div style={getSecurityLevelBadge(verificationResult.securityLevel)}>
                    {verificationResult.securityLevel}-bit
                  </div>
                  <div style={{color: 'var(--text-secondary)', fontSize: '0.9em', marginTop: '8px'}}>
                    Security Level
                  </div>
                </div>

                <div className="metricCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  textAlign: 'center'
                }}>
                  <div style={{fontSize: '1.5em', fontWeight: 'bold'}}>
                    {verificationResult.metadata.gasUsed || 'N/A'}ms
                  </div>
                  <div style={{color: 'var(--text-secondary)', fontSize: '0.9em'}}>
                    Verification Time
                  </div>
                </div>

                <div className="metricCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  textAlign: 'center'
                }}>
                  <div style={{fontSize: '1.2em', fontWeight: 'bold'}}>
                    {verificationResult.metadata.algorithm}
                  </div>
                  <div style={{color: 'var(--text-secondary)', fontSize: '0.9em'}}>
                    Algorithm
                  </div>
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <div className="section">
              <h4 className="sectionTitle">🔧 Technical Details</h4>
              <div className="technicalDetails" style={{
                background: 'var(--background-secondary)',
                padding: 'var(--space-md)',
                borderRadius: 'var(--border-radius)',
                fontSize: '0.9em'
              }}>
                <div style={{marginBottom: 'var(--space-sm)'}}>
                  <strong>Algorithm Version:</strong> {verificationResult.metadata.version}
                </div>
                <div style={{marginBottom: 'var(--space-sm)'}}>
                  <strong>Verification Timestamp:</strong> {new Date(verificationResult.timestamp / 1000000).toLocaleString()}
                </div>
                <div style={{marginBottom: 'var(--space-sm)'}}>
                  <strong>Security Protocol:</strong> Enhanced ZK-SNARK with Fiat-Shamir Heuristic
                </div>
                <div>
                  <strong>Cryptographic Guarantees:</strong> Non-interactive, Zero-knowledge, Succinct
                </div>
              </div>
            </div>

            {/* Revealed Data */}
            {revealedData && Object.keys(revealedData).length > 0 && (
              <div className="section">
                <h4 className="sectionTitle">📋 Revealed Information</h4>
                <div className="revealedDataContainer" style={{
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--border-radius)',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    background: 'var(--background-secondary)',
                    padding: 'var(--space-sm)',
                    fontWeight: 'bold',
                    borderBottom: '1px solid var(--border-color)'
                  }}>
                    Cryptographically Verified Data
                  </div>
                  <div style={{padding: 'var(--space-md)'}}>
                    {Object.entries(revealedData).map(([key, value]) => (
                      <div key={key} style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        padding: 'var(--space-sm) 0',
                        borderBottom: '1px solid var(--border-light)'
                      }}>
                        <span style={{fontWeight: 'bold', color: 'var(--text-secondary)'}}>
                          {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:
                        </span>
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div style={{
                  marginTop: 'var(--space-sm)',
                  padding: 'var(--space-sm)',
                  background: '#e7f3ff',
                  border: '1px solid #b8daff',
                  borderRadius: 'var(--border-radius)',
                  fontSize: '0.9em'
                }}>
                  ℹ️ Only the above information has been cryptographically revealed. All other certificate details remain completely private and protected by zero-knowledge cryptography.
                </div>
              </div>
            )}

            {/* Enhanced Security Guarantees */}
            <div className="section">
              <h4 className="sectionTitle">🛡️ Enhanced Security Guarantees</h4>
              <div className="guaranteesGrid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: 'var(--space-md)'
              }}>
                <div className="guaranteeCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid #28a745',
                  borderRadius: 'var(--border-radius)',
                  background: '#f8fff9'
                }}>
                  <h5 style={{color: '#28a745', margin: '0 0 var(--space-sm) 0'}}>
                    🔐 Cryptographic Integrity
                  </h5>
                  <p style={{margin: 0, fontSize: '0.9em'}}>
                    Mathematical proof prevents forgery, tampering, or replay attacks with {verificationResult.securityLevel}-bit security.
                  </p>
                </div>

                <div className="guaranteeCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid #007bff',
                  borderRadius: 'var(--border-radius)',
                  background: '#f8fbff'
                }}>
                  <h5 style={{color: '#007bff', margin: '0 0 var(--space-sm) 0'}}>
                    🕶️ Zero-Knowledge Privacy
                  </h5>
                  <p style={{margin: 0, fontSize: '0.9em'}}>
                    Verification reveals no sensitive information beyond what was explicitly disclosed.
                  </p>
                </div>

                <div className="guaranteeCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid #6f42c1',
                  borderRadius: 'var(--border-radius)',
                  background: '#fbf9ff'
                }}>
                  <h5 style={{color: '#6f42c1', margin: '0 0 var(--space-sm) 0'}}>
                    ⚡ Non-Interactive Verification
                  </h5>
                  <p style={{margin: 0, fontSize: '0.9em'}}>
                    Verification works independently without contacting issuing institutions or third parties.
                  </p>
                </div>

                <div className="guaranteeCard" style={{
                  padding: 'var(--space-md)',
                  border: '1px solid #fd7e14',
                  borderRadius: 'var(--border-radius)',
                  background: '#fff8f5'
                }}>
                  <h5 style={{color: '#fd7e14', margin: '0 0 var(--space-sm) 0'}}>
                    📊 Confidence Scoring
                  </h5>
                  <p style={{margin: 0, fontSize: '0.9em'}}>
                    Advanced algorithms provide confidence scores based on cryptographic strength and validation.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Error Details for Failed Verification */}
        {!verificationResult.isValid && (
          <div className="section">
            <h4 className="sectionTitle">🔍 Failure Analysis</h4>
            <div className="alert alertError">
              <div className="alertContent">
                <div className="alertIcon">🔧</div>
                <div className="alertText">
                  <h4 className="alertTitle">Technical Details</h4>
                  <p className="alertMessage">
                    The cryptographic verification failed. This could indicate:
                  </p>
                  <ul style={{margin: 'var(--space-sm) 0 0 var(--space-lg)'}}>
                    <li>Invalid or tampered proof data</li>
                    <li>Incorrect verification parameters</li>
                    <li>Expired or revoked certificate</li>
                    <li>Security protocol mismatch</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnhancedVerificationResult;
