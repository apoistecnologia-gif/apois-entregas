import { expect, test } from "bun:test";
import { cents, stageMovement } from "./staging";

const fixture = {
  estabelecimento: "QA-MERCHANT",
  codigo_venda: "QA-SALE",
  codigo_transacao: "QA-TRANSACTION",
  tipo_evento: "1",
  tipo_transacao: "1",
  valor_parcela: "40.00",
  taxa_intermediacao: "0.01",
};

test("exact cent conversion", () => {
  expect(cents("0.29")).toBe(29);
  expect(cents(40)).toBe(4000);
  expect(cents("-10.01")).toBe(-1001);
});
test("reject malformed and unsafe amounts", () => {
  for (const value of [null, true, "1.001", "1e3", Infinity, "9007199254740992"]) {
    expect(() => cents(value)).toThrow();
  }
});
test("stage without ledger posting", () => {
  const result = stageMovement(fixture, "QA-MERCHANT");
  expect(result.amounts.valor_parcela).toBe(4000);
  expect(result.amounts.taxa_intermediacao).toBe(1);
  expect(result.disposition).toBe("REVIEW_ONLY");
});
test("reject cross-account records", () => {
  expect(() => stageMovement(fixture, "QA-COURIER")).toThrow("ACCOUNT_MISMATCH");
});
test("reject missing identifiers", () => {
  expect(() => stageMovement({...fixture, codigo_venda: ""}, "QA-MERCHANT")).toThrow();
});
