export interface LoanInputs {
  price: number;
  downPayment: number;
  annualRate: number;
  years: number;
  monthlyExtra: number;
}

export interface LoanResult {
  principal: number;
  monthlyPrincipalInterest: number;
  monthlyPayment: number;
  totalPaid: number;
  totalInterest: number;
  payments: number;
}

export function calculateLoan(input: LoanInputs): LoanResult {
  const { price, downPayment, annualRate, years, monthlyExtra } = input;
  if (![price, downPayment, annualRate, years, monthlyExtra].every(Number.isFinite)) throw new Error('Enter valid numbers in all fields.');
  if (price <= 0 || downPayment < 0 || downPayment >= price) throw new Error('Property or loan amount must be greater than the down payment.');
  if (annualRate < 0 || annualRate > 100) throw new Error('Annual interest rate must be between 0% and 100%.');
  if (years <= 0 || years > 50) throw new Error('Choose a term from 1 to 50 years.');
  if (monthlyExtra < 0) throw new Error('Extra monthly payment cannot be negative.');
  const principal = price - downPayment;
  const count = Math.round(years * 12);
  const monthlyRate = annualRate / 1200;
  const monthlyPrincipalInterest = monthlyRate === 0 ? principal / count : principal * monthlyRate / (1 - (1 + monthlyRate) ** -count);
  const monthlyPayment = monthlyPrincipalInterest + monthlyExtra;
  let balance = principal;
  let totalPaid = 0;
  let payments = 0;
  while (balance > 0.005 && payments < count + 1) {
    const interest = balance * monthlyRate;
    const payment = Math.min(balance + interest, monthlyPayment);
    balance = Math.max(0, balance + interest - payment);
    totalPaid += payment;
    payments += 1;
    if (monthlyPayment <= interest && balance > 0) throw new Error('Payment does not cover interest. Reduce the rate or add a monthly payment.');
  }
  return { principal, monthlyPrincipalInterest, monthlyPayment, totalPaid, totalInterest: totalPaid - principal, payments };
}
