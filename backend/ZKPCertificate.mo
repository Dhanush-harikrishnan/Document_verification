import Map "mo:base/HashMap";
import Text "mo:base/Text";
import Time "mo:base/Time";
import Array "mo:base/Array";
import Result "mo:base/Result";
import Principal "mo:base/Principal";
import Blob "mo:base/Blob";
import Debug "mo:base/Debug";
import Nat "mo:base/Nat";
import Int "mo:base/Int";
import Iter "mo:base/Iter";
import Char "mo:base/Char";

actor ZKPCertificate {
    
    // Types for certificate data
    public type CertificateId = Text;
    public type DocumentHash = Text;
    public type ZKProofData = Text;
    
    public type Certificate = {
        id: CertificateId;
        documentHash: DocumentHash;
        documentContent: ?Blob; // Store the original document
        fileName: Text;
        fileSize: Nat;
        mimeType: Text;
        metadata: CertificateMetadata;
        zkProofData: ?ZKProofData;
        owner: Principal;
        createdAt: Int;
        updatedAt: Int;
        isActive: Bool;
    };
    
    public type CertificateMetadata = {
        studentName: Text;
        institutionName: Text;
        courseType: Text;
        issueDate: Text;
        grade: Text;
        registrationNumber: Text;
        institutionCode: Text;
        certificateType: Text;
        additionalData: [(Text, Text)]; // Key-value pairs for flexible data
    };
    
    public type SharedProof = {
        shareId: Text;
        certificateId: CertificateId;
        proofType: Text; // "ownership", "validity", "selective"
        zkProof: ZKProofData;
        fieldsRevealed: [Text];
        encryptedData: ?Text;
        owner: Principal;
        recipient: ?Text;
        expiresAt: Int;
        createdAt: Int;
        viewCount: Nat;
        isPasswordProtected: Bool;
    };
    
    public type CreateCertificateRequest = {
        documentHash: DocumentHash;
        documentContent: ?Blob; // Original document content
        fileName: Text;
        fileSize: Nat;
        mimeType: Text;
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
    
    // Storage
    private stable var certificateEntries : [(CertificateId, Certificate)] = [];
    private stable var sharedProofEntries : [(Text, SharedProof)] = [];
    private stable var nextCertId : Nat = 1;
    private stable var nextShareId : Nat = 1;
    
    private var certificates = Map.fromIter<CertificateId, Certificate>(
        certificateEntries.vals(), certificateEntries.size(), Text.equal, Text.hash
    );
    
    private var sharedProofs = Map.fromIter<Text, SharedProof>(
        sharedProofEntries.vals(), sharedProofEntries.size(), Text.equal, Text.hash
    );
    
    // Generate unique certificate ID
    private func generateCertificateId(metadata: CertificateMetadata) : CertificateId {
        // Create meaningful certificate ID from metadata
        let institutionCode = if (metadata.institutionCode != "") { 
            Text.map(metadata.institutionCode, func (c: Char) : Char {
                if (c == ' ') '_' else c
            })
        } else { "INST" };
        
        let year = if (metadata.issueDate != "") {
            // Extract year from date (assuming format YYYY-MM-DD or similar)
            let parts = Text.split(metadata.issueDate, #char('-'));
            let partsArray = Iter.toArray(parts);
            if (Array.size(partsArray) > 0) {
                partsArray[0]
            } else { Nat.toText(2024) }
        } else { Nat.toText(2024) };
        
        let regNumber = if (metadata.registrationNumber != "") {
            // Take first 6 characters of registration number
            let chars = Text.toIter(metadata.registrationNumber);
            var result = "";
            var count = 0;
            for (c in chars) {
                if (count < 6) {
                    result #= Char.toText(c);
                    count += 1;
                };
            };
            result
        } else { Nat.toText(nextCertId) };
        
        let courseCode = if (metadata.courseType != "") {
            // Extract course code (first 3 letters)
            let chars = Text.toIter(metadata.courseType);
            var result = "";
            var count = 0;
            for (c in chars) {
                if (count < 3 and (c >= 'A' and c <= 'Z' or c >= 'a' and c <= 'z')) {
                    result #= Char.toText(c);
                    count += 1;
                };
            };
            if (result == "") "CSE" else result
        } else { "CSE" };
        
        nextCertId += 1;
        institutionCode # "_" # year # "_" # regNumber # "_" # courseCode
    };
    
    // Generate unique share ID
    private func generateShareId() : Text {
        let id = "SHARE_" # Nat.toText(nextShareId);
        nextShareId += 1;
        id
    };
    
    // Store a new certificate
    public shared(msg) func storeCertificate(request: CreateCertificateRequest) : async Result.Result<Certificate, Text> {
        let caller = msg.caller;
        
        // Validate input
        if (request.documentHash == "") {
            return #err("Document hash cannot be empty");
        };
        
        if (request.metadata.studentName == "") {
            return #err("Student name is required");
        };
        
        // Validate file size (limit to 1MB for demo)
        if (request.fileSize > 1048576) {
            return #err("File size too large. Maximum allowed size is 1MB");
        };
        
        let certificateId = generateCertificateId(request.metadata);
        let now = Time.now();
        
        let certificate : Certificate = {
            id = certificateId;
            documentHash = request.documentHash;
            documentContent = request.documentContent;
            fileName = request.fileName;
            fileSize = request.fileSize;
            mimeType = request.mimeType;
            metadata = request.metadata;
            zkProofData = null;
            owner = caller;
            createdAt = now;
            updatedAt = now;
            isActive = true;
        };
        
        certificates.put(certificateId, certificate);
        
        Debug.print("Certificate stored: " # certificateId # " for principal: " # Principal.toText(caller));
        
        #ok(certificate)
    };
    
    // Get certificate by ID (only owner can access full data)
    public shared(msg) func getCertificate(certificateId: CertificateId) : async Result.Result<Certificate, Text> {
        let caller = msg.caller;
        
        switch (certificates.get(certificateId)) {
            case (?certificate) {
                if (Principal.equal(certificate.owner, caller)) {
                    #ok(certificate)
                } else {
                    #err("Unauthorized: You can only access your own certificates")
                }
            };
            case null {
                #err("Certificate not found")
            };
        }
    };
    
    // Get all certificates for a user
    public shared(msg) func getUserCertificates() : async [Certificate] {
        let caller = msg.caller;
        let userCerts = Array.filter<Certificate>(
            Array.map<(CertificateId, Certificate), Certificate>(
                Iter.toArray(certificates.entries()), 
                func (entry) = entry.1
            ),
            func (cert) = Principal.equal(cert.owner, caller) and cert.isActive
        );
        userCerts
    };
    
    // Download original document (only by owner)
    public shared(msg) func downloadDocument(certificateId: CertificateId) : async Result.Result<{content: Blob; fileName: Text; mimeType: Text}, Text> {
        let caller = msg.caller;
        
        switch (certificates.get(certificateId)) {
            case (?certificate) {
                if (not Principal.equal(certificate.owner, caller)) {
                    return #err("Unauthorized: You can only download your own documents");
                };
                
                if (not certificate.isActive) {
                    return #err("Certificate is not active");
                };
                
                switch (certificate.documentContent) {
                    case (?content) {
                        #ok({
                            content = content;
                            fileName = certificate.fileName;
                            mimeType = certificate.mimeType;
                        })
                    };
                    case null {
                        #err("Document content not available for this certificate")
                    };
                }
            };
            case null {
                #err("Certificate not found")
            };
        }
    };
    
    // Verify certificate exists and is valid (public read-only)
    public query func verifyCertificateExists(certificateId: CertificateId, documentHash: DocumentHash) : async Bool {
        switch (certificates.get(certificateId)) {
            case (?certificate) {
                certificate.isActive and Text.equal(certificate.documentHash, documentHash)
            };
            case null {
                false
            };
        }
    };
    
    // Generate ZK proof for certificate sharing
    public shared(msg) func generateZKProof(request: ShareCertificateRequest) : async Result.Result<SharedProof, Text> {
        let caller = msg.caller;
        
        // Verify certificate ownership
        switch (certificates.get(request.certificateId)) {
            case (?certificate) {
                if (not Principal.equal(certificate.owner, caller)) {
                    return #err("Unauthorized: You can only share your own certificates");
                };
                
                if (not certificate.isActive) {
                    return #err("Certificate is not active");
                };
                
                let shareId = generateShareId();
                let now = Time.now();
                let expirationTime = now + (request.expirationHours * 3600 * 1000 * 1000 * 1000); // Convert hours to nanoseconds
                
                // Generate mock ZK proof (in real implementation, this would use actual ZK circuits)
                let zkProof = generateMockZKProof(certificate, request.proofType, request.fieldsToReveal);
                
                let sharedProof : SharedProof = {
                    shareId = shareId;
                    certificateId = request.certificateId;
                    proofType = request.proofType;
                    zkProof = zkProof;
                    fieldsRevealed = request.fieldsToReveal;
                    encryptedData = request.password; // In real implementation, encrypt the data
                    owner = caller;
                    recipient = request.recipientEmail;
                    expiresAt = expirationTime;
                    createdAt = now;
                    viewCount = 0;
                    isPasswordProtected = switch(request.password) { case (?_) true; case null false; };
                };
                
                sharedProofs.put(shareId, sharedProof);
                
                Debug.print("ZK Proof generated: " # shareId # " for certificate: " # request.certificateId);
                
                #ok(sharedProof)
            };
            case null {
                #err("Certificate not found")
            };
        }
    };
    
    // Verify shared ZK proof
    public func verifySharedProof(shareId: Text, password: ?Text) : async Result.Result<{proof: SharedProof; revealedData: [(Text, Text)]}, Text> {
        switch (sharedProofs.get(shareId)) {
            case (?sharedProof) {
                let now = Time.now();
                
                // Check expiration
                if (now > sharedProof.expiresAt) {
                    return #err("Shared proof has expired");
                };
                
                // Check password if required
                if (sharedProof.isPasswordProtected) {
                    switch (password, sharedProof.encryptedData) {
                        case (?providedPassword, ?storedPassword) {
                            if (not Text.equal(providedPassword, storedPassword)) {
                                return #err("Invalid password");
                            };
                        };
                        case (null, ?_) {
                            return #err("Password required");
                        };
                        case _ {};
                    };
                };
                
                // Get certificate data for revealed fields
                switch (certificates.get(sharedProof.certificateId)) {
                    case (?certificate) {
                        let revealedData = extractRevealedData(certificate, sharedProof.fieldsRevealed);
                        
                        // Update view count
                        let updatedProof = {
                            sharedProof with
                            viewCount = sharedProof.viewCount + 1;
                        };
                        sharedProofs.put(shareId, updatedProof);
                        
                        #ok({proof = updatedProof; revealedData = revealedData})
                    };
                    case null {
                        #err("Associated certificate not found")
                    };
                }
            };
            case null {
                #err("Shared proof not found")
            };
        }
    };
    
    // Helper function to generate mock ZK proof
    private func generateMockZKProof(certificate: Certificate, proofType: Text, fieldsRevealed: [Text]) : ZKProofData {
        // In a real implementation, this would generate actual zk-SNARK proofs
        let proofComponents = [
            "proof_type:" # proofType,
            "cert_hash:" # certificate.documentHash,
            "fields_count:" # Nat.toText(fieldsRevealed.size()),
            "timestamp:" # Int.toText(Time.now())
        ];
        Text.join(",", proofComponents.vals())
    };
    
    // Helper function to extract revealed data
    private func extractRevealedData(certificate: Certificate, fieldsToReveal: [Text]) : [(Text, Text)] {
        var revealedData : [(Text, Text)] = [];
        
        for (field in fieldsToReveal.vals()) {
            switch (field) {
                case ("studentName") {
                    revealedData := Array.append(revealedData, [("studentName", certificate.metadata.studentName)]);
                };
                case ("institutionName") {
                    revealedData := Array.append(revealedData, [("institutionName", certificate.metadata.institutionName)]);
                };
                case ("courseType") {
                    revealedData := Array.append(revealedData, [("courseType", certificate.metadata.courseType)]);
                };
                case ("issueDate") {
                    revealedData := Array.append(revealedData, [("issueDate", certificate.metadata.issueDate)]);
                };
                case ("grade") {
                    revealedData := Array.append(revealedData, [("grade", certificate.metadata.grade)]);
                };
                case ("registrationNumber") {
                    revealedData := Array.append(revealedData, [("registrationNumber", certificate.metadata.registrationNumber)]);
                };
                case ("certificateType") {
                    revealedData := Array.append(revealedData, [("certificateType", certificate.metadata.certificateType)]);
                };
                case _ {
                    // Handle additional data fields
                    for ((key, value) in certificate.metadata.additionalData.vals()) {
                        if (Text.equal(key, field)) {
                            revealedData := Array.append(revealedData, [(key, value)]);
                        };
                    };
                };
            };
        };
        
        revealedData
    };
    
    // Get shared proof analytics
    public shared(msg) func getShareAnalytics(shareId: Text) : async Result.Result<{viewCount: Nat; createdAt: Int; expiresAt: Int}, Text> {
        let caller = msg.caller;
        
        switch (sharedProofs.get(shareId)) {
            case (?sharedProof) {
                if (Principal.equal(sharedProof.owner, caller)) {
                    #ok({
                        viewCount = sharedProof.viewCount;
                        createdAt = sharedProof.createdAt;
                        expiresAt = sharedProof.expiresAt;
                    })
                } else {
                    #err("Unauthorized: You can only view analytics for your own shared proofs")
                }
            };
            case null {
                #err("Shared proof not found")
            };
        }
    };
    
    // Clean up expired shares (can be called by anyone)
    public func cleanupExpiredShares() : async Nat {
        let now = Time.now();
        var cleanedCount = 0;
        
        let allShares = Iter.toArray(sharedProofs.entries());
        for ((shareId, sharedProof) in allShares.vals()) {
            if (now > sharedProof.expiresAt) {
                sharedProofs.delete(shareId);
                cleanedCount += 1;
            };
        };
        
        Debug.print("Cleaned up " # Nat.toText(cleanedCount) # " expired shares");
        cleanedCount
    };
    
    // Update certificate metadata (owner only)
    public shared(msg) func updateCertificate(certificateId: CertificateId, newMetadata: CertificateMetadata) : async Result.Result<Certificate, Text> {
        let caller = msg.caller;
        
        switch (certificates.get(certificateId)) {
            case (?certificate) {
                if (not Principal.equal(certificate.owner, caller)) {
                    return #err("Unauthorized: You can only update your own certificates");
                };
                
                let updatedCertificate = {
                    certificate with
                    metadata = newMetadata;
                    updatedAt = Time.now();
                };
                
                certificates.put(certificateId, updatedCertificate);
                #ok(updatedCertificate)
            };
            case null {
                #err("Certificate not found")
            };
        }
    };
    
    // System upgrade hooks
    system func preupgrade() {
        certificateEntries := Iter.toArray(certificates.entries());
        sharedProofEntries := Iter.toArray(sharedProofs.entries());
    };
    
    system func postupgrade() {
        certificateEntries := [];
        sharedProofEntries := [];
    };
    
    // Get system stats (public)
    public query func getSystemStats() : async {
        totalCertificates: Nat;
        totalSharedProofs: Nat;
        activeCertificates: Nat;
    } {
        let allCerts = Iter.toArray(certificates.entries());
        let activeCerts = Array.filter<(CertificateId, Certificate)>(
            allCerts,
            func ((_, cert)) = cert.isActive
        );
        
        {
            totalCertificates = allCerts.size();
            totalSharedProofs = sharedProofs.size();
            activeCertificates = activeCerts.size();
        }
    };
}
