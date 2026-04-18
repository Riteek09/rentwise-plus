// Smart Pricing Engine — deterministic, transparent, demand + duration aware
export type PricingBreakdown = {
  base: number;            // base × days
  durationDiscountPct: number;
  durationDiscount: number;
  surgePct: number;
  surge: number;
  serviceFee: number;
  subtotal: number;        // base − discount + surge
  total: number;           // subtotal + service fee
  perDay: number;          // effective per-day rate
  hotDeal: boolean;
  reason: string;
};

const SERVICE_FEE_PCT = 0.07;

export function computePricing(opts: {
  basePerDay: number;
  days: number;
  demandScore: number; // 0-100
}): PricingBreakdown {
  const { basePerDay, days, demandScore } = opts;
  const base = basePerDay * days;

  // Duration discount tiers
  let durationDiscountPct = 0;
  if (days >= 7) durationDiscountPct = 0.15;
  else if (days >= 3) durationDiscountPct = 0.08;

  // Surge: kicks in above demand 65, capped at 18%
  let surgePct = 0;
  if (demandScore >= 80) surgePct = 0.18;
  else if (demandScore >= 65) surgePct = 0.10;
  else if (demandScore >= 50) surgePct = 0.04;

  const durationDiscount = base * durationDiscountPct;
  const surge = base * surgePct;
  const subtotal = base - durationDiscount + surge;
  const serviceFee = subtotal * SERVICE_FEE_PCT;
  const total = subtotal + serviceFee;
  const perDay = subtotal / Math.max(days, 1);
  const hotDeal = durationDiscountPct >= 0.08 && surgePct < 0.10;

  let reason = `${days}-day rental at base $${basePerDay}/day.`;
  if (durationDiscountPct > 0) reason += ` Loyalty discount −${(durationDiscountPct * 100).toFixed(0)}% for ${days >= 7 ? '7+' : '3-6'} days.`;
  if (surgePct > 0) reason += ` Demand surge +${(surgePct * 100).toFixed(0)}% (${demandScore >= 80 ? 'peak' : 'high'} local demand).`;

  return {
    base, durationDiscountPct, durationDiscount, surgePct, surge,
    serviceFee, subtotal, total, perDay, hotDeal, reason,
  };
}
