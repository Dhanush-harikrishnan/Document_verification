import type { Principal } from '@dfinity/principal';
import type { ActorMethod } from '@dfinity/agent';
import type { IDL } from '@dfinity/candid';

export type CertificateError = { 'NotFound' : null } |
  { 'InvalidHash' : null } |
  { 'Unauthorized' : null } |
  { 'AlreadyExists' : null };
export type CertificateId = string;
export type Result = { 'ok' : boolean } |
  { 'err' : CertificateError };
export type Result_1 = { 'ok' : null } |
  { 'err' : CertificateError };
export interface _SERVICE {
  'certificateExists' : ActorMethod<[CertificateId], boolean>,
  'getCertificateInfo' : ActorMethod<
    [CertificateId],
    [] | [
      {
        'issuingInstitution' : Principal,
        'exists' : boolean,
        'issueTimestamp' : bigint,
      }
    ]
  >,
  'getCertificatesByInstitution' : ActorMethod<
    [Principal],
    Array<CertificateId>
  >,
  'getOfficialHash' : ActorMethod<[CertificateId], [] | [string]>,
  'getTotalCertificates' : ActorMethod<[], bigint>,
  'storeCertificate' : ActorMethod<[CertificateId, string], Result_1>,
  'verifyCertificate' : ActorMethod<[CertificateId, string], Result>,
  'verifyMultipleCertificates' : ActorMethod<
    [Array<[CertificateId, string]>],
    Array<[CertificateId, boolean]>
  >,
}
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
