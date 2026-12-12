const AMOUNT_FORMAT = new Intl.NumberFormat('fr-FR');

// "45 000 – 55 000 €"; a fixed salary (internships) shows one amount.
export function formatSalary(min: number, max: number): string {
  const amounts = min === max ? [min] : [min, max];
  return `${amounts.map((amount) => AMOUNT_FORMAT.format(amount)).join(' – ')} €`;
}
