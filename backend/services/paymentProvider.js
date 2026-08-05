// ============================================================================
// MODULE THANH TOAN — HIEN TAI LA MOCK.
//
// Day la noi DUY NHAT can sua khi tich hop cong thanh toan that (VNPay, MoMo,
// ZaloPay...). routes/payments.js va toan bo frontend goi qua ham
// processPayment() ben duoi nen khong can dong cham gi them.
//
// Khi tich hop that:
//   - Voi cong redirect (VNPay): ham nay se tao URL thanh toan va tra ve cho
//     frontend redirect toi, ket qua that su den tu webhook/return URL rieng.
//   - Voi cong co API truc tiep (MoMo API): goi API tai day va tra ve ket qua
//     that thay vi gia lap nhu hien tai.
// ============================================================================

export function processPayment({ order, method }) {
  const isCod = method === 'cod';

  // Gia lap: chuyen khoan / vi dien tu luon "thanh cong" ngay lap tuc,
  // COD thi chuyen sang trang thai "cho thu tien khi giao/nhan".
  return {
    status: isCod ? 'cod_pending' : 'paid',
    transactionCode: 'MOCK-' + Date.now().toString(36).toUpperCase(),
    provider: 'mock',
  };
}

export default { processPayment };
