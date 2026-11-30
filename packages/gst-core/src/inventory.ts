/** Weighted average cost. Quantities are decimals. Costs are integer paise. */

export function applyPurchase(qty: number, avgCostPaise: number, addQty: number, landedUnitPaise: number): {
  qty: number;
  avgCostPaise: number;
} {
  const nextQty = qty + addQty;
  if (nextQty <= 0) return { qty: nextQty, avgCostPaise };
  const avg = Math.round((qty * avgCostPaise + addQty * landedUnitPaise) / nextQty);
  return { qty: nextQty, avgCostPaise: avg };
}

export function applySale(qty: number, avgCostPaise: number, soldQty: number): { qty: number; cogsPaise: number } {
  return { qty: qty - soldQty, cogsPaise: Math.round(soldQty * avgCostPaise) };
}
