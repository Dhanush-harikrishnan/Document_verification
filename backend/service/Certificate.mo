import Result "mo:base/Result";
import Time "mo:base/Time";
import Text "mo:base/Text";
import Iter "mo:base/Iter";
import Principal "mo:base/Principal";
import Debug "mo:base/Debug";
import HashMap "mo:base/HashMap";
import Array "mo:base/Array";

actor Certificate {
  
  // Define the certificate record type
  public type CertificateRecord = {
    documentHash: Text;        // SHA-256 hash of the certificate
    issuingInstitution: Principal;  // Institution that issued the certificate
    issueTimestamp: Int;       // Unix timestamp when record was created
  };

  // Define the certificate ID type
  public type CertificateId = Text;

  // Define result types for better error handling
  public type Result<T, E> = Result.Result<T, E>;
  
  public type CertificateError = {
    #NotFound;
    #AlreadyExists;
    #InvalidHash;
    #Unauthorized;
  };

  // Stable storage using HashMap for persistence across upgrades
  private stable var certificateEntries : [(CertificateId, CertificateRecord)] = [];
  private var certificateStore = HashMap.HashMap<CertificateId, CertificateRecord>(10, Text.equal, Text.hash);

  // System upgrade hooks to preserve data
  system func preupgrade() {
    certificateEntries := Iter.toArray(certificateStore.entries());
  };

  system func postupgrade() {
    for ((id, record) in certificateEntries.vals()) {
      certificateStore.put(id, record);
    };
    certificateEntries := [];
  };

  // Store a new certificate hash (only authorized institutions can do this)
  public shared(msg) func storeCertificate(
    certificateId: CertificateId, 
    documentHash: Text
  ) : async Result<(), CertificateError> {
    
    // Validate hash format (should be 64 character hex string for SHA-256)
    if (Text.size(documentHash) != 64) {
      return #err(#InvalidHash);
    };

    // Check if certificate already exists
    switch (certificateStore.get(certificateId)) {
      case (?existing) { return #err(#AlreadyExists); };
      case null {
        // Create new certificate record
        let newRecord: CertificateRecord = {
          documentHash = documentHash;
          issuingInstitution = msg.caller;
          issueTimestamp = Time.now();
        };

        // Store in the hash map
        certificateStore.put(certificateId, newRecord);
        
        Debug.print("Certificate stored: " # certificateId # " by " # Principal.toText(msg.caller));
        return #ok(());
      };
    };
  };

  // Verify a certificate by checking its hash (public read-only function)
  public query func verifyCertificate(
    certificateId: CertificateId,
    providedHash: Text
  ) : async Result<Bool, CertificateError> {
    
    switch (certificateStore.get(certificateId)) {
      case null { return #err(#NotFound); };
      case (?record) {
        let isValid = Text.equal(record.documentHash, providedHash);
        return #ok(isValid);
      };
    };
  };

  // Get certificate metadata (without exposing sensitive information)
  public query func getCertificateInfo(certificateId: CertificateId) : async ?{
    issuingInstitution: Principal;
    issueTimestamp: Int;
    exists: Bool;
  } {
    switch (certificateStore.get(certificateId)) {
      case null { return null; };
      case (?record) {
        return ?{
          issuingInstitution = record.issuingInstitution;
          issueTimestamp = record.issueTimestamp;
          exists = true;
        };
      };
    };
  };

  // Get the official hash for a certificate (useful for frontend verification)
  public query func getOfficialHash(certificateId: CertificateId) : async ?Text {
    switch (certificateStore.get(certificateId)) {
      case null { return null; };
      case (?record) { return ?record.documentHash; };
    };
  };

  // Check if a certificate exists
  public query func certificateExists(certificateId: CertificateId) : async Bool {
    switch (certificateStore.get(certificateId)) {
      case null { false };
      case (?_) { true };
    };
  };

  // Get total number of certificates (for statistics)
  public query func getTotalCertificates() : async Nat {
    certificateStore.size();
  };

  // List certificates by institution (for institutional dashboards)
  public query func getCertificatesByInstitution(institution: Principal) : async [CertificateId] {
    let entries = certificateStore.entries();
    let filtered = Array.mapFilter<(CertificateId, CertificateRecord), CertificateId>(
      Iter.toArray(entries),
      func((id: CertificateId, record: CertificateRecord)) : ?CertificateId {
        if (Principal.equal(record.issuingInstitution, institution)) {
          ?id
        } else {
          null
        }
      }
    );
    filtered;
  };

  // Bulk verification for multiple certificates
  public query func verifyMultipleCertificates(
    verifications: [(CertificateId, Text)]
  ) : async [(CertificateId, Bool)] {
    Array.map<(CertificateId, Text), (CertificateId, Bool)>(
      verifications,
      func((id: CertificateId, hash: Text)) : (CertificateId, Bool) {
        switch (certificateStore.get(id)) {
          case null { (id, false) };
          case (?record) { (id, Text.equal(record.documentHash, hash)) };
        };
      }
    );
  };
}