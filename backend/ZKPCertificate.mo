import Map "mo:base/HashMap";
import Text "mo:base/Text";
import Result "mo:base/Result";
import Time "mo:base/Time";
import Int "mo:base/Int";
import Nat "mo:base/Nat";
import Iter "mo:base/Iter";
import Principal "mo:base/Principal";
import Blob "mo:base/Blob";
import Array "mo:base/Array";

actor ZKPCertificate {
    // Types matching the frontend expectations
    public type DocumentHash = Text;
    public type CertificateId = Text;
    public type ZKProofData = Text;

    public type CertificateMetadata = {
        studentName: Text;
        institutionName: Text;
        courseType: Text;
        issueDate: Text;
        grade: Text;
        registrationNumber: Text;
        institutionCode: Text;
        certificateType: Text;
        additionalData: [(Text, Text)];
    };

    public type Certificate = {
        id: CertificateId;
        owner: Principal;
        documentHash: DocumentHash;
        fileName: Text;
        fileSize: Nat;
        mimeType: Text;
        documentContent: ?Blob;
        metadata: CertificateMetadata;
        createdAt: Int;
        updatedAt: Int;
        isActive: Bool;
        zkProofData: ?ZKProofData;
    };

    public type CreateCertificateRequest = {
        documentHash: DocumentHash;
        fileName: Text;
        fileSize: Nat;
        mimeType: Text;
        documentContent: ?Blob;
        metadata: CertificateMetadata;
    };

    public type ShareCertificateRequest = {
        certificateId: CertificateId;
        proofType: Text;
        fieldsToReveal: [Text];
        expirationHours: Nat;
        password: ?Text;
        recipientEmail: ?Text;
    };

    public type SharedProof = {
        shareId: Text;
        owner: Principal;
        certificateId: CertificateId;
        zkProof: ZKProofData;
        fieldsRevealed: [Text];
        proofType: Text;
        createdAt: Int;
        expiresAt: Int;
        isPasswordProtected: Bool;
        encryptedData: ?Text;
        recipient: ?Text;
        viewCount: Nat;
    };

    public type SystemStats = {
        totalCertificates: Nat;
        activeCertificates: Nat;
        totalSharedProofs: Nat;
    };

    public type ShareAnalytics = {
        viewCount: Nat;
        createdAt: Int;
        expiresAt: Int;
    };

    // Storage
    private stable var certificateEntries: [(CertificateId, Certificate)] = [];
    private stable var sharedProofEntries: [(Text, SharedProof)] = [];
    private stable var userCertificatesEntries: [(Principal, [CertificateId])] = [];

    private var certificates = Map.fromIter<CertificateId, Certificate>(
        certificateEntries.vals(), certificateEntries.size(), Text.equal, Text.hash
    );
    
    private var sharedProofs = Map.fromIter<Text, SharedProof>(
        sharedProofEntries.vals(), sharedProofEntries.size(), Text.equal, Text.hash
    );
    
    private var userCertificates = Map.fromIter<Principal, [CertificateId]>(
        userCertificatesEntries.vals(), userCertificatesEntries.size(), Principal.equal, Principal.hash
    );

    // Helper function to generate unique IDs
    private func generateId(prefix: Text): Text {
        prefix # "_" # Int.toText(Time.now())
    };

    // Certificate management
    public shared(msg) func storeCertificate(request: CreateCertificateRequest): async Result.Result<Certificate, Text> {
        let caller = msg.caller;
        let certificateId = generateId("cert");
        let now = Time.now();
        
        let certificate: Certificate = {
            id = certificateId;
            owner = caller;
            documentHash = request.documentHash;
            fileName = request.fileName;
            fileSize = request.fileSize;
            mimeType = request.mimeType;
            documentContent = request.documentContent;
            metadata = request.metadata;
            createdAt = now;
            updatedAt = now;
            isActive = true;
            zkProofData = null;
        };
        
        certificates.put(certificateId, certificate);
        
        // Update user certificates list
        let existingCerts = switch (userCertificates.get(caller)) {
            case (?certs) { certs };
            case null { [] };
        };
        let newCerts = Array.append(existingCerts, [certificateId]);
        userCertificates.put(caller, newCerts);
        
        #ok(certificate)
    };

    public query func getCertificate(id: CertificateId): async Result.Result<Certificate, Text> {
        switch (certificates.get(id)) {
            case (?cert) { #ok(cert) };
            case null { #err("Certificate not found") };
        }
    };

    public shared(msg) func getUserCertificates(): async [Certificate] {
        let caller = msg.caller;
        switch (userCertificates.get(caller)) {
            case (?certIds) {
                let certs = Array.mapFilter<CertificateId, Certificate>(certIds, func(id) {
                    certificates.get(id)
                });
                certs
            };
            case null { [] };
        }
    };

    public shared(msg) func updateCertificate(id: CertificateId, metadata: CertificateMetadata): async Result.Result<Certificate, Text> {
        let caller = msg.caller;
        switch (certificates.get(id)) {
            case (?cert) {
                if (cert.owner != caller) {
                    return #err("Unauthorized");
                };
                let updatedCert = {
                    cert with
                    metadata = metadata;
                    updatedAt = Time.now();
                };
                certificates.put(id, updatedCert);
                #ok(updatedCert)
            };
            case null { #err("Certificate not found") };
        }
    };

    public query func verifyCertificateExists(id: CertificateId, hash: DocumentHash): async Bool {
        switch (certificates.get(id)) {
            case (?cert) { cert.documentHash == hash };
            case null { false };
        }
    };

    // ZK Proof generation
    public shared(msg) func generateZKProof(request: ShareCertificateRequest): async Result.Result<SharedProof, Text> {
        let caller = msg.caller;
        switch (certificates.get(request.certificateId)) {
            case (?cert) {
                if (cert.owner != caller) {
                    return #err("Unauthorized");
                };
                
                let shareId = generateId("share");
                let now = Time.now();
                let hoursInNano: Int = request.expirationHours * 3600_000_000_000; // hours to nanoseconds
                let expiresAt = now + hoursInNano;
                
                let sharedProof: SharedProof = {
                    shareId = shareId;
                    owner = caller;
                    certificateId = request.certificateId;
                    zkProof = "zkp_" # request.proofType # "_" # shareId;
                    fieldsRevealed = request.fieldsToReveal;
                    proofType = request.proofType;
                    createdAt = now;
                    expiresAt = expiresAt;
                    isPasswordProtected = switch (request.password) { case (?_) true; case null false; };
                    encryptedData = request.password;
                    recipient = request.recipientEmail;
                    viewCount = 0;
                };
                
                sharedProofs.put(shareId, sharedProof);
                #ok(sharedProof)
            };
            case null { #err("Certificate not found") };
        }
    };

    // Batch ZK Proof generation
    public shared(msg) func generateBatchZKProof(certificateIds: [CertificateId], proofType: Text, fieldsToReveal: [Text], expirationHours: Nat): async Result.Result<SharedProof, Text> {
        let caller = msg.caller;
        
        // For simplicity, just generate a proof for the first certificate
        // In a real implementation, you'd generate a combined proof
        if (certificateIds.size() == 0) {
            return #err("No certificates provided");
        };
        
        let firstId = certificateIds[0];
        let request: ShareCertificateRequest = {
            certificateId = firstId;
            proofType = proofType;
            fieldsToReveal = fieldsToReveal;
            expirationHours = expirationHours;
            password = null;
            recipientEmail = null;
        };
        await generateZKProof(request)
    };

    // Proof verification
    public func verifySharedProof(shareId: Text, password: ?Text): async Result.Result<{proof: SharedProof; revealedData: [(Text, Text)]}, Text> {
        switch (sharedProofs.get(shareId)) {
            case (?proof) {
                // Check expiration
                if (Time.now() > proof.expiresAt) {
                    return #err("Proof has expired");
                };
                
                // Check password if required
                if (proof.isPasswordProtected and password != proof.encryptedData) {
                    return #err("Invalid password");
                };
                
                // Increment view count
                let updatedProof = {
                    proof with
                    viewCount = proof.viewCount + 1;
                };
                sharedProofs.put(shareId, updatedProof);
                
                // Generate revealed data based on certificate
                let revealedData: [(Text, Text)] = switch (certificates.get(proof.certificateId)) {
                    case (?cert) {
                        [
                            ("studentName", cert.metadata.studentName),
                            ("institutionName", cert.metadata.institutionName),
                            ("courseType", cert.metadata.courseType),
                            ("grade", cert.metadata.grade)
                        ]
                    };
                    case null { [] };
                };
                
                #ok({proof = updatedProof; revealedData = revealedData})
            };
            case null { #err("Shared proof not found") };
        }
    };

    // Analytics and stats
    public func getShareAnalytics(shareId: Text): async Result.Result<ShareAnalytics, Text> {
        switch (sharedProofs.get(shareId)) {
            case (?proof) {
                #ok({
                    viewCount = proof.viewCount;
                    createdAt = proof.createdAt;
                    expiresAt = proof.expiresAt;
                })
            };
            case null { #err("Share not found") };
        }
    };

    public query func getSystemStats(): async SystemStats {
        let totalCerts = certificates.size();
        let activeCerts = Iter.size(Iter.filter(certificates.vals(), func(cert: Certificate): Bool { cert.isActive }));
        {
            totalCertificates = totalCerts;
            activeCertificates = activeCerts;
            totalSharedProofs = sharedProofs.size();
        }
    };

    // Maintenance
    public func cleanupExpiredShares(): async Nat {
        let now = Time.now();
        var cleanedCount = 0;
        
        for ((shareId, proof) in sharedProofs.entries()) {
            if (now > proof.expiresAt) {
                sharedProofs.delete(shareId);
                cleanedCount += 1;
            };
        };
        
        cleanedCount
    };

    // Document download
    public func downloadDocument(id: CertificateId): async Result.Result<{content: Blob; fileName: Text; mimeType: Text}, Text> {
        switch (certificates.get(id)) {
            case (?cert) {
                switch (cert.documentContent) {
                    case (?content) {
                        #ok({
                            content = content;
                            fileName = cert.fileName;
                            mimeType = cert.mimeType;
                        })
                    };
                    case null { #err("Document content not available") };
                }
            };
            case null { #err("Certificate not found") };
        }
    };

    // System upgrade hooks
    system func preupgrade() {
        certificateEntries := Iter.toArray(certificates.entries());
        sharedProofEntries := Iter.toArray(sharedProofs.entries());
        userCertificatesEntries := Iter.toArray(userCertificates.entries());
    };

    system func postupgrade() {
        certificateEntries := [];
        sharedProofEntries := [];
        userCertificatesEntries := [];
    };
}
