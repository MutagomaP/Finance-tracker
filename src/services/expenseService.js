import api from '../api/axiosConfig';

/**
 * Create a new expense.
 * @param {object} expense - { title, amount, category, description, date, userId }
 */
export const createExpense = async (expense) => {
  const payload = {
    ...expense,
    amount: Number(expense.amount),
    userId: String(expense.userId),
  };
  const { data } = await api.post('/expenses', payload);
  return data;
};

/**
 * Fetch all expenses that belong to a given user.
 *
 * We pass `userId` as a query param (MockAPI filters server-side), but also
 * filter client-side so it works with backends that ignore the param or use a
 * different filter syntax (e.g. Mockoon CRUD uses `userId_eq`).
 *
 * @param {string|number} userId
 */
export const getExpensesByUser = async (userId) => {
  const { data } = await api.get('/expenses', {
    params: { userId: String(userId) },
  });
  const list = Array.isArray(data) ? data : [];
  return list.filter((e) => String(e.userId) === String(userId));
};

/**
 * Fetch a single expense by its id.
 * @param {string} id
 */
export const getExpenseById = async (id) => {
  const { data } = await api.get(`/expenses/${id}`);
  return data;
};

/**
 * Delete an expense by id.
 * @param {string} id
 */
export const deleteExpense = async (id) => {
  const { data } = await api.delete(`/expenses/${id}`);
  return data;
};
