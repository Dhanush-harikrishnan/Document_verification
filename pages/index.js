import { useState } from 'react';
import { useAuth } from '../ui/hooks/useAuth.js';
import { Navigation } from '../ui/components/Navigation.js';
import { VerificationSection } from '../ui/components/VerificationSection.js';
import { EnhancedUploadSection } from '../ui/components/EnhancedUploadSection.js';
import { BulkUploadSection } from '../ui/components/BulkUploadSection.js';
import { CertificateListSection } from '../ui/components/CertificateListSection.js';
import { ZKPShareSection } from '../ui/components/ZKPShareSection.js';
import { ZKPVerifySection } from '../ui/components/ZKPVerifySection.js';
import styles from '../ui/styles/Home.module.css';

export default function Home() {
  const { isAuthenticated, identity } = useAuth();
  const [activeTab, setActiveTab] = useState('verify');

  const renderContent = () => {
    switch (activeTab) {
      case 'verify':
        return <VerificationSection isAuthenticated={isAuthenticated} identity={identity} />;
      case 'zkp-verify':
        return <ZKPVerifySection />;
      case 'upload':
        return <EnhancedUploadSection isAuthenticated={isAuthenticated} identity={identity} />;
      case 'bulk-upload':
        return <BulkUploadSection isAuthenticated={isAuthenticated} identity={identity} />;
      case 'certificates':
        return <CertificateListSection isAuthenticated={isAuthenticated} identity={identity} />;
      case 'zkp-share':
        return <ZKPShareSection isAuthenticated={isAuthenticated} identity={identity} />;
      default:
        return <VerificationSection isAuthenticated={isAuthenticated} identity={identity} />;
    }
  };

  return (
    <div className="pageContainer">
      {/* Shared Background Elements */}
      <div className="backgroundGrid"></div>
      <div className="gradientOrb1"></div>
      <div className="gradientOrb2"></div>
      <div className="gradientOrb3"></div>
      <div className="backgroundParticles"></div>
      
      <div className="pageContent">
        <Navigation 
          activeTab={activeTab} 
          setActiveTab={setActiveTab}
          isAuthenticated={isAuthenticated}
        />
        
        <main className={styles.main}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
