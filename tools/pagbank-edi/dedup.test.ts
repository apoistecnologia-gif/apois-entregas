import { expect, test } from "bun:test";
import { deduplicate } from "./dedup";
import type { StagedMovement } from "./staging";

const row: StagedMovement = {
  account: "QA-MERCHANT",
  sale: "QA-SALE",
  transaction: "QA-TRANSACTION",
  event: "QA-EVENT",
  transactionType: "QA-TYPE",
  amounts: { gross: 4000, fee: 100 },
  disposition: "REVIEW_ONLY",
};

test("detect normalized replay", () => {
  const result = deduplicate([row, {...row, amounts: {fee: 100, gross: 4000}}]);
  expect(result.exactReplays).toBe(1);
  expect(result.unique).toHaveLength(1);
  expect(result.disposition).toBe("REVIEW_ONLY");
});
test("preserve different receivers", () => {
  expect(deduplicate([row, {...row, account: "QA-COURIER"}]).unique).toHaveLength(2);
});
test("preserve different events and amounts", () => {
  expect(deduplicate([row, {...row, event: "QA-REFUND"}, {...row, amounts: {gross: 3000}}]).unique).toHaveLength(3);
});
test("preserve different transactions", () => {
  expect(deduplicate([row, {...row, transaction: "QA-OTHER"}]).unique).toHaveLength(2);
});
