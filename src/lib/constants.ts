export const EXPENSE_CATEGORIES = [
  'Salaries',
  'Office Rent',
  'Electricity',
  'Water',
  'Supplier Payment',
  'Maintenance',
  'Marketing',
  'Taxes/Fees',
  'Other'
];

export const INCOME_CATEGORIES = [
  'Sales',
  'Service Fee',
  'Investment',
  'Refund',
  'Other'
];

export const DOCUMENT_TYPES = [
  { value: 'CR', label: 'Commercial Registration (CR)' },
  { value: 'MUNICIPAL', label: 'Municipal License' },
  { value: 'CHAMBER', label: 'Chamber of Commerce' },
  { value: 'VISA', label: 'Staff Visas' },
  { value: 'OTHER', label: 'Other' }
];

export const LUXURY_EASING = [0.16, 1, 0.3, 1] as const; // Custom cubic-bezier for "Weighted Motion"
