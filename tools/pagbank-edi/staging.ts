// Offline staging only. No ledger posting or network access.
export function cents(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number") throw new Error("INVALID_AMOUNT");
  const s = String(value);
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) throw new Error("INVALID_AMOUNT");
  const [whole, fraction = ""] = s.replace(/^-/, "").split(".");
  const n = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(n)) throw new Error("UNSAFE_AMOUNT");
  return s.startsWith("-") ? -n : n;
}

export type StagedMovement = {
  account: string;
  sale: string;
  transaction: string;
  event: string;
  transactionType: string;
  amounts: Record<string, number>;
  disposition: "REVIEW_ONLY";
};

export function stageMovement(input: unknown, expectedAccount: string): StagedMovement {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("INVALID_RECORD");
  const row = input as Record<string, unknown>;
  const required = (key: string): string => {
    const v = row[key];
    if (typeof v !== "string" || !v.trim() || v.length > 128) throw new Error("INVALID_" + key);
    return v;
  };
  const account = required("estabelecimento");
  if (!expectedAccount || account !== expectedAccount) throw new Error("ACCOUNT_MISMATCH");
  const amounts: Record<string, number> = {};
  for (const key of ["valor_total_transacao", "valor_original_transacao", "valor_parcela", "valor_liquido_transacao", "taxa_intermediacao", "tarifa_intermediacao"]) {
    if (Object.prototype.hasOwnProperty.call(row, key)) amounts[key] = cents(row[key]);
  }
  return {
    account,
    sale: required("codigo_venda"),
    transaction: required("codigo_transacao"),
    event: required("tipo_evento"),
    transactionType: required("tipo_transacao"),
    amounts,
    disposition: "REVIEW_ONLY",
  };
}
