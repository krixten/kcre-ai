import { useMemo } from "react";

function calcMonthlyPayment(principal, annualRate, years) {
  if (!principal || principal <= 0 || !annualRate || annualRate <= 0 || !years || years <= 0) return 0;
  const r = annualRate / 12;
  const n = years * 12;
  return principal * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
}

export default function useTaxCalculations(inputs) {
  return useMemo(() => {
    const {
      estimatedMarketValue,
      outstandingLoanBalance,
      sellingCostPct,
      originalPurchasePrice,
      yearBought,
      improvementPct,
      customStateTaxRate,
      grossAnnualIncome,
      vacancyPct,
      annualExpenses,
      interestRate,
      amortizationYears,
    } = inputs;

    const currentYear = new Date().getFullYear();
    const sellingCosts = estimatedMarketValue * sellingCostPct;
    const netEquity = estimatedMarketValue - outstandingLoanBalance;
    const netProceedsToExchange = netEquity - sellingCosts;

    const yearsOwned = currentYear - yearBought;
    const depreciableValue = originalPurchasePrice * improvementPct;
    const accumulatedDepreciation = Math.min(
      depreciableValue,
      (depreciableValue / 39) * yearsOwned
    );
    const costBasis = originalPurchasePrice - accumulatedDepreciation;
    const totalRealizedGain = estimatedMarketValue - sellingCosts - costBasis;

    const depreciationRecaptureTax = accumulatedDepreciation * 0.25;
    const capitalGain = totalRealizedGain - accumulatedDepreciation;
    const ltCapGainsTax = Math.max(0, capitalGain) * 0.238;
    const stateTax = totalRealizedGain * customStateTaxRate;
    const totalTaxLiability = depreciationRecaptureTax + ltCapGainsTax + stateTax;

    const equityAvailableWithoutExchange = netProceedsToExchange - totalTaxLiability;

    const noi = grossAnnualIncome * (1 - vacancyPct) - annualExpenses;
    const monthlyDebt = calcMonthlyPayment(outstandingLoanBalance, interestRate, amortizationYears);
    const annualDebtService = monthlyDebt * 12;
    const cashFlowAfterDebt = noi - annualDebtService;
    const capRate = estimatedMarketValue > 0 ? noi / estimatedMarketValue : 0;

    return {
      sellingCosts,
      netEquity,
      netProceedsToExchange,
      yearsOwned,
      depreciableValue,
      accumulatedDepreciation,
      costBasis,
      totalRealizedGain,
      depreciationRecaptureTax,
      capitalGain,
      ltCapGainsTax,
      stateTax,
      totalTaxLiability,
      equityAvailableWithoutExchange,
      noi,
      annualDebtService,
      cashFlowAfterDebt,
      capRate,
    };
  }, [inputs]);
}

export function calcReplacementMetrics(replacement, netProceedsToExchange) {
  const pv = Number(replacement.propertyValue) || 0;
  const cr = Number(replacement.capRate) || 0;
  const noi = pv * cr;
  const equity =
    replacement.equityValue !== "" && replacement.equityValue !== null && replacement.equityValue !== undefined
      ? Number(replacement.equityValue)
      : netProceedsToExchange;
  const loanBalance = pv - equity;
  const ltv = pv > 0 ? loanBalance / pv : 0;
  const monthlyDebt = calcMonthlyPayment(
    loanBalance,
    Number(replacement.interestRate) || 0,
    Number(replacement.amortizationYears) || 30
  );
  const annualDebtService = monthlyDebt * 12;
  const cashFlowAfterDebt = noi - annualDebtService;
  const cashOnCash = equity > 0 ? cashFlowAfterDebt / equity : 0;

  return {
    propertyValue: pv,
    noi,
    equity,
    loanBalance,
    ltv,
    annualDebtService,
    cashFlowAfterDebt,
    cashOnCash,
  };
}
