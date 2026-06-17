import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, parseISO } from "date-fns"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formats currency to Omani Rial (OMR) with 3 decimal places
 */
export function formatOMR(amount: number): string {
  return new Intl.NumberFormat('en-OM', {
    style: 'currency',
    currency: 'OMR',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(amount);
}

/**
 * Formats date to Omani standard DD-MM-YYYY
 */
export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    // Check if it's already in DD-MM-YYYY format
    if (/^\d{2}-\d{2}-\d{4}$/.test(dateStr)) return dateStr;
    
    const date = parseISO(dateStr);
    return format(date, 'dd-MM-yyyy');
  } catch (e) {
    return dateStr;
  }
}
