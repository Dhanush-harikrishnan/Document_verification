import { useRouter } from 'next/router';
import { useEffect, useState, useCallback } from 'react';
import certificateShareService from '../../ui/zkp/CertificateShareService.js';
import styles from '../../ui/styles/Home.module.css';

export default function VerifyShared() {
  const router = useRouter();
  const { shareId } = router.query;
  const [password, setPassword] = useState('');
  const [verificationResult, setVerificationResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleVerify = useCallback(async () => {
    if (!shareId) return;

    try {
      setLoading(true);
      setError('');
      setVerificationResult(null);

      const result = await certificateShareService.verifySharedProof(
        shareId,
        password || null
      );

      if (result.isValid !== undefined) {
        setVerificationResult(result);
      } else if (result.error && result.error.includes('Password required')) {
        setError('This shared proof requires a password');
      } else {
        setError(result.error || 'Verification failed');
      }
    } catch (err) {
      setError('Failed to verify proof: ' + err.message);
    } finally {
      setLoading(false);
    }
  }, [shareId, password]);

  useEffect(() => {
    if (shareId) {
      // Auto-verify if no password is needed
      handleVerify();
    }
  }, [shareId, handleVerify]);

  const copyShareUrl = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    alert('Share URL copied to clipboard!');
  };

  return (
    <div className={styles.container}>
      <nav style={{ padding: '1rem', background: 'rgba(255,255,255,0.05)', marginBottom: '2rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ margin: 0, color: '#ffffff' }}>Certificate Verification</h1>
          <button 
            onClick={() => router.push('/')}
            className={styles.button}
          >
            Back to Platform
          </button>
        </div>
      </nav>

      <main className={styles.main}>
        <div className={styles.content}>
          <div className={styles.section}>
            <h2>Verify Shared Certificate</h2>
            
            {shareId ? (
              <div>
                <div className={styles.inputGroup}>
                  <label>Share ID:</label>
                  <input
                    type="text"
                    value={shareId}
                    readOnly
                    className={styles.input}
                  />
                </div>

                {error && error.includes('Password required') && (
                  <div className={styles.inputGroup}>
                    <label>Password:</label>
                    <div className={styles.inputWithButton}>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter password to access proof"
                        className={styles.input}
                      />
                      <button 
                        onClick={handleVerify}
                        disabled={loading}
                        className={styles.button}
                      >
                        Verify
                      </button>
                    </div>
                  </div>
                )}

                <div className={styles.buttonGroup}>
                  <button 
                    onClick={handleVerify}
                    disabled={loading}
                    className={styles.verifyButton}
                  >
                    {loading ? 'Verifying...' : 'Verify Certificate'}
                  </button>
                  
                  <button 
                    onClick={copyShareUrl}
                    className={styles.button}
                  >
                    Copy Share URL
                  </button>
                </div>
              </div>
            ) : (
              <div className={styles.emptyState}>
                <p>No share ID provided. Please use a valid share URL.</p>
              </div>
            )}

            {error && !error.includes('Password required') && (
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
                    <h4>{verificationResult.isValid ? 'Certificate Verified' : 'Verification Failed'}</h4>
                    <p>
                      {verificationResult.isValid 
                        ? 'This certificate has been cryptographically verified using zero-knowledge proofs'
                        : 'The certificate could not be verified or may have been tampered with'
                      }
                    </p>
                  </div>
                </div>

                {verificationResult.isValid && (
                  <div className={styles.proofDetails}>
                    <h4>Verification Details</h4>
                    
                    <div className={styles.detailItem}>
                      <strong>Proof Type:</strong>
                      <span>
                        {verificationResult.proofType === 'ownership' && 'Certificate Ownership Proof'}
                        {verificationResult.proofType === 'validity' && 'Certificate Validity Proof'}
                        {verificationResult.proofType === 'selective' && 'Selective Disclosure Proof'}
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
                      </>
                    )}

                    {verificationResult.revealedData && (
                      <div className={styles.revealedData}>
                        <h4>Revealed Certificate Information</h4>
                        <div className={styles.dataGrid}>
                          {Object.entries(verificationResult.revealedData).map(([key, value]) => (
                            <div key={key} className={styles.dataItem}>
                              <strong>{key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}:</strong>
                              <span>{value}</span>
                            </div>
                          ))}
                        </div>
                        <p className={styles.disclaimer}>
                          ⚠️ Only the above information has been revealed. All other certificate details remain private and protected by zero-knowledge cryptography.
                        </p>
                      </div>
                    )}

                    <div className={styles.zkGuarantees}>
                      <h4>Zero-Knowledge Security Guarantees</h4>
                      <ul>
                        <li>✅ Certificate authenticity verified without revealing sensitive content</li>
                        <li>✅ Cryptographic proof prevents forgery, tampering, or replay attacks</li>
                        <li>✅ No private information leaked during verification process</li>
                        <li>✅ Verification works independently without contacting issuing institution</li>
                        {verificationResult.proofType === 'ownership' && (
                          <li>✅ Proves legitimate certificate ownership without revealing identity</li>
                        )}
                        {verificationResult.proofType === 'validity' && (
                          <li>✅ Confirms certificate validity without exposing personal details</li>
                        )}
                        {verificationResult.proofType === 'selective' && (
                          <li>✅ Only specified fields revealed, all other data remains completely private</li>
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

            <div className={styles.helpSection}>
              <h3>About Zero-Knowledge Proof Verification</h3>
              <div className={styles.helpGrid}>
                <div className={styles.helpItem}>
                  <h4>🔒 Maximum Privacy</h4>
                  <p>Zero-knowledge proofs allow verification of certificate authenticity without revealing any sensitive personal information or certificate contents.</p>
                </div>
                <div className={styles.helpItem}>
                  <h4>🛡️ Cryptographic Security</h4>
                  <p>Uses advanced mathematical proofs that are computationally impossible to forge, providing the highest level of security and trust.</p>
                </div>
                <div className={styles.helpItem}>
                  <h4>⚡ Instant Verification</h4>
                  <p>Verification happens immediately without needing to contact issuing institutions or access centralized databases.</p>
                </div>
                <div className={styles.helpItem}>
                  <h4>🌐 Decentralized Trust</h4>
                  <p>Built on blockchain technology, ensuring no single point of failure and complete independence from centralized authorities.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
