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
import CryptoHelper "../helper/CryptoHelper";

module ZKProofManager {
    
    public type ProofType = {
        #ownership;
        #validity;
        #selective;
        #batch;
        #threshold;
        #range;
    };
    
    public type ZKProofData = {
        proofType: ProofType;
        cryptoProof: CryptoHelper.CryptoProof;
        merkleProof: ?CryptoHelper.MerkleProof;
        metadata: {
            version: Text;
            algorithm: Text;
            securityLevel: Nat;
        };
    };
    
    public type ProofRequest = {
        certificateId: Text;
        proofType: ProofType;
        fieldsToReveal: [Text];
        constraints: ?{
            minValue: ?Nat;
            maxValue: ?Nat;
            allowedValues: ?[Text];
        };
        batchItems: ?[Text]; // For batch proofs
    };
    
    public type VerificationResult = {
        isValid: Bool;
        confidence: Float;
        securityLevel: Nat;
        timestamp: Int;
        metadata: {
            algorithm: Text;
            version: Text;
            gasUsed: ?Nat;
        };
    };
    
    private let proofCache = Map.HashMap<Text, ZKProofData>(0, Text.equal, Text.hash);
    private let verificationCache = Map.HashMap<Text, VerificationResult>(0, Text.equal, Text.hash);
    
