/**
 * Format currency in Indian Rupees (INR)
 * @param {number} amount - The amount to format
 * @param {boolean} showDecimals - Whether to show decimal places (default: false)
 * @returns {string} Formatted currency string
 */
export function formatINR(amount, showDecimals = false) {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return '₹0';
  }

  // Format number with Indian numbering system (lakhs, crores)
  const formattedAmount = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(amount);

  return formattedAmount;
}

/**
 * Format currency with custom symbol
 * @param {number} amount - The amount to format
 * @param {string} symbol - Currency symbol (default: '₹')
 * @param {boolean} showDecimals - Whether to show decimal places (default: false)
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount, symbol = '₹', showDecimals = false) {
  if (amount === null || amount === undefined || isNaN(amount)) {
    return `${symbol}0`;
  }

  // Format number with Indian numbering system
  const options = {
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  };

  const formattedNumber = new Intl.NumberFormat('en-IN', options).format(amount);
  return `${symbol}${formattedNumber}`;
}

