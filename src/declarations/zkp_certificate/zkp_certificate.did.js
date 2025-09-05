export const idlFactory = ({ IDL }) => {
  const CertificateId = IDL.Text;
  const Result_4 = IDL.Variant({
    'ok' : IDL.Record({
      'content' : IDL.Vec(IDL.Nat8),
      'mimeType' : IDL.Text,
      'fileName' : IDL.Text,
    }),
    'err' : IDL.Text,
  });
  const ZKProofData = IDL.Text;
  const SharedProof = IDL.Record({
    'expiresAt' : IDL.Int,
    'proofType' : IDL.Text,
    'owner' : IDL.Principal,
    'createdAt' : IDL.Int,
    'recipient' : IDL.Opt(IDL.Text),
    'shareId' : IDL.Text,
    'certificateId' : CertificateId,
    'viewCount' : IDL.Nat,
    'fieldsRevealed' : IDL.Vec(IDL.Text),
    'isPasswordProtected' : IDL.Bool,
    'encryptedData' : IDL.Opt(IDL.Text),
    'zkProof' : ZKProofData,
  });
  const Result_3 = IDL.Variant({ 'ok' : SharedProof, 'err' : IDL.Text });
  const ShareCertificateRequest = IDL.Record({
    'proofType' : IDL.Text,
    'password' : IDL.Opt(IDL.Text),
    'fieldsToReveal' : IDL.Vec(IDL.Text),
    'certificateId' : CertificateId,
    'expirationHours' : IDL.Nat,
    'recipientEmail' : IDL.Opt(IDL.Text),
  });
  const DocumentHash = IDL.Text;
  const CertificateMetadata = IDL.Record({
    'issueDate' : IDL.Text,
    'additionalData' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'institutionCode' : IDL.Text,
    'studentName' : IDL.Text,
    'institutionName' : IDL.Text,
    'registrationNumber' : IDL.Text,
    'grade' : IDL.Text,
    'courseType' : IDL.Text,
    'certificateType' : IDL.Text,
  });
  const Certificate = IDL.Record({
    'id' : CertificateId,
    'documentHash' : DocumentHash,
    'owner' : IDL.Principal,
    'metadata' : CertificateMetadata,
    'createdAt' : IDL.Int,
    'mimeType' : IDL.Text,
    'fileName' : IDL.Text,
    'fileSize' : IDL.Nat,
    'isActive' : IDL.Bool,
    'zkProofData' : IDL.Opt(ZKProofData),
    'updatedAt' : IDL.Int,
    'documentContent' : IDL.Opt(IDL.Vec(IDL.Nat8)),
  });
  const Result_1 = IDL.Variant({ 'ok' : Certificate, 'err' : IDL.Text });
  const ShareAnalytics = IDL.Record({
    'expiresAt' : IDL.Int,
    'createdAt' : IDL.Int,
    'viewCount' : IDL.Nat,
  });
  const Result_2 = IDL.Variant({ 'ok' : ShareAnalytics, 'err' : IDL.Text });
  const SystemStats = IDL.Record({
    'totalSharedProofs' : IDL.Nat,
    'activeCertificates' : IDL.Nat,
    'totalCertificates' : IDL.Nat,
  });
  const CreateCertificateRequest = IDL.Record({
    'documentHash' : DocumentHash,
    'metadata' : CertificateMetadata,
    'mimeType' : IDL.Text,
    'fileName' : IDL.Text,
    'fileSize' : IDL.Nat,
    'documentContent' : IDL.Opt(IDL.Vec(IDL.Nat8)),
  });
  const Result = IDL.Variant({
    'ok' : IDL.Record({
      'revealedData' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
      'proof' : SharedProof,
    }),
    'err' : IDL.Text,
  });
  return IDL.Service({
    'cleanupExpiredShares' : IDL.Func([], [IDL.Nat], []),
    'downloadDocument' : IDL.Func([CertificateId], [Result_4], []),
    'generateBatchZKProof' : IDL.Func(
        [IDL.Vec(CertificateId), IDL.Text, IDL.Vec(IDL.Text), IDL.Nat],
        [Result_3],
        [],
      ),
    'generateZKProof' : IDL.Func([ShareCertificateRequest], [Result_3], []),
    'getCertificate' : IDL.Func([CertificateId], [Result_1], ['query']),
    'getShareAnalytics' : IDL.Func([IDL.Text], [Result_2], []),
    'getSystemStats' : IDL.Func([], [SystemStats], ['query']),
    'getUserCertificates' : IDL.Func([], [IDL.Vec(Certificate)], []),
    'storeCertificate' : IDL.Func([CreateCertificateRequest], [Result_1], []),
    'updateCertificate' : IDL.Func(
        [CertificateId, CertificateMetadata],
        [Result_1],
        [],
      ),
    'verifyCertificateExists' : IDL.Func(
        [CertificateId, DocumentHash],
        [IDL.Bool],
        ['query'],
      ),
    'verifySharedProof' : IDL.Func([IDL.Text, IDL.Opt(IDL.Text)], [Result], []),
  });
};
export const init = ({ IDL }) => { return []; };
