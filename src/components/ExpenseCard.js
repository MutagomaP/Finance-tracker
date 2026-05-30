import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Card, IconButton, Text } from 'react-native-paper';

import { categoryColors, colors } from '../theme/theme';
import { formatCurrency, formatDate } from '../utils/validators';

/**
 * Compact card that displays a single expense.
 */
const ExpenseCard = ({ expense, onPress, onDelete }) => {
  const accent = categoryColors[expense.category] || colors.muted;

  return (
    <Card style={styles.card} onPress={onPress} mode="contained">
      <Card.Content style={styles.content}>
        <View style={[styles.accent, { backgroundColor: accent }]} />

        <View style={styles.info}>
          <Text variant="titleMedium" style={styles.title} numberOfLines={1}>
            {expense.title}
          </Text>
          <View style={styles.metaRow}>
            <View style={[styles.badge, { backgroundColor: accent + '22' }]}>
              <Text style={[styles.badgeText, { color: accent }]}>
                {expense.category}
              </Text>
            </View>
            <Text style={styles.date}>{formatDate(expense.date)}</Text>
          </View>
        </View>

        <View style={styles.right}>
          <Text variant="titleMedium" style={styles.amount}>
            {formatCurrency(expense.amount)}
          </Text>
          {onDelete ? (
            <IconButton
              icon="trash-can-outline"
              size={20}
              iconColor={colors.danger}
              onPress={onDelete}
              style={styles.deleteBtn}
            />
          ) : null}
        </View>
      </Card.Content>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 14,
    elevation: 1,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  accent: {
    width: 5,
    height: 42,
    borderRadius: 4,
    marginRight: 12,
  },
  info: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontWeight: '600',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  date: {
    color: colors.muted,
    fontSize: 12,
  },
  right: {
    alignItems: 'flex-end',
  },
  amount: {
    color: colors.text,
    fontWeight: '700',
  },
  deleteBtn: {
    margin: 0,
  },
});

export default ExpenseCard;
