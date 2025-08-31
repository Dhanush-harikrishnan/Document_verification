export const idlFactory = ({ IDL }) => {
  return IDL.Service({
    'storeCertificateHash': IDL.Func([IDL.Text, IDL.Vec(IDL.Nat8)], [IDL.Bool], []),
    'verifyCertificateHash': IDL.Func([IDL.Text, IDL.Vec(IDL.Nat8)], [IDL.Bool], ['query']),
  });
};