import { Actor, HttpAgent } from '@dfinity/agent';
import { idlFactory as zkpCertificateIdlFactory } from '../../src/declarations/zkp_certificate/zkp_certificate.did.js';

class ZKPCertificateService {
  constructor() {
    this.actor = null;
    this.agent = null;
    this.canisterId = process.env.NEXT_PUBLIC_ZKP_CERTIFICATE_CANISTER_ID || 'bw4dl-smaaa-aaaaa-qaacq-cai';
    this.initialized = false;
    this.initPromise = null;
  }

  async initializeActor() {
    if (this.initPromise) {
      return this.initPromise;
    }
    
    this.initPromise = this._doInitialize();
    return this.initPromise;
  }

  async _doInitialize() {
    try {
      // Create agent
      this.agent = new HttpAgent({
        host: process.env.NEXT_PUBLIC_IC_HOST || 'http://localhost:4943'
      });

      // Fetch root key for local development
      if (process.env.NODE_ENV !== 'production') {
        await this.agent.fetchRootKey();
      }

      // Create actor
      this.actor = Actor.createActor(zkpCertificateIdlFactory, {
        agent: this.agent,
        canisterId: this.canisterId
      });

      this.initialized = true;
      console.log('ZKP Certificate service initialized');
    } catch (error) {
      console.error('Failed to initialize ZKP Certificate service:', error);
      throw error;
    }
  }

  async setIdentity(identity) {
    if (!identity) {
      throw new Error('Identity is required');
    }
    
    try {
      // Ensure service is initialized first
      if (!this.initialized) {
        await this.initializeActor();
      }
      
      this.agent.replaceIdentity(identity);
      this.actor = Actor.createActor(zkpCertificateIdlFactory, {
        agent: this.agent,
        canisterId: this.canisterId
      });
      console.log('ZKP Certificate service identity updated');
    } catch (error) {
      console.error('Failed to set identity:', error);
      throw error;
    }
  }

