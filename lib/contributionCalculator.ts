export function calculateContribution(
  monthlyFee: number,
  daysStayed: number,
  threshold = 15
) {
  if (daysStayed <= 0) {
    return 0;
  }

  if (daysStayed < threshold) {
    return monthlyFee / 2;
  }

  return monthlyFee;
}