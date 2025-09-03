import { useState } from 'react';
import { useAuth } from '../ui/hooks/useAuth.js';
import { VerificationSection } from '../ui/components/VerificationSection.js';
import { Navigation } from '../ui/components/Navigation.js';
import styles from '../ui/styles/Home.module.css';

export default function Verify() {
  const { isAuthenticated, identity } = useAuth();
  const [activeTab, setActiveTab] = useState('verify');

  return (
    <div className={styles.container}>
      <Navigation 
        activeTab={activeTab} 
        setActiveTab={setActiveTab}
        isAuthenticated={isAuthenticated}
      />
      
      <main className={styles.main}>
        <h1 className={styles.title}>
          Document Verification
        </h1>
        
        <p className={styles.description}>
          Verify the authenticity of digital certificates
        </p>

        <VerificationSection 
          isAuthenticated={isAuthenticated} 
          identity={identity} 
        />
      </main>
    </div>
  );
}
