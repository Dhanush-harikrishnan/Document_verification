import { useState } from 'react';
import certificateShareService from '../zkp/CertificateShareService.js';
import styles from '../styles/Home.module.css';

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
    <div className={styles.section}>
      <h2>Verify Zero-Knowledge Proof</h2>
      <p>Enter a share ID to verify a certificate without revealing its contents</p>

      <div className={styles.verifyForm}>
        <div className={styles.inputGroup}>
          <label>Share ID or URL:</label>
          <input
            type="text"
            value={shareId}
            onChange={(e) => {
              const value = e.target.value;
              // Extract share ID from URL if full URL is provided
              const match = value.match(/\/verify-shared\/([^\/\?]+)/);
              setShareId(match ? match[1] : value);
            }}
            placeholder="Enter share ID or paste share URL"
            className={styles.input}
          />
        </div>

        <div className={styles.inputGroup}>
          <label>Password (if required):</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter password if proof is protected"
            className={styles.input}
          />
        </div>

        <div className={styles.buttonGroup}>
          <button 
            onClick={handleVerify}
            disabled={loading || !shareId.trim()}
            className={styles.verifyButton}
          >
            {loading ? 'Verifying Proof...' : 'Verify Proof'}
          </button>
          
          <button 
            onClick={resetForm}
            className={styles.resetButton}
          >
            Reset
          </button>
        </div>
      </div>

      {error && (
        <div className={styles.error}>
          <h3>Verification Error</h3>
          <p>{error}</p>
        </div>
      )}

      {verificationResult && (
        <div className={`${styles.verificationResult} ${verificationResult.isValid ? styles.valid : styles.invalid}`}>
          <h3>Verification Result</h3>
          
          <div className={styles.resultStatus}>
            <div className={`${styles.statusIcon} ${verificationResult.isValid ? styles.success : styles.failure}`}>
              {verificationResult.isValid ? '✅' : '❌'}
            </div>
            <div className={styles.statusText}>
              <h4>{verificationResult.isValid ? 'Proof Valid' : 'Proof Invalid'}</h4>
              <p>
                {verificationResult.isValid 
                  ? 'The zero-knowledge proof is cryptographically valid'
                  : 'The proof could not be verified or has been tampered with'
                }
              </p>
            </div>
          </div>

          {verificationResult.isValid && (
            <div className={styles.proofDetails}>
              <h4>Proof Details</h4>
              
              <div className={styles.detailItem}>
                <strong>Proof Type:</strong>
                <span className={styles.proofType}>
                  {verificationResult.proofType === 'ownership' && 'Certificate Ownership'}
                  {verificationResult.proofType === 'validity' && 'Certificate Validity'}
                  {verificationResult.proofType === 'selective' && 'Selective Disclosure'}
                </span>
              </div>

              <div className={styles.detailItem}>
                <strong>Verified At:</strong>
                <span>{new Date(verificationResult.verifiedAt).toLocaleString()}</span>
              </div>

              {verificationResult.metadata && (
                <>
                  <div className={styles.detailItem}>
                    <strong>Shared At:</strong>
                    <span>{new Date(verificationResult.metadata.createdAt).toLocaleString()}</span>
                  </div>

                  <div className={styles.detailItem}>
                    <strong>Expires At:</strong>
                    <span>{new Date(verificationResult.metadata.expiresAt).toLocaleString()}</span>
                  </div>

                  {verificationResult.metadata.recipientEmail && (
                    <div className={styles.detailItem}>
                      <strong>Intended Recipient:</strong>
                      <span>{verificationResult.metadata.recipientEmail}</span>
                    </div>
                  )}
                </>
              )}

              {/* Revealed Data for Selective Disclosure */}
              {verificationResult.revealedData && (
                <div className={styles.revealedData}>
                  <h4>Revealed Information</h4>
                  <div className={styles.dataGrid}>
                    {Object.entries(verificationResult.revealedData).map(([key, value]) => (
                      <div key={key} className={styles.dataItem}>
                        <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong>
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                  <p className={styles.disclaimer}>
                    ⚠️ Only the above information has been revealed. All other certificate details remain private.
                  </p>
                </div>
              )}

              {/* Zero-Knowledge Guarantees */}
              <div className={styles.zkGuarantees}>
                <h4>Zero-Knowledge Guarantees</h4>
                <ul>
                  <li>✅ Certificate authenticity verified without revealing content</li>
                  <li>✅ Cryptographic proof prevents forgery or tampering</li>
                  <li>✅ No sensitive information leaked during verification</li>
                  {verificationResult.proofType === 'ownership' && (
                    <li>✅ Proves certificate ownership without revealing identity</li>
                  )}
                  {verificationResult.proofType === 'validity' && (
                    <li>✅ Confirms certificate validity without exposing details</li>
                  )}
                  {verificationResult.proofType === 'selective' && (
                    <li>✅ Only specified fields revealed, rest remain private</li>
                  )}
                </ul>
              </div>
            </div>
          )}

          {!verificationResult.isValid && verificationResult.error && (
            <div className={styles.errorDetails}>
              <h4>Error Details</h4>
              <p>{verificationResult.error}</p>
            </div>
          )}
        </div>
      )}

      {/* Help Section */}
      <div className={styles.helpSection}>
        <h3>How Zero-Knowledge Proof Verification Works</h3>
        <div className={styles.helpGrid}>
          <div className={styles.helpItem}>
            <h4>🔒 Privacy Preserved</h4>
            <p>Verification proves certificate authenticity without revealing any sensitive information</p>
          </div>
          <div className={styles.helpItem}>
            <h4>🔐 Cryptographically Secure</h4>
            <p>Uses advanced cryptographic protocols that are impossible to forge or fake</p>
          </div>
          <div className={styles.helpItem}>
            <h4>⚡ Instant Verification</h4>
            <p>Mathematical proofs provide immediate verification without contacting issuing institutions</p>
          </div>
          <div className={styles.helpItem}>
            <h4>🌐 Decentralized</h4>
            <p>No central authority needed - verification works independently on the blockchain</p>
          </div>
        </div>
      </div>
    </div>
  );
};
