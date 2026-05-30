import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';

import { colors } from '../theme/theme';
import { formatCurrency } from '../utils/validators';

/**
 * Summary card used on the dashboard (e.g. Monthly Spending, Remaining Budget).
 */
const BudgetCard = ({ label, value, icon, accent = colors.primary, subtitle }) => {
  return (
    <View style={[styles.card, { borderLeftColor: accent }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accent }]} numberOfLines={1}>
        {typeof value === 'number' ? formatCurrency(value) : value}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 6,
    borderLeftWidth: 4,
    elevation: 1,
    minHeight: 92,
    justifyContent: 'center',
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    marginBottom: 6,
  },
  value: {
    fontSize: 20,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 4,
  },
});

export default BudgetCard;
