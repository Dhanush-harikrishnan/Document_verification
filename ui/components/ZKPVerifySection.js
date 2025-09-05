import { useState } from 'react';
import certificateShareService from '../zkp/CertificateShareService.js';

export const ZKPVerifySection = () => {
  const [shareId, setShareId] = useState('');
  const [password, setPassword] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = async () => {
    if (!shareId.trim()) {
      setError('Please enter a share ID');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setVerificationResult(null);

      const result = await certificateShareService.verifySharedProof(
        shareId.trim(),
        password || null
      );

      if (result.isValid !== undefined) {
        setVerificationResult(result);
      } else {
        setError(result.error || 'Verification failed');
      }
    } catch (err) {
      setError('Failed to verify proof: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setShareId('');
    setPassword('');
    setVerificationResult(null);
    setError('');
  };

  return (
    <div className="section">
      <div className="sectionHeader">
        <h2 className="sectionTitle">Zero-Knowledge Proof Verification</h2>
        <p className="sectionSubtitle">Verify certificate authenticity without revealing sensitive information using cryptographic proofs</p>
      </div>

      {/* Verification Form Card */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">🔍 Proof Verification</h3>
          <p className="cardSubtitle">Enter verification details to validate shared certificates</p>
        </div>
        <div className="cardContent">
          <div className="formGrid">
            <div className="formGroup">
              <label className="label labelRequired">Share ID or URL</label>
              <input
                type="text"
                value={shareId}
                onChange={(e) => {
                  const value = e.target.value;
                  // Extract share ID from URL if full URL is provided
                  const match = value.match(/\/verify-shared\/([^\/\?]+)/);
                  setShareId(match ? match[1] : value);
                }}
                placeholder="Enter share ID or paste complete share URL"
                className="input"
              />
              <div className="helpText">
                You can paste either the share ID or the complete sharing URL
              </div>
            </div>

            <div className="formGroup">
              <label className="label">Access Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password if proof is password-protected"
                className="input"
              />
              <div className="helpText">
                Optional: Only required if the shared proof is password-protected
              </div>
            </div>

            <div className="buttonGroup">
              <button 
                onClick={handleVerify}
                disabled={loading || !shareId.trim()}
                className={`button buttonPrimary ${loading || !shareId.trim() ? 'buttonDisabled' : ''}`}
              >
                {loading ? (
                  <>
                    <span className="loadingSpinner"></span>
                    Verifying Proof...
                  </>
                ) : (
                  <>
                    🔍 Verify Proof
                  </>
                )}
              </button>
              
              <button 
                onClick={resetForm}
                className="button buttonSecondary"
                disabled={loading}
              >
                🔄 Reset Form
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="alert alertError">
          <div className="alertContent">
            <div className="alertIcon">❌</div>
            <div className="alertText">
              <h4 className="alertTitle">Verification Error</h4>
              <p className="alertMessage">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Verification Results */}
      {verificationResult && (
        <div className={`card ${verificationResult.isValid ? 'cardSuccess' : 'cardError'}`}>
          <div className="cardHeader">
            <h3 className="cardTitle">
              {verificationResult.isValid ? '✅ Verification Successful' : '❌ Verification Failed'}
            </h3>
          </div>
          
          <div className="cardContent">
            {/* Main Status Alert */}
            <div className={`alert ${verificationResult.isValid ? 'alertSuccess' : 'alertError'}`}>
              <div className="alertContent">
                <div className="alertIcon">
                  {verificationResult.isValid ? '🎉' : '⚠️'}
                </div>
                <div className="alertText">
                  <h4 className="alertTitle">
                    {verificationResult.isValid ? 'Proof Cryptographically Valid' : 'Proof Verification Failed'}
                  </h4>
                  <p className="alertMessage">
                    {verificationResult.isValid 
                      ? 'The zero-knowledge proof has been successfully verified. Certificate authenticity confirmed without revealing sensitive information.'
                      : 'The proof could not be verified. This may indicate tampering, incorrect credentials, or an expired share link.'
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Detailed Information for Valid Proofs */}
            {verificationResult.isValid && (
              <>
                {/* Proof Metadata */}
                <div className="section">
                  <h4 className="sectionTitle">📋 Verification Details</h4>
                  <div className="infoGrid">
                    <div className="infoItem">
                      <strong>Proof Type:</strong>
                      <span className="proofType">
                        {verificationResult.proofType === 'ownership' && '🏆 Certificate Ownership'}
                        {verificationResult.proofType === 'validity' && '✅ Certificate Validity'}
                        {verificationResult.proofType === 'selective' && '🔒 Selective Disclosure'}
                      </span>
                    </div>

                    <div className="infoItem">
                      <strong>Verified At:</strong>
                      <span>{new Date(verificationResult.verifiedAt).toLocaleString()}</span>
                    </div>

                    {verificationResult.metadata && (
                      <>
                        <div className="infoItem">
                          <strong>Shared At:</strong>
                          <span>{new Date(verificationResult.metadata.createdAt).toLocaleString()}</span>
                        </div>

                        <div className="infoItem">
                          <strong>Expires At:</strong>
                          <span>{new Date(verificationResult.metadata.expiresAt).toLocaleString()}</span>
                        </div>

                        {verificationResult.metadata.recipientEmail && (
                          <div className="infoItem">
                            <strong>Intended Recipient:</strong>
                            <span>{verificationResult.metadata.recipientEmail}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Revealed Data for Selective Disclosure */}
                {verificationResult.revealedData && (
                  <div className="section">
                    <h4 className="sectionTitle">🔓 Revealed Information</h4>
                    <div className="infoGrid">
                      {Object.entries(verificationResult.revealedData).map(([key, value]) => (
                        <div key={key} className="infoItem">
                          <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong>
                          <span>{value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="alert alertWarning">
                      <div className="alertContent">
                        <div className="alertIcon">⚠️</div>
                        <div className="alertText">
                          <p className="alertMessage">
                            Only the above information has been selectively revealed. All other certificate details remain completely private and protected.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Zero-Knowledge Guarantees */}
                <div className="section">
                  <h4 className="sectionTitle">🛡️ Privacy & Security Guarantees</h4>
                  <div className="guaranteesContainer">
                    <ul className="guaranteesList">
                      <li>✅ Certificate authenticity verified without revealing content</li>
                      <li>✅ Cryptographic proof prevents forgery or tampering</li>
                      <li>✅ No sensitive information leaked during verification process</li>
                      {verificationResult.proofType === 'ownership' && (
                        <li>✅ Proves certificate ownership without revealing holder identity</li>
                      )}
                      {verificationResult.proofType === 'validity' && (
                        <li>✅ Confirms certificate validity without exposing specific details</li>
                      )}
                      {verificationResult.proofType === 'selective' && (
                        <li>✅ Only specified fields revealed, all other data remains private</li>
                      )}
                    </ul>
                  </div>
                </div>
              </>
            )}

            {/* Error Details for Failed Verification */}
            {!verificationResult.isValid && verificationResult.error && (
              <div className="section">
                <h4 className="sectionTitle">🔍 Error Analysis</h4>
                <div className="alert alertError">
                  <div className="alertContent">
                    <div className="alertIcon">🔧</div>
                    <div className="alertText">
                      <h4 className="alertTitle">Technical Details</h4>
                      <p className="alertMessage">{verificationResult.error}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Educational Information */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">🎓 How Zero-Knowledge Proof Verification Works</h3>
          <p className="cardSubtitle">Understanding the technology behind private certificate verification</p>
        </div>
        <div className="cardContent">
          {/* Key Concepts Grid */}
          <div className="helpGrid">
            <div className="helpItem">
              <h4 className="helpItemTitle">
                🔒 Privacy-First Design
              </h4>
              <p className="helpItemText">
                Verification proves certificate authenticity without revealing any sensitive information. 
                The underlying cryptographic protocols ensure complete privacy protection.
              </p>
            </div>
            
            <div className="helpItem">
              <h4 className="helpItemTitle">
                🔐 Cryptographic Security
              </h4>
              <p className="helpItemText">
                Uses advanced cryptographic protocols including hash functions and digital signatures 
                that are mathematically impossible to forge or fake.
              </p>
            </div>
            
            <div className="helpItem">
              <h4 className="helpItemTitle">
                ⚡ Instant Verification
              </h4>
              <p className="helpItemText">
                Mathematical proofs provide immediate verification without contacting issuing institutions, 
                enabling fast and reliable certificate validation.
              </p>
            </div>
            
            <div className="helpItem">
              <h4 className="helpItemTitle">
                🌐 Decentralized Trust
              </h4>
              <p className="helpItemText">
                No central authority needed - verification works independently on the blockchain, 
                providing trustless and transparent certificate validation.
              </p>
            </div>
          </div>

          {/* Technical Process */}
          <div className="section">
            <h4 className="sectionTitle">🔧 Technical Process</h4>
            <div className="processSteps">
              <div className="processStep">
                <div className="stepNumber">1</div>
                <div className="stepContent">
                  <h5>Share ID Processing</h5>
                  <p>The system extracts and validates the unique share identifier from the provided URL or ID.</p>
                </div>
              </div>
              
              <div className="processStep">
                <div className="stepNumber">2</div>
                <div className="stepContent">
                  <h5>Cryptographic Verification</h5>
                  <p>Advanced algorithms verify the mathematical proof without accessing the original certificate data.</p>
                </div>
              </div>
              
              <div className="processStep">
                <div className="stepNumber">3</div>
                <div className="stepContent">
                  <h5>Result Validation</h5>
                  <p>The system confirms authenticity and displays verification results with detailed security guarantees.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Security Features */}
          <div className="section">
            <h4 className="sectionTitle">🛡️ Security Features</h4>
            <div className="securityFeatures">
              <div className="securityFeature">
                <div className="featureIcon">🔐</div>
                <div className="featureContent">
                  <h5>End-to-End Encryption</h5>
                  <p>All verification data is encrypted during transmission and processing</p>
                </div>
              </div>
              
              <div className="securityFeature">
                <div className="featureIcon">🎯</div>
                <div className="featureContent">
                  <h5>Selective Disclosure</h5>
                  <p>Only specified information is revealed, keeping all other data private</p>
                </div>
              </div>
              
              <div className="securityFeature">
                <div className="featureIcon">⏰</div>
                <div className="featureContent">
                  <h5>Time-Limited Access</h5>
                  <p>Share links have expiration dates to prevent unauthorized long-term access</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
