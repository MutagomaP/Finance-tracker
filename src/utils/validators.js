export const CATEGORIES = [
  'Food',
  'Transportation',
  'Housing',
  'Entertainment',
  'Education',
  'Health',
  'Other',
];

/**
 * Validate login form fields.
 * @returns {{ valid: boolean, errors: { username?: string, password?: string } }}
 */
export const validateLogin = ({ username, password }) => {
  const errors = {};

  if (!username || !username.trim()) {
    errors.username = 'Username is required';
  }
  if (!password || !password.trim()) {
    errors.password = 'Password is required';
  }

  return { valid: Object.keys(errors).length === 0, errors };
};

/**
 * Validate the expense creation form.
 * @returns {{ valid: boolean, errors: object }}
 */
export const validateExpense = ({ title, amount, category, description }) => {
  const errors = {};

  if (!title || !title.trim()) {
    errors.title = 'Title is required';
  }

  const numericAmount = Number(amount);
  if (amount === '' || amount === undefined || amount === null) {
    errors.amount = 'Amount is required';
  } else if (Number.isNaN(numericAmount)) {
    errors.amount = 'Amount must be a number';
  } else if (numericAmount <= 0) {
    errors.amount = 'Amount must be greater than 0';
  }

  if (!category || !category.trim()) {
    errors.category = 'Category is required';
  }

  if (description && description.trim().length > 0 && description.trim().length < 3) {
    errors.description = 'Description must be at least 3 characters';
  }

  return { valid: Object.keys(errors).length === 0, errors };
};

/**
 * Format a number as a currency-ish string.
 */
export const formatCurrency = (value) => {
  const n = Number(value) || 0;
  return n.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

/**
 * Format an ISO/date string into a readable date.
 */
export const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};
