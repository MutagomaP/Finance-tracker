import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import {
  Appbar,
  Chip,
  Searchbar,
  Snackbar,
  Text,
} from 'react-native-paper';

import ExpenseCard from '../components/ExpenseCard';
import { useExpenses } from '../context/ExpenseContext';
import { CATEGORIES } from '../utils/validators';
import { colors, spacing } from '../theme/theme';

const ExpensesListScreen = ({ navigation }) => {
  const { expenses, loading, fetchExpenses, removeExpense } = useExpenses();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [snackbar, setSnackbar] = useState('');

  const filtered = useMemo(() => {
    return expenses
      .filter((e) => (filter === 'All' ? true : e.category === filter))
      .filter((e) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          String(e.title).toLowerCase().includes(q) ||
          String(e.description || '').toLowerCase().includes(q) ||
          String(e.category).toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [expenses, filter, search]);

  const confirmDelete = (expense) => {
    Alert.alert('Delete Expense', `Delete "${expense.title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeExpense(expense.id);
            setSnackbar('Expense deleted');
          } catch (e) {
            setSnackbar(e.friendlyMessage || 'Failed to delete expense');
          }
        },
      },
    ]);
  };

  const filterOptions = ['All', ...CATEGORIES];

  return (
    <View style={styles.flex}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.BackAction color={colors.white} onPress={() => navigation.goBack()} />
        <Appbar.Content title="All Expenses" titleStyle={styles.appbarTitle} />
        <Appbar.Action
          icon="plus"
          color={colors.white}
          onPress={() => navigation.navigate('AddExpense')}
        />
      </Appbar.Header>

      <Searchbar
        placeholder="Search expenses"
        value={search}
        onChangeText={setSearch}
        style={styles.search}
      />

      <View style={styles.chipWrap}>
        <FlatList
          horizontal
          data={filterOptions}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
          renderItem={({ item }) => (
            <Chip
              selected={filter === item}
              onPress={() => setFilter(item)}
              style={[styles.chip, filter === item && styles.chipSelected]}
              textStyle={filter === item ? styles.chipTextSelected : styles.chipText}
            >
              {item}
            </Chip>
          )}
        />
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ExpenseCard
            expense={item}
            onPress={() => navigation.navigate('ExpenseDetails', { id: item.id })}
            onDelete={() => confirmDelete(item)}
          />
        )}
        refreshing={loading}
        onRefresh={fetchExpenses}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          !loading ? (
            <Text style={styles.empty}>
              {search || filter !== 'All'
                ? 'No matching expenses.'
                : 'No expenses yet. Tap + to add one.'}
            </Text>
          ) : null
        }
      />

      <Snackbar
        visible={!!snackbar}
        onDismiss={() => setSnackbar('')}
        duration={2500}
      >
        {snackbar}
      </Snackbar>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.primary },
  appbarTitle: { color: colors.white, fontWeight: '700' },
  search: {
    margin: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: 12,
  },
  chipWrap: { marginBottom: spacing.xs },
  chips: { paddingHorizontal: spacing.md, gap: spacing.sm },
  chip: { backgroundColor: colors.surface, marginRight: spacing.sm },
  chipSelected: { backgroundColor: colors.primary },
  chipText: { color: colors.text },
  chipTextSelected: { color: colors.white },
  listContent: { paddingVertical: spacing.sm, flexGrow: 1 },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});

export default ExpensesListScreen;
