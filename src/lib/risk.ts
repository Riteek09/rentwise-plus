// Deposit Protection + Risk Shield — RentWise+'s differentiator
export type RiskFactor = { label: string; severity: 'positive' | 'neutral' | 'warning' };
export type RiskAssessment = {
  level: 'low' | 'medium' | 'high';
  score: number; // 0-100, higher = riskier
  factors: RiskFactor[];
  recommendedDepositPct: number;
  depositAmount: number;
  reasoning: string;
};

export function assessRisk(opts: {
  itemValue: number;
  basePerDay: number;
  days: number;
  category: string;
  baseDepositPct: number;       // owner-set
  demandScore: number;
  renterTrustScore: number;     // 0-100
  renterCompletedBookings: number;
  renterVerified: { email: boolean; phone: boolean; id: boolean };
  recentBookingAttempts?: number; // suspicious if >3 in short time
}): RiskAssessment {
  const factors: RiskFactor[] = [];
  let score = 30;

  // Renter trust
  if (opts.renterTrustScore >= 80) {
    factors.push({ label: `High renter trust score (${opts.renterTrustScore})`, severity: 'positive' });
    score -= 15;
  } else if (opts.renterTrustScore >= 60) {
    factors.push({ label: `Established renter (trust ${opts.renterTrustScore})`, severity: 'neutral' });
  } else {
    factors.push({ label: `Limited renter history (trust ${opts.renterTrustScore})`, severity: 'warning' });
    score += 18;
  }

  // Verification
  const verifCount = [opts.renterVerified.email, opts.renterVerified.phone, opts.renterVerified.id].filter(Boolean).length;
  if (verifCount === 3) {
    factors.push({ label: 'Fully verified (email + phone + ID)', severity: 'positive' });
    score -= 12;
  } else if (verifCount >= 1) {
    factors.push({ label: `${verifCount} of 3 verifications complete`, severity: 'neutral' });
  } else {
    factors.push({ label: 'No verifications on file', severity: 'warning' });
    score += 20;
  }

  // Booking history
  if (opts.renterCompletedBookings >= 10) {
    factors.push({ label: `${opts.renterCompletedBookings} successful past rentals`, severity: 'positive' });
    score -= 8;
  } else if (opts.renterCompletedBookings === 0) {
    factors.push({ label: 'First rental on RentWise+', severity: 'warning' });
    score += 10;
  }

  // Item value
  if (opts.itemValue >= 1500) {
    factors.push({ label: `High-value item ($${opts.itemValue.toLocaleString()} replacement)`, severity: 'warning' });
    score += 12;
  } else if (opts.itemValue >= 500) {
    factors.push({ label: `Mid-value item ($${opts.itemValue.toLocaleString()})`, severity: 'neutral' });
    score += 4;
  }

  // Category risk
  const highRisk = ['drones', 'cameras'];
  if (highRisk.includes(opts.category)) {
    factors.push({ label: `${opts.category} category — elevated loss risk`, severity: 'warning' });
    score += 6;
  }

  // Demand
  if (opts.demandScore >= 80) {
    factors.push({ label: 'Peak demand period', severity: 'neutral' });
    score += 3;
  }

  // Fraud heuristic
  if ((opts.recentBookingAttempts ?? 0) > 3) {
    factors.push({ label: `Suspicious activity: ${opts.recentBookingAttempts} rapid attempts`, severity: 'warning' });
    score += 25;
  }

  score = Math.max(5, Math.min(95, score));

  let level: RiskAssessment['level'] = 'low';
  let depositMultiplier = 1.0;
  if (score >= 65) { level = 'high'; depositMultiplier = 1.6; }
  else if (score >= 40) { level = 'medium'; depositMultiplier = 1.2; }

  const recommendedDepositPct = Math.min(60, Math.round(opts.baseDepositPct * depositMultiplier));
  const depositAmount = Math.round(opts.itemValue * (recommendedDepositPct / 100));

  const reasoning = level === 'high'
    ? `Elevated risk: deposit raised to ${recommendedDepositPct}% of item value to protect the owner. Refunded in full when item returns in original condition.`
    : level === 'medium'
    ? `Moderate risk profile. Standard-plus deposit of ${recommendedDepositPct}% recommended. Held in escrow, refunded automatically.`
    : `Low risk profile — verified renter with strong history. Minimum deposit of ${recommendedDepositPct}% applies.`;

  return { level, score, factors, recommendedDepositPct, depositAmount, reasoning };
}
