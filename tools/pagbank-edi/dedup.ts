// Exact replay detection only; not a financial movement identity.
import type { StagedMovement } from "./staging";

export function deduplicate(rows: readonly StagedMovement[]) {
  const seen = new Set<string>();
  const unique: StagedMovement[] = [];
  let exactReplays = 0;
  for (const row of rows) {
    const key = JSON.stringify([
      row.account, row.sale, row.transaction, row.event, row.transactionType,
      Object.entries(row.amounts).sort(([a], [b]) => a.localeCompare(b)),
    ]);
    if (seen.has(key)) {
      exactReplays++;
    } else {
      seen.add(key);
      unique.push(row);
    }
  }
  // Identical normalized rows may represent distinct installments.
  // Preserve original input and never use this preview to post balances.
  return { unique, exactReplays, disposition: "REVIEW_ONLY" as const };
}