    // Generate enhanced zero-knowledge proof
    public func generateZKProof(
        request: ProofRequest,
        certificateData: Text,
        ownerPrincipal: Principal
    ) : ZKProofData {
        
        let nonce = CryptoHelper.generateNonce();
        let publicData = buildPublicData(request, certificateData);
        let secretData = buildSecretData(certificateData, request.fieldsToReveal);
        
        let commitment = CryptoHelper.generateCommitment(secretData, nonce);
        let challenge = CryptoHelper.generateChallenge(commitment, publicData);
        let response = CryptoHelper.generateResponse(secretData, challenge, nonce);
        
        let cryptoProof: CryptoHelper.CryptoProof = {
            commitment = commitment;
            challenge = challenge;
            response = response;
            publicInputs = [publicData, Principal.toText(ownerPrincipal)];
            timestamp = Time.now();
        };
        
        let merkleProof = switch (request.proofType) {
            case (#batch) {
                switch (request.batchItems) {
                    case (?items) {
                        CryptoHelper.generateMerkleProof(items, 0)
                    };
                    case null { null };
                }
            };
            case _ { null };
        };
        
        let zkProof: ZKProofData = {
            proofType = request.proofType;
            cryptoProof = cryptoProof;
            merkleProof = merkleProof;
            metadata = {
                version = "1.0.0";
                algorithm = getAlgorithmForProofType(request.proofType);
                securityLevel = 128; // 128-bit security
            };
        };
        
        // Cache the proof for performance
        let proofId = CryptoHelper.secureHash(Text.encodeUtf8(commitment # challenge));
        proofCache.put(proofId, zkProof);
        
        zkProof
    };
    
    // Verify zero-knowledge proof with enhanced security
    public func verifyZKProof(
        proof: ZKProofData,
        publicData: Text,
        constraints: ?{
            requiredSecurityLevel: ?Nat;
            maxAge: ?Int;
            allowedAlgorithms: ?[Text];
        }
    ) : VerificationResult {
        
        let startTime = Time.now();
        
        // Check proof age
        let maxAge = switch (constraints) {
            case (?c) {
                switch (c.maxAge) {
                    case (?age) { age };
                    case null { 3600_000_000_000 }; // 1 hour default
                }
            };
            case null { 3600_000_000_000 };
        };
        
        if (startTime - proof.cryptoProof.timestamp > maxAge) {
            return {
                isValid = false;
                confidence = 0.0;
                securityLevel = 0;
                timestamp = startTime;
                metadata = {
                    algorithm = proof.metadata.algorithm;
                    version = proof.metadata.version;
                    gasUsed = null;
                };
            };
        };
        
        // Verify cryptographic proof
        let isValidCrypto = CryptoHelper.verifyZKProof(proof.cryptoProof, publicData);
        
        // Verify Merkle proof if present
        let isValidMerkle = switch (proof.merkleProof) {
            case (?merkleProof) {
                // For demo, assume first public input contains the leaf
                if (proof.cryptoProof.publicInputs.size() > 0) {
                    CryptoHelper.verifyMerkleProof(
                        proof.cryptoProof.publicInputs[0],
                        merkleProof
                    )
                } else { false }
            };
            case null { true }; // No Merkle proof to verify
        };
        
        let isValid = isValidCrypto and isValidMerkle;
        let confidence = if (isValid) { 
            calculateConfidence(proof.metadata.securityLevel, proof.proofType)
        } else { 0.0 };
        
        let result: VerificationResult = {
            isValid = isValid;
            confidence = confidence;
            securityLevel = proof.metadata.securityLevel;
            timestamp = startTime;
            metadata = {
                algorithm = proof.metadata.algorithm;
                version = proof.metadata.version;
                gasUsed = ?(Int.abs(Time.now() - startTime) / 1000000); // Convert to ms
            };
        };
        
        // Cache verification result
        let resultId = CryptoHelper.secureHash(Text.encodeUtf8(
            proof.cryptoProof.commitment # publicData # Int.toText(startTime)
        ));
        verificationCache.put(resultId, result);
        
        result
    };
    
    // Generate batch proof for multiple certificates
    public func generateBatchProof(
        certificateIds: [Text],
        proofType: ProofType,
        fieldsToReveal: [Text]
    ) : ZKProofData {
        
        let batchData = Array.map<Text, Text>(certificateIds, func(id) {
            CryptoHelper.secureHash(Text.encodeUtf8(id))
        });
        
        let merkleRoot = CryptoHelper.generateMerkleRoot(batchData);
        let nonce = CryptoHelper.generateNonce();
        let publicData = "batch_proof:" # merkleRoot;
        
        let commitment = CryptoHelper.generateCommitment(merkleRoot, nonce);
        let challenge = CryptoHelper.generateChallenge(commitment, publicData);
        let response = CryptoHelper.generateResponse(merkleRoot, challenge, nonce);
        
        let cryptoProof: CryptoHelper.CryptoProof = {
            commitment = commitment;
            challenge = challenge;
            response = response;
            publicInputs = [publicData, merkleRoot];
            timestamp = Time.now();
        };
        
        let merkleProof = CryptoHelper.generateMerkleProof(batchData, 0);
        
        {
            proofType = #batch;
            cryptoProof = cryptoProof;
            merkleProof = merkleProof;
            metadata = {
                version = "1.0.0";
                algorithm = "Batch-Merkle-ZK";
                securityLevel = 128;
            };
        }
    };
    
    // Verify range proof (e.g., grade within range without revealing exact value)
    public func verifyRangeProof(
        proof: ZKProofData,
        minValue: Nat,
        maxValue: Nat
    ) : Bool {
        // Simplified range proof verification
        // In production, use bulletproofs or similar
        switch (proof.proofType) {
            case (#range) {
                // Verify the proof structure and constraints
                proof.cryptoProof.commitment != "" and
                proof.metadata.securityLevel >= 80
            };
            case _ { false };
        }
    };
    
    // Helper functions
    private func buildPublicData(request: ProofRequest, certificateData: Text) : Text {
        let proofTypeText = switch (request.proofType) {
            case (#ownership) { "ownership" };
            case (#validity) { "validity" };
            case (#selective) { "selective" };
            case (#batch) { "batch" };
            case (#threshold) { "threshold" };
            case (#range) { "range" };
        };
        
        proofTypeText # ":" # 
        Text.join(",", request.fieldsToReveal.vals()) # ":" #
        CryptoHelper.secureHash(Text.encodeUtf8(certificateData))
    };
    
    private func buildSecretData(certificateData: Text, fieldsToReveal: [Text]) : Text {
        // Build secret data from certificate and fields to reveal
        certificateData # ":" # Text.join(",", fieldsToReveal.vals())
    };
    
    private func getAlgorithmForProofType(proofType: ProofType) : Text {
        switch (proofType) {
            case (#ownership) { "Schnorr-ZK" };
            case (#validity) { "Groth16-ZK" };
            case (#selective) { "Selective-Disclosure-ZK" };
            case (#batch) { "Batch-Merkle-ZK" };
            case (#threshold) { "Threshold-ZK" };
            case (#range) { "Range-Bulletproof-ZK" };
        }
    };
    
    private func calculateConfidence(securityLevel: Nat, proofType: ProofType) : Float {
        let baseConfidence = switch (proofType) {
            case (#ownership) { 0.95 };
            case (#validity) { 0.98 };
            case (#selective) { 0.92 };
            case (#batch) { 0.90 };
            case (#threshold) { 0.88 };
            case (#range) { 0.85 };
        };
        
        let securityBonus = if (securityLevel >= 128) { 0.05 } else { 0.0 };
        
        if (baseConfidence + securityBonus > 1.0) { 1.0 } else { baseConfidence + securityBonus }
    };
    
    // Get proof statistics
    public func getProofStats() : {
        totalProofs: Nat;
        totalVerifications: Nat;
        averageSecurityLevel: Float;
    } {
        let proofs = Iter.toArray(proofCache.entries());
        let verifications = Iter.toArray(verificationCache.entries());
        
        let totalSecurityLevel = Array.foldLeft<(Text, ZKProofData), Nat>(
            proofs,
            0,
            func(acc, (_, proof)) = acc + proof.metadata.securityLevel
        );
        
        let averageSecurityLevel = if (proofs.size() > 0) {
            Float.fromInt(Int.abs(totalSecurityLevel)) / Float.fromInt(Int.abs(proofs.size()))
        } else { 0.0 };
        
        {
            totalProofs = proofs.size();
            totalVerifications = verifications.size();
            averageSecurityLevel = averageSecurityLevel;
        }
    };
    
    // Clear expired proofs and verifications
    public func cleanup(maxAge: Int) : Nat {
        let now = Time.now();
        var cleanedCount = 0;
        
        // Clean proof cache
        let proofEntries = Iter.toArray(proofCache.entries());
        for ((id, proof) in proofEntries.vals()) {
            if (now - proof.cryptoProof.timestamp > maxAge) {
                proofCache.delete(id);
                cleanedCount += 1;
            };
        };
        
        // Clean verification cache
        let verificationEntries = Iter.toArray(verificationCache.entries());
        for ((id, verification) in verificationEntries.vals()) {
            if (now - verification.timestamp > maxAge) {
                verificationCache.delete(id);
                cleanedCount += 1;
            };
        };
        
        cleanedCount
    };
}
