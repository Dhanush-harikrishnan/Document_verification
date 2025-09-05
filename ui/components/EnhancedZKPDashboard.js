import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import zkpCertificateService from '../service/zkp-certificate-service';

const EnhancedZKPDashboard = () => {
  const { isAuthenticated, identity } = useAuth();
  const [systemStats, setSystemStats] = useState(null);
  const [selectedCertificates, setSelectedCertificates] = useState([]);
  const [batchProofResult, setBatchProofResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [batchOptions, setBatchOptions] = useState({
    proofType: 'batch',
    fieldsToReveal: ['studentName', 'institutionName'],
    expirationHours: 24
  });

  useEffect(() => {
    if (isAuthenticated) {
      loadSystemStats();
    }
  }, [isAuthenticated]);

  const loadSystemStats = async () => {
    try {
      const result = await zkpCertificateService.getZKProofSystemStats();
      if (result.success) {
        setSystemStats(result.stats);
      }
    } catch (err) {
      console.error('Error loading system stats:', err);
    }
  };

  const generateBatchProof = async () => {
    if (selectedCertificates.length === 0) {
      setError('Please select at least one certificate for batch proof');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const result = await zkpCertificateService.generateBatchZKProof(
        selectedCertificates,
        batchOptions.proofType,
        batchOptions.fieldsToReveal,
        batchOptions.expirationHours
      );

      if (result.success) {
        setBatchProofResult({
          shareId: result.sharedProof.shareId,
          shareUrl: `${window.location.origin}/verify-shared/${result.sharedProof.shareId}`,
          certificateCount: selectedCertificates.length,
          securityLevel: result.sharedProof.securityLevel
        });
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(`Failed to generate batch proof: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const performMaintenance = async () => {
    setLoading(true);
    try {
      const result = await zkpCertificateService.performMaintenance();
      if (result.success) {
        alert(`Maintenance completed:\n- Expired shares removed: ${result.result.expiredSharesRemoved}\n- Expired proofs cleaned: ${result.result.expiredProofsCleaned}`);
        loadSystemStats(); // Refresh stats
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(`Maintenance failed: ${err.message}`);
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
            <p style={{margin: 'var(--space-sm) 0 0 0'}}>Please login to access the Enhanced ZKP Dashboard</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="sectionHeader">
        <h2 className="sectionTitle">🚀 Enhanced Zero-Knowledge Proof Dashboard</h2>
        <p className="sectionSubtitle">Advanced cryptographic proof generation and system management</p>
      </div>

      {/* System Statistics */}
      {systemStats && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">📊 System Statistics</h3>
          </div>
          <div className="cardContent">
            <div className="statsGrid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-md)'}}>
              <div className="statItem">
                <div className="statValue">{systemStats.totalCertificates}</div>
                <div className="statLabel">Total Certificates</div>
              </div>
              <div className="statItem">
                <div className="statValue">{systemStats.totalSharedProofs}</div>
                <div className="statLabel">Shared Proofs</div>
              </div>
              <div className="statItem">
                <div className="statValue">{systemStats.activeCertificates}</div>
                <div className="statLabel">Active Certificates</div>
              </div>
              <div className="statItem">
                <div className="statValue">{systemStats.proofStats.totalProofs}</div>
                <div className="statLabel">Generated Proofs</div>
              </div>
              <div className="statItem">
                <div className="statValue">{systemStats.proofStats.totalVerifications}</div>
                <div className="statLabel">Verifications</div>
              </div>
              <div className="statItem">
                <div className="statValue">{Math.round(systemStats.proofStats.averageSecurityLevel)}</div>
                <div className="statLabel">Avg Security Level</div>
              </div>
            </div>

            {/* Security Level Distribution */}
            <div className="section">
              <h4 className="sectionTitle">🔒 Security Level Distribution</h4>
              <div className="securityDistribution" style={{display: 'flex', gap: 'var(--space-md)'}}>
                {systemStats.securityDistribution.map(([level, count]) => (
                  <div key={level} className="securityLevel" style={{
                    padding: 'var(--space-sm)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--border-radius)',
                    textAlign: 'center'
                  }}>
                    <div style={{fontWeight: 'bold', fontSize: '1.2em'}}>{count}</div>
                    <div style={{fontSize: '0.9em', color: 'var(--text-secondary)'}}>{level}-bit</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batch Proof Generation */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">📦 Batch Zero-Knowledge Proof Generator</h3>
          <p className="cardSubtitle">Generate cryptographic proofs for multiple certificates simultaneously</p>
        </div>
        <div className="cardContent">
          <div className="formGroup">
            <label className="label">Certificate IDs (comma-separated)</label>
            <textarea
              className="textarea"
              value={selectedCertificates.join(', ')}
              onChange={(e) => setSelectedCertificates(
                e.target.value.split(',').map(id => id.trim()).filter(id => id.length > 0)
              )}
              placeholder="Enter certificate IDs separated by commas..."
              rows={3}
            />
            <div className="fieldHint">
              Enter the IDs of certificates you want to include in the batch proof
            </div>
          </div>

          <div className="formGrid">
            <div className="formGroup">
              <label className="label">Proof Type</label>
              <select
                className="select"
                value={batchOptions.proofType}
                onChange={(e) => setBatchOptions(prev => ({...prev, proofType: e.target.value}))}
              >
                <option value="batch">Batch Proof</option>
                <option value="ownership">Ownership Proof</option>
                <option value="validity">Validity Proof</option>
                <option value="selective">Selective Disclosure</option>
              </select>
            </div>

            <div className="formGroup">
              <label className="label">Expiration (Hours)</label>
              <input
                type="number"
                className="input"
                value={batchOptions.expirationHours}
                onChange={(e) => setBatchOptions(prev => ({...prev, expirationHours: parseInt(e.target.value) || 24}))}
                min="1"
                max="8760"
              />
            </div>
          </div>

          <div className="formGroup">
            <label className="label">Fields to Reveal</label>
            <div className="checkboxGrid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-sm)'}}>
              {['studentName', 'institutionName', 'courseType', 'grade', 'issueDate'].map(field => (
                <label key={field} className="checkboxLabel">
                  <input
                    type="checkbox"
                    checked={batchOptions.fieldsToReveal.includes(field)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setBatchOptions(prev => ({
                          ...prev,
                          fieldsToReveal: [...prev.fieldsToReveal, field]
                        }));
                      } else {
                        setBatchOptions(prev => ({
                          ...prev,
                          fieldsToReveal: prev.fieldsToReveal.filter(f => f !== field)
                        }));
                      }
                    }}
                  />
                  {field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                </label>
              ))}
            </div>
          </div>

          {error && (
            <div className="alert alertError">
              <div>{error}</div>
            </div>
          )}

          <div className="buttonGroup">
            <button
              onClick={generateBatchProof}
              disabled={loading || selectedCertificates.length === 0}
              className={`button ${loading ? 'buttonDisabled' : 'buttonPrimary'}`}
            >
              {loading ? '🔄 Generating...' : '🚀 Generate Batch Proof'}
            </button>
          </div>

          {batchProofResult && (
            <div className="alert alertSuccess">
              <div>
                <h4>✅ Batch Proof Generated Successfully!</h4>
                <div style={{margin: 'var(--space-sm) 0'}}>
                  <strong>Share ID:</strong> {batchProofResult.shareId}<br/>
                  <strong>Certificates:</strong> {batchProofResult.certificateCount}<br/>
                  <strong>Security Level:</strong> {batchProofResult.securityLevel}-bit<br/>
                  <strong>Share URL:</strong> 
                  <div style={{
                    background: 'var(--background-secondary)',
                    padding: 'var(--space-sm)',
                    borderRadius: 'var(--border-radius)',
                    margin: 'var(--space-sm) 0',
                    wordBreak: 'break-all',
                    fontSize: '0.9em'
                  }}>
                    {batchProofResult.shareUrl}
                  </div>
                </div>
                <button
                  onClick={() => navigator.clipboard.writeText(batchProofResult.shareUrl)}
                  className="button buttonSecondary"
                  style={{marginTop: 'var(--space-sm)'}}
                >
                  📋 Copy URL
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* System Maintenance */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">🔧 System Maintenance</h3>
          <p className="cardSubtitle">Clean up expired proofs and optimize system performance</p>
        </div>
        <div className="cardContent">
          <p style={{marginBottom: 'var(--space-md)', color: 'var(--text-secondary)'}}>
            Regular maintenance helps optimize system performance by removing expired proofs and cleaning up cached data.
          </p>
          
          <button
            onClick={performMaintenance}
            disabled={loading}
            className={`button ${loading ? 'buttonDisabled' : 'buttonSecondary'}`}
          >
            {loading ? '🔄 Running Maintenance...' : '🧹 Run System Maintenance'}
          </button>
        </div>
      </div>

      {/* Advanced Features Information */}
      <div className="card">
        <div className="cardHeader">
          <h3 className="cardTitle">🎯 Enhanced ZKP Features</h3>
        </div>
        <div className="cardContent">
          <div className="featureGrid" style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 'var(--space-md)'}}>
            <div className="featureItem">
              <h4>🔐 Cryptographic Security</h4>
              <p>Enhanced with proper cryptographic commitments, challenges, and responses using Fiat-Shamir heuristic.</p>
            </div>
            <div className="featureItem">
              <h4>📦 Batch Processing</h4>
              <p>Generate proofs for multiple certificates using Merkle tree aggregation for efficiency.</p>
            </div>
            <div className="featureItem">
              <h4>📊 Advanced Analytics</h4>
              <p>Track verification history, confidence scores, and detailed security metrics.</p>
            </div>
            <div className="featureItem">
              <h4>🎯 Range Proofs</h4>
              <p>Prove values within ranges without revealing exact values (e.g., grade ≥ 70%).</p>
            </div>
            <div className="featureItem">
              <h4>🔒 Enhanced Encryption</h4>
              <p>Improved password protection with cryptographic hashing and secure key derivation.</p>
            </div>
            <div className="featureItem">
              <h4>⚡ Performance Optimization</h4>
              <p>Caching, batch operations, and automated cleanup for better system performance.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedZKPDashboard;
