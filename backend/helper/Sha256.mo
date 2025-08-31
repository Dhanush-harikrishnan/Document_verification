import Blob "mo:base/Blob";
import Nat8 "mo:base/Nat8";
import Array "mo:base/Array";
import Debug "mo:base/Debug";

module Sha256 {
  public let isSameDocument = func(data1: [Nat8], data2: [Nat8]) : Bool {
    // Debug information
    Debug.print("Comparing documents:");
    Debug.print("Document 1 size: " # debug_show(data1.size()));
    Debug.print("Document 2 size: " # debug_show(data2.size()));
    
    // First check if sizes are different
    if (data1.size() != data2.size()) {
      Debug.print("Different sizes - documents are different");
      return false;
    };
    
    // Then check if the data is exactly the same byte by byte
    let isEqual = Array.equal<Nat8>(data1, data2, Nat8.equal);
    Debug.print("Byte-by-byte comparison result: " # debug_show(isEqual));
    
    return isEqual;
  };
}
