export const idlFactory = ({ IDL }) => {
  const CertificateId = IDL.Text;
  const CertificateError = IDL.Variant({
    'NotFound' : IDL.Null,
    'InvalidHash' : IDL.Null,
    'Unauthorized' : IDL.Null,
    'AlreadyExists' : IDL.Null,
  });
  const Result_1 = IDL.Variant({ 'ok' : IDL.Null, 'err' : CertificateError });
  const Result = IDL.Variant({ 'ok' : IDL.Bool, 'err' : CertificateError });
  return IDL.Service({
    'certificateExists' : IDL.Func([CertificateId], [IDL.Bool], ['query']),
    'getCertificateInfo' : IDL.Func(
        [CertificateId],
        [
          IDL.Opt(
            IDL.Record({
              'issuingInstitution' : IDL.Principal,
              'exists' : IDL.Bool,
              'issueTimestamp' : IDL.Int,
            })
          ),
        ],
        ['query'],
      ),
    'getCertificatesByInstitution' : IDL.Func(
        [IDL.Principal],
        [IDL.Vec(CertificateId)],
        ['query'],
      ),
    'getOfficialHash' : IDL.Func(
        [CertificateId],
        [IDL.Opt(IDL.Text)],
        ['query'],
      ),
    'getTotalCertificates' : IDL.Func([], [IDL.Nat], ['query']),
    'storeCertificate' : IDL.Func([CertificateId, IDL.Text], [Result_1], []),
    'verifyCertificate' : IDL.Func(
        [CertificateId, IDL.Text],
        [Result],
        ['query'],
      ),
    'verifyMultipleCertificates' : IDL.Func(
        [IDL.Vec(IDL.Tuple(CertificateId, IDL.Text))],
        [IDL.Vec(IDL.Tuple(CertificateId, IDL.Bool))],
        ['query'],
      ),
  });
};
export const init = ({ IDL }) => { return []; };
