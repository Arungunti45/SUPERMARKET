/**
 * Calculates daily, monthly, or yearly interest on the remaining Udhaar balance.
 */
export const calculateUdhaarInterest = ({
  totalMoney = 0,
  moneyGiven = 0,
  interestRate = 0,
  interestType = "monthly",
  createdAt,
}) => {
  const total = Number(totalMoney) || 0;
  const paid = Number(moneyGiven) || 0;
  const remaining = Math.max(total - paid, 0);
  const rate = Number(interestRate) || 0;

  if (remaining <= 0 || rate <= 0) {
    return {
      remaining,
      daysElapsed: 0,
      interestAmount: 0,
      totalWithInterest: remaining,
    };
  }

  const startMs = createdAt ? new Date(createdAt).getTime() : Date.now();
  const daysElapsed = Math.max(
    Math.floor((Date.now() - startMs) / (1000 * 60 * 60 * 24)),
    0
  );

  let periods = 0;
  if (interestType === "daily") {
    periods = daysElapsed;
  } else if (interestType === "yearly") {
    periods = daysElapsed / 365;
  } else {
    periods = daysElapsed / 30; // monthly
  }

  const interestAmount = Math.round(remaining * (rate / 100) * periods);
  return {
    remaining,
    daysElapsed,
    interestAmount,
    totalWithInterest: remaining + interestAmount,
  };
};
