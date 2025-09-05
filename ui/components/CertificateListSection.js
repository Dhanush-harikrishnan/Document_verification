import { useState, useEffect } from 'react';
import zkpCertificateService from '../service/zkp-certificate-service.js';
import styles from '../styles/Home.module.css';

export const CertificateListSection = ({ isAuthenticated, identity }) => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated && identity) {
      loadUserCertificates();
    }
  }, [isAuthenticated, identity]);

  const loadUserCertificates = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Ensure service is initialized and identity is set
      await zkpCertificateService.setIdentity(identity);
      const response = await zkpCertificateService.getUserCertificates();
      
      if (response.success) {
        const userCerts = response.certificates || [];
        if (userCerts.length === 0) {
          setError('No certificates found. Upload some certificates first.');
        } else {
          setCertificates(userCerts);
        }
      } else {
        setError('Failed to load certificates: ' + (response.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Error loading certificates:', err);
      setError('Failed to load certificates: ' + err.message);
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
            <p style={{margin: 'var(--space-sm) 0 0 0'}}>Please login to view your certificates</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="sectionHeader">
        <h2 className="sectionTitle">Certificate Management Dashboard</h2>
        <p className="sectionSubtitle">View, manage, and share all your certificates stored securely on the blockchain</p>
      </div>
      
      {loading && (
        <div className="card">
          <div className="cardContent">
            <div className="alert alertInfo">
              <div className="alertContent">
                <div className="alertIcon">
                  <span className="loadingSpinner"></span>
                </div>
                <div className="alertText">
                  <h4 className="alertTitle">Loading Certificates</h4>
                  <p className="alertMessage">Fetching your certificates from the blockchain...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alertError">
          <div className="alertContent">
            <div className="alertIcon">❌</div>
            <div className="alertText">
              <h4 className="alertTitle">Error Loading Certificates</h4>
              <p className="alertMessage">{error}</p>
            </div>
          </div>
          <div className="buttonGroup" style={{ marginTop: 'var(--space-md)' }}>
            <button onClick={loadUserCertificates} className="button buttonSecondary">
              🔄 Retry Loading
            </button>
          </div>
        </div>
      )}

      {!loading && !error && certificates.length === 0 && (
        <div className="card">
          <div className="cardContent">
            <div className="alert alertInfo">
              <div className="alertContent">
                <div className="alertIcon">📄</div>
                <div className="alertText">
                  <h4 className="alertTitle">No Certificates Found</h4>
                  <p className="alertMessage">
                    Upload your first certificate to get started with blockchain storage and zero-knowledge proof sharing.
                  </p>
                </div>
              </div>
            </div>
            
            {/* Getting Started Guide */}
            <div className="section">
              <h4 className="sectionTitle">🚀 Getting Started</h4>
              <div className="processSteps">
                <div className="processStep">
                  <div className="stepNumber">1</div>
                  <div className="stepContent">
                    <h5>Upload Certificate</h5>
                    <p>Go to the Upload tab and select your certificate file (PDF, PNG, JPEG)</p>
                  </div>
                </div>
                
                <div className="processStep">
                  <div className="stepNumber">2</div>
                  <div className="stepContent">
                    <h5>Add Metadata</h5>
                    <p>Fill in certificate details like student name, institution, and issue date</p>
                  </div>
                </div>
                
                <div className="processStep">
                  <div className="stepNumber">3</div>
                  <div className="stepContent">
                    <h5>Store on Blockchain</h5>
                    <p>Your certificate will be securely stored with zero-knowledge proof capabilities</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {certificates.length > 0 && (
        <div className="card">
          <div className="cardHeader">
            <h3 className="cardTitle">📋 Your Certificates ({certificates.length})</h3>
            <p className="cardSubtitle">Securely stored on the Internet Computer blockchain</p>
          </div>
          <div className="cardContent">
            <div className="certificateGrid">
              {certificates.map((cert) => (
                <CertificateCard
                  key={cert.id}
                  certificate={cert}
                  onShare={() => handleShareCertificate(cert)}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  function handleShareCertificate(certificate) {
    // Navigate to ZKP Share tab with the selected certificate
    console.log('Share certificate:', certificate.id);
    
    // Store the certificate ID in localStorage for the ZKP Share component to use
    localStorage.setItem('selectedCertificateForSharing', JSON.stringify({
      id: certificate.id,
      studentName: certificate.metadata?.studentName,
      institutionName: certificate.metadata?.institutionName,
      courseType: certificate.metadata?.courseType,
      grade: certificate.metadata?.grade
    }));
    
    // You could also trigger a tab change here if you have access to setActiveTab
    alert(`Certificate "${certificate.metadata?.studentName || certificate.id}" selected for sharing!\n\nGo to the "ZKP Share" tab to create a zero-knowledge proof for this certificate.`);
  }
};

const CertificateCard = ({ certificate, onShare }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  const formatDate = (timestamp) => {
    if (typeof timestamp === 'string') return timestamp;
    return new Date(Number(timestamp) / 1000000).toLocaleDateString();
  };

  return (
    <div className="listItem">
      <div className="listItemHeader">
        <div>
          <h3 className="listItemTitle">
            {certificate.metadata?.studentName || 'Unknown Student'}
          </h3>
          <div style={{marginTop: 'var(--space-xs)'}}>
            <span className={`badge ${certificate.isActive ? 'badgeSuccess' : 'badgeError'}`}>
              {certificate.isActive ? '✅ Active' : '❌ Inactive'}
            </span>
          </div>
        </div>
        
        {/* Certificate ID - Prominent Display */}
        <div style={{
          background: 'var(--gradient-primary)',
          padding: 'var(--space-md)',
          borderRadius: 'var(--radius-lg)',
          textAlign: 'center',
          minWidth: '200px'
        }}>
          <div style={{
            fontSize: '0.75rem',
            fontWeight: 'var(--font-semibold)',
            color: 'rgba(255, 255, 255, 0.9)',
            marginBottom: 'var(--space-xs)',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-wide)'
          }}>
            Certificate ID
          </div>
          <div style={{
            fontSize: '0.9rem',
            fontWeight: 'var(--font-bold)',
            color: 'white',
            fontFamily: 'var(--font-mono)',
            wordBreak: 'break-all'
          }}>
            {certificate.id}
          </div>
        </div>
      </div>
      
      <div className="listItemContent">
        <div className="listItemField">
          <div className="listItemFieldLabel">Course/Program</div>
          <div className="listItemFieldValue">{certificate.metadata?.courseType || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Institution</div>
          <div className="listItemFieldValue">{certificate.metadata?.institutionName || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Certificate Type</div>
          <div className="listItemFieldValue">{certificate.metadata?.certificateType || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Grade/Result</div>
          <div className="listItemFieldValue">{certificate.metadata?.grade || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Issue Date</div>
          <div className="listItemFieldValue">{certificate.metadata?.issueDate || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Registration Number</div>
          <div className="listItemFieldValue">{certificate.metadata?.registrationNumber || 'N/A'}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Created Date</div>
          <div className="listItemFieldValue">{formatDate(certificate.createdAt)}</div>
        </div>
        
        <div className="listItemField">
          <div className="listItemFieldLabel">Document Hash</div>
          <div className="listItemFieldValue" style={{fontFamily: 'var(--font-mono)', fontSize: '0.8rem'}}>
            {certificate.documentHash?.slice(0, 16)}...
          </div>
        </div>
      </div>

      <div className="listItemActions">
        <button 
          onClick={onShare}
          className="button buttonPrimary buttonSmall"
        >
          🔗 Share with ZKP
        </button>
        
        <button 
          className="button buttonSecondary buttonSmall"
          onClick={() => {
            const details = {
              id: certificate.id,
              studentName: certificate.metadata?.studentName,
              institutionName: certificate.metadata?.institutionName,
              courseType: certificate.metadata?.courseType,
              grade: certificate.metadata?.grade,
              issueDate: certificate.metadata?.issueDate,
              registrationNumber: certificate.metadata?.registrationNumber,
              institutionCode: certificate.metadata?.institutionCode,
              certificateType: certificate.metadata?.certificateType,
              documentHash: certificate.documentHash,
              isActive: certificate.isActive,
              createdAt: certificate.createdAt,
              additionalData: certificate.metadata?.additionalData || []
            };
            
            // Show details in a modal or alert for now
            alert(`Certificate Details:\n\n${JSON.stringify(details, null, 2)}`);
          }}
        >
          📄 View Details
        </button>
        
        <button 
          className="button buttonSecondary buttonSmall"
          onClick={() => {
            // Generate a downloadable certificate file
            const certificateData = {
              id: certificate.id,
              studentName: certificate.metadata?.studentName,
              institutionName: certificate.metadata?.institutionName,
              courseType: certificate.metadata?.courseType,
              grade: certificate.metadata?.grade,
              issueDate: certificate.metadata?.issueDate,
              registrationNumber: certificate.metadata?.registrationNumber,
              institutionCode: certificate.metadata?.institutionCode,
              certificateType: certificate.metadata?.certificateType,
              documentHash: certificate.documentHash,
              isActive: certificate.isActive,
              createdAt: new Date(Number(certificate.createdAt) / 1000000).toISOString(),
              blockchainVerified: true,
              additionalData: Object.fromEntries(certificate.metadata?.additionalData || [])
            };
            
            const dataStr = JSON.stringify(certificateData, null, 2);
            const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
            
            const exportFileDefaultName = `certificate-${certificate.id}.json`;
            
            const linkElement = document.createElement('a');
            linkElement.setAttribute('href', dataUri);
            linkElement.setAttribute('download', exportFileDefaultName);
            linkElement.click();
          }}
        >
          💾 Download JSON
        </button>
        
        <button 
          className={`button ${isDownloading ? 'buttonSecondary' : 'buttonSuccess'} buttonSmall`}
          onClick={async () => {
            try {
              setIsDownloading(true);
              setDownloadError('');
              
              console.log('Downloading original document for certificate:', certificate.id);
              const result = await zkpCertificateService.downloadDocument(certificate.id);
              
              if (result.success) {
                console.log('✅ Document downloaded successfully:', result.fileName);
              } else {
                setDownloadError('Failed to download document: ' + result.error);
              }
            } catch (err) {
              console.error('Download error:', err);
              setDownloadError('Failed to download document: ' + err.message);
            } finally {
              setIsDownloading(false);
            }
          }}
          disabled={isDownloading}
        >
          {isDownloading ? (
            <div style={{display: 'flex', alignItems: 'center', gap: 'var(--space-xs)'}}>
              <div className="spinner" style={{width: '12px', height: '12px'}}></div>
              Downloading...
            </div>
          ) : (
            <>📄 Download Original</>
          )}
        </button>
      </div>

      {downloadError && (
        <div className="alert alertError" style={{marginTop: 'var(--space-md)'}}>
          <div>{downloadError}</div>
        </div>
      )}
    </div>
  );
};
