type Allocation = { account: string; grossCents: number };
export function compareSplit(expected: readonly Allocation[], observed: readonly Allocation[]) {
  const index = (rows: readonly Allocation[]) => {
    const map = new Map<string, number>();
    for (const row of rows) {
      if (!row.account.trim() || !Number.isSafeInteger(row.grossCents) || row.grossCents < 0 || map.has(row.account)) {
        throw new Error("INVALID_ALLOCATION");
      }
      map.set(row.account, row.grossCents);
    }
    return map;
  };
  const a = index(expected), b = index(observed);
  const differences = [...new Set([...a.keys(), ...b.keys()])].sort().flatMap(account => {
    const expectedCents = a.get(account) ?? null;
    const observedCents = b.get(account) ?? null;
    return expectedCents === observedCents ? [] : [{account, expectedCents, observedCents}];
  });
  return { grossMatches: differences.length === 0 && a.size > 0, differences, disposition: "REVIEW_ONLY" as const };
}
