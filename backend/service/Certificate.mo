import Sha256 "../helper/Sha256";
import Blob "mo:base/Blob";
import Text "mo:base/Text";
import HashMap "mo:base/HashMap";
import Hash "mo:base/Hash";
import Error "mo:base/Error";
import Array "mo:base/Array";
import Nat8 "mo:base/Nat8";

actor Certificate {
    private stable var certificateEntries : [(Text, [Nat8])] = [];
    private let certificates = HashMap.HashMap<Text, [Nat8]>(10, Text.equal, Text.hash);

    // Store a certificate hash
    public shared(msg) func storeCertificate(id: Text, documentHash: [Nat8]) : async Bool {
        certificates.put(id, documentHash);
        true
    };

    // Verify a certificate by comparing hashes
    public query func verifyCertificate(id: Text, documentToVerify: [Nat8]) : async Bool {
        switch (certificates.get(id)) {
            case null { false };
            case (?storedHash) {
                Sha256.isSameDocument(storedHash, documentToVerify)
            };
        }
    };

    // Get all certificate IDs
    public query func getAllCertificateIds() : async [Text] {
        let ids = certificates.keys();
        Array.tabulate<Text>(certificates.size(), func(i) {
            let key = ids.next();
            switch key {
                case null { "" };
                case (?k) { k };
            }
        })
    };

    system func preupgrade() {
        certificateEntries := Iter.toArray(certificates.entries());
    };

    system func postupgrade() {
        for ((id, hash) in certificateEntries.vals()) {
            certificates.put(id, hash);
        };
        certificateEntries := [];
    };
}