  async storeCertificate(documentHash, metadata, documentInfo = null) {
    try {
      console.log('📋 ZKP Service: Starting storeCertificate...');
      console.log('📋 Document hash:', documentHash);
      console.log('📋 Metadata:', metadata);
      console.log('📋 Document info:', documentInfo);
      
      await this.initializeActor();
      
      if (!this.actor) {
        throw new Error('Service not initialized - actor is null');
      }

      console.log('📋 Actor initialized, preparing request...');

      const request = {
        documentHash,
        documentContent: documentInfo ? [documentInfo.content] : [],
        fileName: documentInfo?.fileName || '',
        fileSize: documentInfo?.fileSize || 0,
        mimeType: documentInfo?.mimeType || '',
        metadata: {
          studentName: metadata.studentName || '',
          institutionName: metadata.institutionName || '',
          courseType: metadata.courseType || '',
          issueDate: metadata.issueDate || '',
          grade: metadata.grade || '',
          registrationNumber: metadata.registrationNumber || '',
          institutionCode: metadata.institutionCode || '',
          certificateType: metadata.certificateType || '',
          additionalData: Object.entries(metadata.additionalData || {})
        }
      };

      console.log('📋 Sending request to canister:', request);
      const result = await this.actor.storeCertificate(request);
      console.log('📋 Canister response:', result);
      
      if ('ok' in result) {
        return { success: true, certificate: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('❌ Error storing certificate:', error);
      return { success: false, error: error.message };
    }
  }

  async getCertificate(certificateId) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.getCertificate(certificateId);
      
      if ('ok' in result) {
        return { success: true, certificate: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error getting certificate:', error);
      return { success: false, error: error.message };
    }
  }

  async getUserCertificates() {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const certificates = await this.actor.getUserCertificates();
      return { success: true, certificates };
    } catch (error) {
      console.error('Error getting user certificates:', error);
      return { success: false, error: error.message, certificates: [] };
    }
  }

  async verifyCertificateExists(certificateId, documentHash) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const exists = await this.actor.verifyCertificateExists(certificateId, documentHash);
      return { success: true, exists };
    } catch (error) {
      console.error('Error verifying certificate:', error);
      return { success: false, error: error.message, exists: false };
    }
  }

  async generateZKProof(certificateId, shareOptions) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const request = {
        certificateId,
        proofType: shareOptions.proofType || 'ownership', // Send as simple string
        fieldsToReveal: shareOptions.fieldsToReveal || [],
        expirationHours: shareOptions.expirationHours || 24,
        password: shareOptions.password ? [shareOptions.password] : [], // Optional field: [value] or []
        recipientEmail: shareOptions.recipientEmail ? [shareOptions.recipientEmail] : [], // Optional field: [value] or []
      };

      const result = await this.actor.generateZKProof(request);
      
      if ('ok' in result) {
        return { success: true, sharedProof: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error generating ZK proof:', error);
      return { success: false, error: error.message };
    }
  }

  async verifySharedProof(shareId, password = null) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const passwordParam = password ? [password] : [];
      const result = await this.actor.verifySharedProof(shareId, passwordParam);
      
      if ('ok' in result) {
        return { 
          success: true, 
          isValid: true,
          proof: result.ok.proof,
          revealedData: result.ok.revealedData,
          verification: result.ok.verification
        };
      } else {
        return { 
          success: false, 
          isValid: false,
          error: result.err 
        };
      }
    } catch (error) {
      console.error('Error verifying shared proof:', error);
      return { 
        success: false, 
        isValid: false,
        error: error.message 
      };
    }
  }

  // Generate batch ZK proof for multiple certificates
  async generateBatchZKProof(certificateIds, proofType, fieldsToReveal, expirationHours = 24) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.generateBatchZKProof(
        certificateIds,
        proofType || 'batch', // Send as simple string
        fieldsToReveal,
        expirationHours
      );
      
      if ('ok' in result) {
        return { success: true, sharedProof: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error generating batch ZK proof:', error);
      return { success: false, error: error.message };
    }
  }

  // Get enhanced analytics for shared proofs
  async getEnhancedShareAnalytics(shareId) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.getEnhancedShareAnalytics(shareId);
      
      if ('ok' in result) {
        return { success: true, analytics: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error getting enhanced analytics:', error);
      return { success: false, error: error.message };
    }
  }

  // Get ZK proof system statistics
  async getZKProofSystemStats() {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const stats = await this.actor.getZKProofSystemStats();
      return { success: true, stats };
    } catch (error) {
      console.error('Error getting ZK proof system stats:', error);
      return { success: false, error: error.message };
    }
  }

  // Verify range proof
  async verifyRangeProof(shareId, fieldName, minValue, maxValue) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.verifyRangeProof(shareId, fieldName, minValue, maxValue);
      
      if ('ok' in result) {
        return { success: true, isValid: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error verifying range proof:', error);
      return { success: false, error: error.message };
    }
  }

  // Perform system maintenance
  async performMaintenance() {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.performMaintenance();
      return { success: true, result };
    } catch (error) {
      console.error('Error performing maintenance:', error);
      return { success: false, error: error.message };
    }
  }

  async getShareAnalytics(shareId) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const result = await this.actor.getShareAnalytics(shareId);
      
      if ('ok' in result) {
        return { success: true, analytics: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error getting share analytics:', error);
      return { success: false, error: error.message };
    }
  }

  async cleanupExpiredShares() {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const cleanedCount = await this.actor.cleanupExpiredShares();
      return { success: true, cleanedCount };
    } catch (error) {
      console.error('Error cleaning up expired shares:', error);
      return { success: false, error: error.message };
    }
  }

  async getSystemStats() {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const stats = await this.actor.getSystemStats();
      return { success: true, stats };
    } catch (error) {
      console.error('Error getting system stats:', error);
      return { success: false, error: error.message };
    }
  }

  async updateCertificate(certificateId, newMetadata) {
    try {
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      const metadata = {
        studentName: newMetadata.studentName || '',
        institutionName: newMetadata.institutionName || '',
        courseType: newMetadata.courseType || '',
        issueDate: newMetadata.issueDate || '',
        grade: newMetadata.grade || '',
        registrationNumber: newMetadata.registrationNumber || '',
        institutionCode: newMetadata.institutionCode || '',
        certificateType: newMetadata.certificateType || '',
        additionalData: Object.entries(newMetadata.additionalData || {})
      };

      const result = await this.actor.updateCertificate(certificateId, metadata);
      
      if ('ok' in result) {
        return { success: true, certificate: result.ok };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error updating certificate:', error);
      return { success: false, error: error.message };
    }
  }

  async downloadDocument(certificateId) {
    try {
      await this.initializeActor();
      
      if (!this.actor) {
        throw new Error('Service not initialized');
      }

      console.log('🔽 Downloading document for certificate:', certificateId);
      const result = await this.actor.downloadDocument(certificateId);
      
      if ('ok' in result) {
        const documentData = result.ok;
        
        // Convert the blob content to a downloadable file
        const blob = new Blob([documentData.content], { type: documentData.mimeType });
        const url = URL.createObjectURL(blob);
        
        // Create download link
        const link = document.createElement('a');
        link.href = url;
        link.download = documentData.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up the object URL
        URL.revokeObjectURL(url);
        
        return { success: true, fileName: documentData.fileName };
      } else {
        return { success: false, error: result.err };
      }
    } catch (error) {
      console.error('Error downloading document:', error);
      return { success: false, error: error.message };
    }
  }
}

// Create singleton instance
const zkpCertificateService = new ZKPCertificateService();

export default zkpCertificateService;
