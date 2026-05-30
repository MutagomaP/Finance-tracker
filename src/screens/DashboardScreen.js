import React, { useCallback } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { ActivityIndicator, Appbar, Text } from 'react-native-paper';
import { BarChart, PieChart } from 'react-native-chart-kit';

import BudgetCard from '../components/BudgetCard';
import CustomButton from '../components/CustomButton';
import ExpenseCard from '../components/ExpenseCard';
import { useAuth } from '../context/AuthContext';
import { useExpenses } from '../context/ExpenseContext';
import { categoryColors, colors, spacing } from '../theme/theme';
import { formatCurrency } from '../utils/validators';

const screenWidth = Dimensions.get('window').width;

const chartConfig = {
  backgroundGradientFrom: colors.surface,
  backgroundGradientTo: colors.surface,
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(17, 24, 39, ${opacity})`,
  barPercentage: 0.6,
};

const DashboardScreen = ({ navigation }) => {
  const { user, signOut } = useAuth();
  const {
    expenses,
    loading,
    fetchExpenses,
    totalSpending,
    spendingByCategory,
    budgetRemaining,
    monthlyTotal,
  } = useExpenses();

  const onRefresh = useCallback(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  const categories = Object.keys(spendingByCategory);

  const pieData = categories.map((cat) => ({
    name: cat,
    amount: spendingByCategory[cat],
    color: categoryColors[cat] || colors.muted,
    legendFontColor: colors.text,
    legendFontSize: 12,
  }));

  const barData = {
    labels: categories.length ? categories.map((c) => c.slice(0, 4)) : ['None'],
    datasets: [
      {
        data: categories.length
          ? categories.map((c) => spendingByCategory[c])
          : [0],
      },
    ],
  };

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4);

  return (
    <View style={styles.flex}>
      <Appbar.Header style={styles.appbar}>
        <Appbar.Content
          title={`Hello, ${user?.name || user?.username || 'there'}`}
          subtitle="Your finance overview"
          titleStyle={styles.appbarTitle}
          subtitleStyle={styles.appbarSubtitle}
        />
        <Appbar.Action icon="logout" color={colors.white} onPress={signOut} />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={onRefresh} />}
      >
        <View style={styles.row}>
          <BudgetCard
            label="Total Spending"
            value={totalSpending}
            accent={colors.primary}
          />
          <BudgetCard
            label="This Month"
            value={monthlyTotal}
            accent={colors.secondary}
          />
        </View>
        <View style={[styles.row, styles.rowGap]}>
          <BudgetCard
            label="Remaining Budget"
            value={budgetRemaining}
            accent={budgetRemaining < 0 ? colors.danger : colors.secondary}
            subtitle={budgetRemaining < 0 ? 'Over budget!' : 'On track'}
          />
          <BudgetCard
            label="Total Expenses"
            value={String(expenses.length)}
            accent={colors.warning}
            subtitle="records"
          />
        </View>

        <View style={styles.actions}>
          <CustomButton
            icon="plus"
            onPress={() => navigation.navigate('AddExpense')}
            style={styles.actionBtn}
          >
            Add Expense
          </CustomButton>
          <CustomButton
            icon="format-list-bulleted"
            mode="outlined"
            onPress={() => navigation.navigate('ExpensesList')}
            style={styles.actionBtn}
          >
            All Expenses
          </CustomButton>
        </View>

        {loading && expenses.length === 0 ? (
          <ActivityIndicator style={styles.loader} color={colors.primary} />
        ) : null}

        {pieData.length > 0 ? (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Spending by Category</Text>
            <PieChart
              data={pieData}
              width={screenWidth - 48}
              height={200}
              chartConfig={chartConfig}
              accessor="amount"
              backgroundColor="transparent"
              paddingLeft="8"
              absolute
            />
          </View>
        ) : null}

        {categories.length > 0 ? (
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Category Comparison</Text>
            <BarChart
              data={barData}
              width={screenWidth - 48}
              height={220}
              chartConfig={chartConfig}
              fromZero
              showValuesOnTopOfBars
              yAxisLabel=""
              yAxisSuffix=""
              style={styles.barChart}
            />
          </View>
        ) : null}

        <View style={styles.recentHeader}>
          <Text style={styles.sectionTitle}>Recent Expenses</Text>
          <Text style={styles.totalHint}>{formatCurrency(totalSpending)} total</Text>
        </View>

        {recentExpenses.length === 0 ? (
          <Text style={styles.empty}>No expenses yet. Add your first one!</Text>
        ) : (
          recentExpenses.map((expense) => (
            <ExpenseCard
              key={expense.id}
              expense={expense}
              onPress={() => navigation.navigate('ExpenseDetails', { id: expense.id })}
            />
          ))
        )}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  appbar: { backgroundColor: colors.primary },
  appbarTitle: { color: colors.white, fontWeight: '700', fontSize: 18 },
  appbarSubtitle: { color: '#DBEAFE', fontSize: 12 },
  content: { paddingVertical: spacing.md },
  row: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm + 2,
  },
  rowGap: { marginTop: spacing.sm + 4 },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: spacing.md,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  actionBtn: { flex: 1 },
  loader: { marginTop: spacing.lg },
  chartCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    borderRadius: 16,
    padding: spacing.md,
    elevation: 1,
  },
  chartTitle: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 15,
    marginBottom: spacing.sm,
  },
  barChart: { borderRadius: 12 },
  recentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    marginTop: spacing.lg,
    marginBottom: spacing.xs,
  },
  sectionTitle: { color: colors.text, fontWeight: '700', fontSize: 16 },
  totalHint: { color: colors.muted, fontSize: 13 },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    marginTop: spacing.lg,
  },
});

export default DashboardScreen;
