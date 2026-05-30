import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as expenseService from '../services/expenseService';
import { sendBudgetNotification } from '../utils/notifications';
import { useAuth } from './AuthContext';

const EXPENSES_CACHE_KEY = '@finance_tracker_expenses';
const BUDGET_KEY = '@finance_tracker_budgets';

// Default monthly budgets per category (can be tuned in settings).
export const DEFAULT_BUDGETS = {
  Food: 50000,
  Transportation: 30000,
  Housing: 200000,
  Entertainment: 20000,
  Education: 80000,
  Health: 40000,
  Other: 20000,
};

const ExpenseContext = createContext(undefined);

export const ExpenseProvider = ({ children }) => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  // Track which categories already alerted to avoid notification spam.
  const [alertedCategories, setAlertedCategories] = useState({});

  // Load cached budgets once on mount.
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(BUDGET_KEY);
        if (stored) setBudgets({ ...DEFAULT_BUDGETS, ...JSON.parse(stored) });
      } catch (e) {
        /* ignore */
      }
    })();
  }, []);

  const loadCachedExpenses = async () => {
    try {
      const cached = await AsyncStorage.getItem(EXPENSES_CACHE_KEY);
      if (cached) setExpenses(JSON.parse(cached));
    } catch (e) {
      /* ignore */
    }
  };

  const cacheExpenses = async (list) => {
    try {
      await AsyncStorage.setItem(EXPENSES_CACHE_KEY, JSON.stringify(list));
    } catch (e) {
      /* ignore */
    }
  };

  const fetchExpenses = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const data = await expenseService.getExpensesByUser(user.id);
      setExpenses(data);
      cacheExpenses(data);
    } catch (e) {
      setError(e.friendlyMessage || 'Failed to load expenses');
      // Fall back to cached data when the network fails.
      await loadCachedExpenses();
    } finally {
      setLoading(false);
    }
  };

  // Refresh expenses whenever the logged-in user changes.
  useEffect(() => {
    if (user) {
      fetchExpenses();
    } else {
      setExpenses([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const addExpense = async (expense) => {
    const created = await expenseService.createExpense({
      ...expense,
      userId: user?.id,
    });
    const updated = [created, ...expenses];
    setExpenses(updated);
    cacheExpenses(updated);
    checkBudget(created.category, updated);
    return created;
  };

  const removeExpense = async (id) => {
    await expenseService.deleteExpense(id);
    const updated = expenses.filter((e) => String(e.id) !== String(id));
    setExpenses(updated);
    cacheExpenses(updated);
  };

  const updateBudgets = async (newBudgets) => {
    const merged = { ...budgets, ...newBudgets };
    setBudgets(merged);
    try {
      await AsyncStorage.setItem(BUDGET_KEY, JSON.stringify(merged));
    } catch (e) {
      /* ignore */
    }
  };

  // Notify when a category's spending exceeds its budget.
  const checkBudget = (category, list) => {
    if (!category || !budgets[category]) return;
    const spent = list
      .filter((e) => e.category === category)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);

    if (spent > budgets[category] && !alertedCategories[category]) {
      setAlertedCategories((prev) => ({ ...prev, [category]: true }));
      sendBudgetNotification(
        'Budget Exceeded',
        `Warning: ${category} budget exceeded! Spent ${spent} of ${budgets[category]}.`
      );
    }
  };

  // -------- Derived analytics --------
  const totalSpending = useMemo(
    () => expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [expenses]
  );

  const spendingByCategory = useMemo(() => {
    const grouped = {};
    expenses.forEach((e) => {
      const cat = e.category || 'Other';
      grouped[cat] = (grouped[cat] || 0) + Number(e.amount || 0);
    });
    return grouped;
  }, [expenses]);

  const totalBudget = useMemo(
    () => Object.values(budgets).reduce((sum, b) => sum + Number(b || 0), 0),
    [budgets]
  );

  const budgetRemaining = useMemo(
    () => totalBudget - totalSpending,
    [totalBudget, totalSpending]
  );

  const monthlyExpenses = useMemo(() => {
    const now = new Date();
    return expenses.filter((e) => {
      const d = new Date(e.date);
      return (
        !Number.isNaN(d.getTime()) &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear()
      );
    });
  }, [expenses]);

  const monthlyTotal = useMemo(
    () => monthlyExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [monthlyExpenses]
  );

  const value = {
    expenses,
    budgets,
    loading,
    error,
    fetchExpenses,
    addExpense,
    removeExpense,
    updateBudgets,
    // analytics
    totalSpending,
    spendingByCategory,
    totalBudget,
    budgetRemaining,
    monthlyExpenses,
    monthlyTotal,
  };

  return <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>;
};

export const useExpenses = () => {
  const ctx = useContext(ExpenseContext);
  if (ctx === undefined) {
    throw new Error('useExpenses must be used within an ExpenseProvider');
  }
  return ctx;
};

export default ExpenseContext;
