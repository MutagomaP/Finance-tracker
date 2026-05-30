import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Appbar, Divider, Text } from 'react-native-paper';

import CustomButton from '../components/CustomButton';
import { useExpenses } from '../context/ExpenseContext';
import * as expenseService from '../services/expenseService';
import { categoryColors, colors, spacing } from '../theme/theme';
import { formatCurrency, formatDate } from '../utils/validators';

const DetailRow = ({ label, value }) => (
  <View style={styles.row}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const ExpenseDetailsScreen = ({ route, navigation }) => {
  const { id } = route.params;
  const { expenses, removeExpense } = useExpenses();

  // Prefer the in-memory copy, but fall back to fetching by id.
  const cached = expenses.find((e) => String(e.id) === String(id));
  const [expense, setExpense] = useState(cached || null);
  const [loading, setLoading] = useState(!cached);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cached) {
      setExpense(cached);
      return;
    }
    (async () => {
      try {
        const data = await expenseService.getExpenseById(id);
        setExpense(data);
      } catch (e) {
        setError(e.friendlyMessage || 'Failed to load expense details');
      } finally {
        setLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleDelete = () => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          setDeleting(true);
          try {
            await removeExpense(id);
            navigation.goBack();
          } catch (e) {
            setError(e.friendlyMessage || 'Failed to delete expense');
            setDeleting(false);
          }
        },
      },
    ]);
  };

  const accent = expense ? categoryColors[expense.category] || colors.primary : colors.primary;

  return (
    <View style={styles.flex}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction color={colors.white} onPress={() => navigation.goBack()} />
        <Appbar.Content title="Expense Details" titleStyle={styles.appbarTitle} />
      </Appbar.Header>

      {loading ? (
        <ActivityIndicator style={styles.loader} color={colors.primary} size="large" />
      ) : error && !expense ? (
        <Text style={styles.error}>{error}</Text>
      ) : expense ? (
        <ScrollView contentContainerStyle={styles.content}>
          <View style={[styles.hero, { backgroundColor: accent }]}>
            <Text style={styles.heroLabel}>{expense.category}</Text>
            <Text style={styles.heroAmount}>{formatCurrency(expense.amount)}</Text>
            <Text style={styles.heroTitle}>{expense.title}</Text>
          </View>

          <View style={styles.card}>
            <DetailRow label="Title" value={expense.title} />
            <Divider />
            <DetailRow label="Amount" value={formatCurrency(expense.amount)} />
            <Divider />
            <DetailRow label="Category" value={expense.category} />
            <Divider />
            <DetailRow
              label="Description"
              value={expense.description || 'No description'}
            />
            <Divider />
            <DetailRow label="Date" value={formatDate(expense.date)} />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <CustomButton
            icon="trash-can-outline"
            color={colors.danger}
            onPress={handleDelete}
            loading={deleting}
            style={styles.deleteBtn}
          >
            Delete Expense
          </CustomButton>
          <CustomButton
            mode="outlined"
            icon="arrow-left"
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
          >
            Back
          </CustomButton>
        </ScrollView>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.primary },
  appbarTitle: { color: colors.white, fontWeight: '700' },
  loader: { marginTop: spacing.xl },
  content: { padding: spacing.md },
  hero: {
    borderRadius: 18,
    padding: spacing.lg,
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroLabel: {
    color: colors.white,
    fontSize: 13,
    opacity: 0.9,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroAmount: {
    color: colors.white,
    fontSize: 36,
    fontWeight: '800',
    marginVertical: spacing.xs,
  },
  heroTitle: { color: colors.white, fontSize: 16, fontWeight: '600' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    paddingHorizontal: spacing.md,
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
  },
  rowLabel: { color: colors.muted, fontSize: 14, flex: 1 },
  rowValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '600',
    flex: 2,
    textAlign: 'right',
  },
  deleteBtn: { marginTop: spacing.lg },
  backBtn: { marginTop: spacing.sm },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});

export default ExpenseDetailsScreen;
