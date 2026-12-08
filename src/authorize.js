function createLedger() {
  const transactions = new Map();

  function authorize({ amount, currency, merchant }) {
    if (!amount || amount <= 0) {
      return { ok: false, error: "invalid_amount" };
    }
    const id = `txn_${transactions.size + 1}`;
    const record = {
      id,
      status: "authorized",
      amount,
      currency: currency || "USD",
      merchant: merchant || "unknown",
    };
    transactions.set(id, record);
    return { ok: true, transaction: record };
  }

  function getTransaction(id) {
    return transactions.get(id) || null;
  }

  return { authorize, getTransaction };
}

module.exports = { createLedger };
