import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export interface Certificate {
  'id' : CertificateId,
  'documentHash' : DocumentHash,
  'owner' : Principal,
  'metadata' : CertificateMetadata,
  'createdAt' : bigint,
  'mimeType' : string,
  'fileName' : string,
  'fileSize' : bigint,
  'isActive' : boolean,
  'zkProofData' : [] | [ZKProofData],
  'updatedAt' : bigint,
  'documentContent' : [] | [Uint8Array | number[]],
}
export type CertificateId = string;
export interface CertificateMetadata {
  'issueDate' : string,
  'additionalData' : Array<[string, string]>,
  'institutionCode' : string,
  'studentName' : string,
  'institutionName' : string,
  'registrationNumber' : string,
  'grade' : string,
  'courseType' : string,
  'certificateType' : string,
}
export interface CreateCertificateRequest {
  'documentHash' : DocumentHash,
  'metadata' : CertificateMetadata,
  'mimeType' : string,
  'fileName' : string,
  'fileSize' : bigint,
  'documentContent' : [] | [Uint8Array | number[]],
}
export type DocumentHash = string;
export type Result = {
    'ok' : { 'revealedData' : Array<[string, string]>, 'proof' : SharedProof }
  } |
  { 'err' : string };
export type Result_1 = { 'ok' : Certificate } |
  { 'err' : string };
export type Result_2 = { 'ok' : ShareAnalytics } |
  { 'err' : string };
export type Result_3 = { 'ok' : SharedProof } |
  { 'err' : string };
export type Result_4 = {
    'ok' : {
      'content' : Uint8Array | number[],
      'mimeType' : string,
      'fileName' : string,
    }
  } |
  { 'err' : string };
export interface ShareAnalytics {
  'expiresAt' : bigint,
  'createdAt' : bigint,
  'viewCount' : bigint,
}
export interface ShareCertificateRequest {
  'proofType' : string,
  'password' : [] | [string],
  'fieldsToReveal' : Array<string>,
  'certificateId' : CertificateId,
  'expirationHours' : bigint,
  'recipientEmail' : [] | [string],
}
export interface SharedProof {
  'expiresAt' : bigint,
  'proofType' : string,
  'owner' : Principal,
  'createdAt' : bigint,
  'recipient' : [] | [string],
  'shareId' : string,
  'certificateId' : CertificateId,
  'viewCount' : bigint,
  'fieldsRevealed' : Array<string>,
  'isPasswordProtected' : boolean,
  'encryptedData' : [] | [string],
  'zkProof' : ZKProofData,
}
export interface SystemStats {
  'totalSharedProofs' : bigint,
  'activeCertificates' : bigint,
  'totalCertificates' : bigint,
}
export type ZKProofData = string;
export interface _SERVICE {
  'cleanupExpiredShares' : ActorMethod<[], bigint>,
  'downloadDocument' : ActorMethod<[CertificateId], Result_4>,
  'generateBatchZKProof' : ActorMethod<
    [Array<CertificateId>, string, Array<string>, bigint],
    Result_3
  >,
  'generateZKProof' : ActorMethod<[ShareCertificateRequest], Result_3>,
  'getCertificate' : ActorMethod<[CertificateId], Result_1>,
  'getShareAnalytics' : ActorMethod<[string], Result_2>,
  'getSystemStats' : ActorMethod<[], SystemStats>,
  'getUserCertificates' : ActorMethod<[], Array<Certificate>>,
  'storeCertificate' : ActorMethod<[CreateCertificateRequest], Result_1>,
  'updateCertificate' : ActorMethod<
    [CertificateId, CertificateMetadata],
    Result_1
  >,
  'verifyCertificateExists' : ActorMethod<
    [CertificateId, DocumentHash],
    boolean
  >,
  'verifySharedProof' : ActorMethod<[string, [] | [string]], Result>,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
