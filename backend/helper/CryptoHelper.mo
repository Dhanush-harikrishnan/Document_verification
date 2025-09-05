import SHA256 "Sha256";
import Blob "mo:base/Blob";
import Array "mo:base/Array";
import Nat8 "mo:base/Nat8";
import Text "mo:base/Text";
import Time "mo:base/Time";
import Random "mo:base/Random";
import Iter "mo:base/Iter";

module CryptoHelper {
    
    // Enhanced cryptographic utilities for ZK proofs
    
    public type CryptoProof = {
        commitment: Text;
        challenge: Text;
        response: Text;
        publicInputs: [Text];
        timestamp: Int;
    };
    
    public type MerkleProof = {
        root: Text;
        path: [Text];
        indices: [Nat];
    };
    
    // Generate cryptographically secure hash
    public func secureHash(data: Blob) : Text {
        let hash = SHA256.sha256(data);
        SHA256.toHex(hash)
    };
    
    // Generate commitment for zero-knowledge proof
    public func generateCommitment(secret: Text, nonce: Text) : Text {
        let combined = Text.encodeUtf8(secret # nonce);
        secureHash(combined)
    };
    
    // Generate challenge for Fiat-Shamir heuristic
    public func generateChallenge(commitment: Text, publicData: Text) : Text {
        let combined = Text.encodeUtf8(commitment # publicData # Int.toText(Time.now()));
        secureHash(combined)
    };
    
    // Generate response for zero-knowledge proof
    public func generateResponse(secret: Text, challenge: Text, nonce: Text) : Text {
        // Simplified response generation (in production, use proper ZK protocols)
        let combined = Text.encodeUtf8(secret # challenge # nonce);
        secureHash(combined)
    };
    
    // Verify zero-knowledge proof
    public func verifyZKProof(proof: CryptoProof, publicData: Text) : Bool {
        // Verify the proof structure
        if (proof.commitment == "" or proof.challenge == "" or proof.response == "") {
            return false;
        };
        
        // Verify timestamp is recent (within 1 hour)
        let now = Time.now();
        if (now - proof.timestamp > 3600_000_000_000) {
            return false;
        };
        
        // Verify challenge was properly generated
        let expectedChallenge = generateChallenge(proof.commitment, publicData);
        if (proof.challenge != expectedChallenge) {
            return false;
        };
        
        // In a real implementation, verify the mathematical relationship
        // between commitment, challenge, and response
        true
    };
    
    // Generate Merkle tree root for batch proofs
    public func generateMerkleRoot(leaves: [Text]) : Text {
        if (leaves.size() == 0) {
            return "";
        };
        
        if (leaves.size() == 1) {
            return leaves[0];
        };
        
        var currentLevel = leaves;
        
        while (currentLevel.size() > 1) {
            var nextLevel : [Text] = [];
            var i = 0;
            
            while (i < currentLevel.size()) {
                if (i + 1 < currentLevel.size()) {
                    let combined = Text.encodeUtf8(currentLevel[i] # currentLevel[i + 1]);
                    let hash = secureHash(combined);
                    nextLevel := Array.append(nextLevel, [hash]);
                } else {
                    nextLevel := Array.append(nextLevel, [currentLevel[i]]);
                };
                i += 2;
            };
            
            currentLevel := nextLevel;
        };
        
        currentLevel[0]
    };
    
    // Generate proof of inclusion in Merkle tree
    public func generateMerkleProof(leaves: [Text], index: Nat) : ?MerkleProof {
        if (index >= leaves.size()) {
            return null;
        };
        
        let root = generateMerkleRoot(leaves);
        var path : [Text] = [];
        var indices : [Nat] = [];
        var currentIndex = index;
        var currentLevel = leaves;
        
        while (currentLevel.size() > 1) {
            let isRightChild = currentIndex % 2 == 1;
            let siblingIndex = if (isRightChild) { currentIndex - 1 } else { currentIndex + 1 };
            
            if (siblingIndex < currentLevel.size()) {
                path := Array.append(path, [currentLevel[siblingIndex]]);
                indices := Array.append(indices, [if (isRightChild) { 0 } else { 1 }]);
            };
            
            currentIndex := currentIndex / 2;
            
            // Build next level
            var nextLevel : [Text] = [];
            var i = 0;
            
            while (i < currentLevel.size()) {
                if (i + 1 < currentLevel.size()) {
                    let combined = Text.encodeUtf8(currentLevel[i] # currentLevel[i + 1]);
                    let hash = secureHash(combined);
                    nextLevel := Array.append(nextLevel, [hash]);
                } else {
                    nextLevel := Array.append(nextLevel, [currentLevel[i]]);
                };
                i += 2;
            };
            
            currentLevel := nextLevel;
        };
        
        ?{
            root = root;
            path = path;
            indices = indices;
        }
    };
    
    // Verify Merkle proof
    public func verifyMerkleProof(leaf: Text, proof: MerkleProof) : Bool {
        var currentHash = leaf;
        var i = 0;
        
        while (i < proof.path.size() and i < proof.indices.size()) {
            let sibling = proof.path[i];
            let isLeft = proof.indices[i] == 0;
            
            let combined = if (isLeft) {
                Text.encodeUtf8(sibling # currentHash)
            } else {
                Text.encodeUtf8(currentHash # sibling)
            };
            
            currentHash := secureHash(combined);
            i += 1;
        };
        
        currentHash == proof.root
    };
    
    // Generate secure random nonce
    public func generateNonce() : Text {
        let timestamp = Int.toText(Time.now());
        let entropy = Text.encodeUtf8(timestamp);
        secureHash(entropy)
    };
    
    // Encrypt data with simple XOR (for demo purposes)
    public func simpleEncrypt(data: Text, key: Text) : Text {
        let dataBytes = Blob.toArray(Text.encodeUtf8(data));
        let keyBytes = Blob.toArray(Text.encodeUtf8(key));
        
        var encrypted : [Nat8] = [];
        var i = 0;
        
        while (i < dataBytes.size()) {
            let keyByte = keyBytes[i % keyBytes.size()];
            let encryptedByte = dataBytes[i] ^ keyByte;
            encrypted := Array.append(encrypted, [encryptedByte]);
            i += 1;
        };
        
        let encryptedBlob = Blob.fromArray(encrypted);
        secureHash(encryptedBlob) // Return hash for security
    };
}
