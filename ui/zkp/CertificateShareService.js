import zkpCertificateService from '../service/zkp-certificate-service.js';
import QRCode from 'qrcode';
import CryptoJS from 'crypto-js';

class CertificateShareService {
  constructor() {
    this.sharedProofs = new Map(); // In-memory storage for demo
    this.baseUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  }

  // Share certificate with zero-knowledge proof
  async shareCertificateWithZKP(certificateId, shareOptions = {}) {
    try {
      const {
        proofType = 'ownership',
        fieldsToReveal = [],
        expirationHours = 24,
        password = null,
        recipientEmail = null
      } = shareOptions;

      // Generate ZK proof using the blockchain backend
      const result = await zkpCertificateService.generateZKProof(certificateId, {
        proofType,
        fieldsToReveal,
        expirationHours,
        password,
        recipientEmail
      });

      if (!result.success) {
        throw new Error(result.error);
      }

      const sharedProof = result.sharedProof;
      const shareId = sharedProof.shareId;
      const shareUrl = `${this.baseUrl}/verify-shared/${shareId}`;

      // Generate QR code
      const qrCode = await QRCode.toDataURL(shareUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      return {
        shareId,
        shareUrl,
        qrCode,
        expiresAt: Number(sharedProof.expiresAt) / 1000000, // Convert from nanoseconds to milliseconds
        proofType: sharedProof.proofType,
        fieldsRevealed: sharedProof.fieldsRevealed.length,
        success: true
      };

    } catch (error) {
      console.error('Error sharing certificate:', error);
      throw new Error(`Failed to share certificate: ${error.message}`);
    }
  }

  // Retrieve shared certificate proof
  async getSharedProof(shareId, password = null) {
    try {
      const result = await zkpCertificateService.verifySharedProof(shareId, password);
      return result;
    } catch (error) {
      console.error('Error retrieving shared proof:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Verify shared certificate proof
  async verifySharedProof(shareId, password = null) {
    try {
      const result = await zkpCertificateService.verifySharedProof(shareId, password);
      
      if (!result.success) {
        return {
          isValid: false,
          error: result.error,
          shareId
        };
      }

      return {
        isValid: result.isValid,
        metadata: {
          proofType: result.proof.proofType,
          createdAt: Number(result.proof.createdAt) / 1000000, // Convert from nanoseconds
          expiresAt: Number(result.proof.expiresAt) / 1000000,
          recipientEmail: result.proof.recipient?.[0] || null
        },
        shareId,
        verifiedAt: Date.now(),
        proofType: result.proof.proofType,
        fieldsRevealed: result.proof.fieldsRevealed || [],
        revealedData: Object.fromEntries(result.revealedData || [])
      };

    } catch (error) {
      console.error('Error verifying shared proof:', error);
      return {
        isValid: false,
        error: error.message,
        shareId
      };
    }
  }

  // List certificates uploaded by user
  async getUserCertificates(userPrincipal) {
    try {
      const result = await zkpCertificateService.getUserCertificates();
      
      if (!result.success) {
        return {
          success: false,
          error: result.error,
          certificates: []
        };
      }

      // Transform blockchain data to UI format
      const certificates = result.certificates.map(cert => ({
        id: cert.id,
        type: cert.metadata.certificateType || 'Certificate',
        institution: cert.metadata.institutionName,
        issueDate: cert.metadata.issueDate,
        status: cert.isActive ? 'verified' : 'inactive',
        canShare: cert.isActive,
        studentName: cert.metadata.studentName,
        course: cert.metadata.courseType,
        grade: cert.metadata.grade,
        registrationNumber: cert.metadata.registrationNumber
      }));

      return {
        certificates,
        totalCount: certificates.length,
        success: true
      };

    } catch (error) {
      console.error('Error fetching user certificates:', error);
      return {
        success: false,
        error: error.message,
        certificates: []
      };
    }
  }

  // Get certificate details for sharing
  async getCertificateForSharing(certificateId, userPrincipal) {
    try {
      const result = await zkpCertificateService.getCertificate(certificateId);
      
      if (!result.success) {
        return {
          success: false,
          error: result.error
        };
      }

      const cert = result.certificate;
      const certificate = {
        id: cert.id,
        type: cert.metadata.certificateType,
        studentName: cert.metadata.studentName,
        institution: cert.metadata.institutionName,
        degree: cert.metadata.courseType,
        issueDate: cert.metadata.issueDate,
        grade: cert.metadata.grade,
        registrationNumber: cert.metadata.registrationNumber,
        institutionCode: cert.metadata.institutionCode,
        // Add additional data fields
        ...Object.fromEntries(cert.metadata.additionalData || [])
      };

      return {
        certificate,
        availableFields: Object.keys(certificate).filter(key => 
          !['id'].includes(key)
        ),
        success: true
      };

    } catch (error) {
      console.error('Error fetching certificate for sharing:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Encrypt proof with password
  encryptProof(proof, password) {
    const proofString = JSON.stringify(proof);
    const encrypted = CryptoJS.AES.encrypt(proofString, password).toString();
    return encrypted;
  }

  // Decrypt proof with password
  decryptProof(encryptedProof, password) {
    try {
      const decrypted = CryptoJS.AES.decrypt(encryptedProof, password);
      const proofString = decrypted.toString(CryptoJS.enc.Utf8);
      return JSON.parse(proofString);
    } catch (error) {
      throw new Error('Invalid password or corrupted data');
    }
  }

  // Generate sharing analytics
  getShareAnalytics(shareId) {
    const shareableProof = this.sharedProofs.get(shareId);
    
    if (!shareableProof) {
      return null;
    }

    return {
      shareId,
      createdAt: shareableProof.metadata.createdAt,
      expiresAt: shareableProof.metadata.expiresAt,
      proofType: shareableProof.metadata.proofType,
      hasPassword: shareableProof.metadata.hasPassword,
      viewCount: shareableProof.viewCount || 0,
      lastViewed: shareableProof.lastViewed || null
    };
  }

  // Clean up expired shares
  cleanupExpiredShares() {
    const now = Date.now();
    for (const [shareId, shareableProof] of this.sharedProofs.entries()) {
      if (now > shareableProof.metadata.expiresAt) {
        this.sharedProofs.delete(shareId);
      }
    }
  }
}

// Create singleton instance
const certificateShareService = new CertificateShareService();

// Cleanup expired shares every hour
if (typeof window !== 'undefined') {
  setInterval(() => {
    certificateShareService.cleanupExpiredShares();
  }, 60 * 60 * 1000);
}

export default certificateShareService;
