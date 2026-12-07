/**
 * Financial & Indian currency formatting helpers for LorrySetu.
 */

export function formatINR(amount) {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) {
    return '₹0';
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount)));
}

export function formatLakhs(lakhs) {
  const num = Number(lakhs);
  if (Number.isNaN(num)) return '₹0 L';
  return `₹${num.toFixed(2).replace(/\.00$/, '')} L`;
}

export function formatIndianNumber(num) {
  return new Intl.NumberFormat('en-IN').format(Math.round(Number(num) || 0));
}

/**
 * Computes monthly commercial vehicle EMI using standard reducing-balance formula.
 * @param {number} priceLakhs - Vehicle price in Lakhs INR (e.g. 28.5)
 * @param {number} downPaymentLakhs - Down payment in Lakhs INR
 * @param {number} tenureMonths - Loan tenure in months (e.g. 48)
 * @param {number} annualRatePercent - Annual interest rate in % (e.g. 11.5)
 */
export function calculateEMI(priceLakhs, downPaymentLakhs, tenureMonths, annualRatePercent) {
  const totalPriceINR = Math.max(0, Number(priceLakhs)) * 100000;
  const downPaymentINR = Math.min(totalPriceINR, Math.max(0, Number(downPaymentLakhs)) * 100000);
  const principal = Math.max(0, totalPriceINR - downPaymentINR);

  if (principal <= 0 || tenureMonths <= 0) {
    return {
      principal: 0,
      downPaymentINR,
      monthlyEMI: 0,
      totalPayable: 0,
      totalInterest: 0,
    };
  }

  const monthlyRate = Number(annualRatePercent) / 12 / 100;
  if (monthlyRate === 0) {
    const monthlyEMI = principal / tenureMonths;
    return {
      principal,
      downPaymentINR,
      monthlyEMI,
      totalPayable: principal,
      totalInterest: 0,
    };
  }

  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  const monthlyEMI = (principal * monthlyRate * factor) / (factor - 1);
  const totalPayable = monthlyEMI * tenureMonths;
  const totalInterest = Math.max(0, totalPayable - principal);

  return {
    principal,
    downPaymentINR,
    monthlyEMI,
    totalPayable,
    totalInterest,
  };
}

/**
 * Mediator commission rule: 2% of final agreed price + ₹2,000 fixed inspection fee.
 */
export const INSPECTION_FEE_INR = 2000;
export const COMMISSION_RATE = 0.02;

export function calculateMediatorCommission(agreedPriceLakhs) {
  const dealValueINR = Math.max(0, Number(agreedPriceLakhs)) * 100000;
  const commissionINR = Math.round(dealValueINR * COMMISSION_RATE);
  const totalEarningsINR = commissionINR + INSPECTION_FEE_INR;

  return {
    dealValueINR,
    commissionINR,
    inspectionFeeINR: INSPECTION_FEE_INR,
    totalEarningsINR,
  };
}
